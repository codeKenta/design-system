import { z } from 'zod';
import { isKnown, isPart, schemaOf } from './build';
import { COMPOSITION } from './composition';
import type { Allowed, ChildrenSpec, Composition, SlotSpec } from './types';

/** A component in a UI tree. Text children and slot items are plain strings. */
export interface UiNode {
  component: string;
  /** Serialisable props, plus icon props as lucide icon names, e.g. `{ icon: 'Search' }`. */
  props?: Record<string, unknown>;
  children?: UiChild[];
  /** Props that take components, e.g. `{ footer: [{ component: 'Button', … }] }`. */
  slots?: Record<string, UiChild[]>;
  /**
   * What the component's events do, as action names the app handles, e.g.
   * `{ onClick: 'create-account' }`. Event names come from the manifest's `events`.
   */
  actions?: Record<string, string>;
}
export type UiChild = UiNode | string;

export interface TreeIssue {
  /** Where the problem is, e.g. `$.children[1].props.tone`. */
  path: string;
  message: string;
}

export interface TreeValidation {
  valid: boolean;
  issues: TreeIssue[];
}

/** PascalCase lucide-react export names, e.g. "Search" or "ChevronDown". */
const ICON_NAME = /^[A-Z][A-Za-z0-9]*$/;
const MAX_DEPTH = 64;
const NODE_KEYS = new Set(['component', 'props', 'children', 'slots', 'actions']);
/** Action names: identifiers that may contain `.`, `:`, `-` and `_`, e.g. "cart:add-item". */
const ACTION_NAME = /^[A-Za-z][\w.:-]{0,63}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const allows = (allowed: Allowed, name: string) =>
  allowed === 'any' ? !isPart(name) : allowed.includes(name);

const describeAllowed = (allowed: Allowed) =>
  allowed === 'any' ? 'any component (parts excluded)' : allowed.join(', ');

const strictSchemas = new Map<string, z.ZodObject>();
function strictSchemaOf(name: Parameters<typeof schemaOf>[0]): z.ZodObject {
  let schema = strictSchemas.get(name);
  if (!schema) {
    schema = z.strictObject(schemaOf(name).shape);
    strictSchemas.set(name, schema);
  }
  return schema;
}

type ListSpec = Exclude<ChildrenSpec, { kind: 'none' } | { kind: 'text' }> | SlotSpec;

class Validator {
  readonly issues: TreeIssue[] = [];

  report(path: string, message: string) {
    this.issues.push({ path, message });
  }

  node(value: unknown, path: string, allowed: Allowed, depth: number) {
    if (depth > MAX_DEPTH) {
      this.report(path, `The tree is nested deeper than ${String(MAX_DEPTH)} levels.`);
      return;
    }
    if (!isRecord(value)) {
      this.report(path, 'Expected a node: { component, props?, children?, slots?, actions? }.');
      return;
    }
    for (const key of Object.keys(value))
      if (!NODE_KEYS.has(key)) this.report(`${path}.${key}`, `Unknown node key "${key}".`);

    const { component } = value;
    if (typeof component !== 'string' || !isKnown(component)) {
      this.report(`${path}.component`, `Unknown component ${JSON.stringify(component)}.`);
      return;
    }
    if (!allows(allowed, component))
      this.report(
        `${path}.component`,
        `${component} is not allowed here. Allowed: ${describeAllowed(allowed)}.`,
      );
    const spec: Composition = COMPOSITION[component];
    if (spec.inTree === false)
      this.report(
        `${path}.component`,
        `${component} cannot be placed in a tree${spec.requires ? `; it is shown through ${spec.requires}` : ''}.`,
      );

    this.props(component, value.props, spec, `${path}.props`);
    this.children(component, value.children, spec.children, `${path}.children`, depth);
    this.slots(component, value.slots, spec.slots ?? {}, `${path}.slots`, depth);
    this.actions(component, value.actions, spec, `${path}.actions`);
  }

  actions(component: string, actions: unknown, spec: Composition, path: string) {
    if (actions === undefined) return;
    if (!isRecord(actions)) {
      this.report(path, 'Actions must be an object of event name to action name.');
      return;
    }
    const events = Object.keys(spec.events ?? {});
    for (const [event, action] of Object.entries(actions)) {
      if (!events.includes(event))
        this.report(
          `${path}.${event}`,
          `${component} has no event "${event}".${events.length > 0 ? ` Events: ${events.join(', ')}.` : ''}`,
        );
      else if (typeof action !== 'string' || !ACTION_NAME.test(action))
        this.report(
          `${path}.${event}`,
          'Expected an action name: a letter, then letters, digits or . : - _ (up to 64).',
        );
    }
  }

  props(
    component: Parameters<typeof schemaOf>[0],
    props: unknown,
    spec: Composition,
    path: string,
  ) {
    if (props === undefined) props = {};
    if (!isRecord(props)) {
      this.report(path, 'Props must be an object.');
      return;
    }
    const icons = spec.icons ?? {};
    const plain: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(props)) {
      if (!Object.hasOwn(icons, key)) plain[key] = value;
      else if (typeof value !== 'string' || !ICON_NAME.test(value))
        this.report(`${path}.${key}`, 'Expected a lucide icon name in PascalCase, e.g. "Search".');
    }
    for (const [key, icon] of Object.entries(icons))
      if (icon.required && props[key] === undefined)
        this.report(`${path}.${key}`, `${component} needs an icon in "${key}".`);

    const result = strictSchemaOf(component).safeParse(plain);
    if (!result.success)
      for (const issue of result.error.issues)
        this.report([path, ...issue.path.map(String)].join('.'), issue.message);
  }

  children(component: string, children: unknown, spec: ChildrenSpec, path: string, depth: number) {
    if (children === undefined) children = [];
    if (!Array.isArray(children)) {
      this.report(path, 'Children must be an array.');
      return;
    }
    if (spec.kind === 'none') {
      if (children.length > 0) this.report(path, `${component} takes no children.`);
      return;
    }
    if (spec.kind === 'text') {
      children.forEach((child: unknown, index) => {
        if (typeof child !== 'string')
          this.report(`${path}[${String(index)}]`, `${component} takes text only.`);
      });
      return;
    }
    this.list(component, children, spec, path, depth);
  }

  slots(
    component: string,
    slots: unknown,
    specs: Record<string, SlotSpec>,
    path: string,
    depth: number,
  ) {
    if (slots === undefined) slots = {};
    if (!isRecord(slots)) {
      this.report(path, 'Slots must be an object.');
      return;
    }
    for (const [name, items] of Object.entries(slots)) {
      const spec = specs[name];
      if (!spec) {
        const known = Object.keys(specs);
        this.report(
          `${path}.${name}`,
          `${component} has no slot "${name}".${known.length > 0 ? ` Slots: ${known.join(', ')}.` : ''}`,
        );
      } else if (!Array.isArray(items)) this.report(`${path}.${name}`, 'A slot must be an array.');
      else this.list(component, items, spec, `${path}.${name}`, depth);
    }
    for (const [name, spec] of Object.entries(specs))
      if (spec.required && slots[name] === undefined)
        this.report(`${path}.${name}`, `${component} needs the "${name}" slot.`);
  }

  list(component: string, items: unknown[], spec: ListSpec, path: string, depth: number) {
    const nodes = items.filter((item) => typeof item !== 'string').length;
    const count = spec.text ? items.length : nodes;
    if (spec.min !== undefined && count < spec.min)
      this.report(path, `${component} needs at least ${String(spec.min)} here.`);
    if (spec.max !== undefined && count > spec.max)
      this.report(path, `${component} takes at most ${String(spec.max)} here.`);
    items.forEach((item, index) => {
      const at = `${path}[${String(index)}]`;
      if (typeof item === 'string') {
        if (!spec.text)
          this.report(at, `Text is not allowed here. Allowed: ${describeAllowed(spec.allowed)}.`);
      } else this.node(item, at, spec.allowed, depth + 1);
    });
  }
}

/**
 * Checks a UI tree (e.g. written by a model) against the manifest: known components, valid
 * props, allowed children and slots, and icon names. It does not render anything.
 */
export function validateTree(tree: unknown): TreeValidation {
  const validator = new Validator();
  validator.node(tree, '$', 'any', 0);
  return { valid: validator.issues.length === 0, issues: validator.issues };
}
