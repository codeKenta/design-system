import type { LucideIcon } from 'lucide-react';
import { createElement, Fragment, type ReactElement, type ReactNode } from 'react';
import { COMPOSITION, type ManifestName } from '../manifest/composition';
import { validateTree, type TreeIssue, type UiChild, type UiNode } from '../manifest/tree';
import type { Composition } from '../manifest/types';
import { COMPONENTS } from './components';
import { payloadOf, type ActionPayload } from './payload';

/** An event of a rendered component, mapped to an action by the tree's `actions`. */
export interface UiAction {
  /** The action name from the tree, e.g. "create-account". */
  action: string;
  /** The event that fired, e.g. "onClick". */
  event: string;
  component: string;
  /** Where the node is in the tree, e.g. `$.slots.footer[0]`. */
  path: string;
  /** JSON-safe event data: `{ value }` for inputs, the chosen value for menus and groups, … */
  payload: ActionPayload;
}

export interface RenderOptions {
  /**
   * Icons the tree may use, by lucide name: `{ Search, ArrowRight }`, or every icon with
   * `import { icons } from 'lucide-react'`. Names not in the map are issues.
   */
  icons?: Record<string, LucideIcon> | undefined;
  /** Called when an event with an action fires. */
  onAction?: ((action: UiAction) => void) | undefined;
}

export interface RenderResult {
  /** The rendered tree, or `null` when there are issues. */
  element: ReactElement | null;
  /** Validation issues and unknown icons. Empty when the tree rendered. */
  issues: TreeIssue[];
}

/**
 * Validates a UI tree against the manifest and turns it into React elements. Nothing is rendered
 * unless the whole tree is valid.
 */
export function renderTree(tree: unknown, options: RenderOptions = {}): RenderResult {
  const { issues } = validateTree(tree);
  if (issues.length > 0) return { element: null, issues };

  const iconIssues: TreeIssue[] = [];

  const build = (node: UiNode, path: string): ReactElement => {
    const name = node.component as Exclude<ManifestName, 'Toast'>;
    const spec: Composition = COMPOSITION[name];
    const props: Record<string, unknown> = { ...node.props };

    for (const key of Object.keys(spec.icons ?? {})) {
      const iconName = props[key];
      if (typeof iconName !== 'string') continue;
      const icon = options.icons?.[iconName];
      if (icon) props[key] = icon;
      else
        iconIssues.push({ path: `${path}.props.${key}`, message: `Unknown icon "${iconName}".` });
    }

    for (const [event, action] of Object.entries(node.actions ?? {}))
      props[event] = (...args: unknown[]) => {
        options.onAction?.({
          action,
          event,
          component: name,
          path,
          payload: payloadOf(event, args),
        });
      };

    for (const [slot, items] of Object.entries(node.slots ?? {}))
      props[slot] = content(items, `${path}.slots.${slot}`, spec.slots?.[slot]?.max === 1);

    const { children } = spec;
    const kids =
      children.kind === 'none'
        ? undefined
        : content(
            node.children ?? [],
            `${path}.children`,
            children.kind === 'nodes' && children.max === 1,
          );
    return kids === undefined
      ? createElement(COMPONENTS[name], props)
      : createElement(COMPONENTS[name], props, kids);
  };

  /** One element where the manifest allows only one (a trigger or a FormField control). */
  const content = (items: UiChild[], path: string, single: boolean): ReactNode => {
    const nodes = items.map((item, index) =>
      typeof item === 'string' ? item : build(item, `${path}[${String(index)}]`),
    );
    if (single) return nodes[0];
    return nodes.length === 1 ? nodes[0] : createElement(Fragment, null, ...nodes);
  };

  const element = build(tree as UiNode, '$');
  return iconIssues.length > 0 ? { element: null, issues: iconIssues } : { element, issues: [] };
}
