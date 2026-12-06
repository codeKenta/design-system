import type { AtomicLayer } from '../schemas';

/** A JSON Schema object, as produced by `z.toJSONSchema`. */
export type JsonSchema = Record<string, unknown>;

/**
 * Components (or parts) that may be placed somewhere: a list of names, or `any` for every
 * component that is not a part.
 */
export type Allowed<Name extends string = string> = 'any' | readonly Name[];

/** What a component accepts between its tags. */
export type ChildrenSpec<Name extends string = string> =
  | { kind: 'none' }
  | {
      /** Plain text only, e.g. a Button label. */
      kind: 'text';
      description: string;
    }
  | {
      /** Components, optionally mixed with text. */
      kind: 'nodes';
      description: string;
      allowed: Allowed<Name>;
      text: boolean;
      min?: number;
      max?: number;
    };

/** A prop that takes components, e.g. Card `footer` or Dialog `trigger`. */
export interface SlotSpec<Name extends string = string> {
  description: string;
  allowed: Allowed<Name>;
  text: boolean;
  required: boolean;
  min?: number;
  max?: number;
}

/** A prop that takes an icon, given in a UI tree as a lucide icon name such as "Search". */
export interface IconSpec {
  description: string;
  required: boolean;
}

/** A callback prop. In a UI tree, a node's `actions` maps it to an action name the app handles. */
export interface EventSpec {
  description: string;
  /** Arguments, as TypeScript, e.g. `value: string`. */
  args: string;
}

export interface Composition<Name extends string = string> {
  children: ChildrenSpec<Name>;
  slots?: Record<string, SlotSpec<Name>>;
  icons?: Record<string, IconSpec>;
  events?: Record<string, EventSpec>;
  /**
   * `false` when the component cannot be placed in a UI tree, e.g. Toast, which is shown with
   * `useToast()`. A renderer exposes it through an action instead.
   */
  inTree?: false;
  /** A provider the app must render around the tree for this component to work. */
  requires?: string;
}

export interface ManifestEntry {
  name: string;
  layer: AtomicLayer;
  /** Set on parts of compound components: they are only valid where their parent allows them. */
  partOf?: string;
  description: string;
  /** JSON Schema of the serialisable props (input side: defaults are optional). */
  props: JsonSchema;
  children: ChildrenSpec;
  slots: Record<string, SlotSpec>;
  icons: Record<string, IconSpec>;
  events: Record<string, EventSpec>;
  inTree: boolean;
  requires?: string;
}

export interface ComponentManifest {
  /** Format version of this document; bumped on breaking changes to its shape. */
  manifestVersion: 1;
  package: '@ds/react';
  /** Every component and part, by name. */
  components: Record<string, ManifestEntry>;
}
