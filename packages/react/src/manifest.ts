import { buildManifest } from './manifest/build';

/**
 * Every component and part: layer, description, props (JSON Schema), children, slots, icons and
 * events. The catalogue a generative UI composes from; also shipped as `@ds/react/manifest.json`.
 */
export const componentManifest = buildManifest();

export { validateTree } from './manifest/tree';
export type { TreeIssue, TreeValidation, UiChild, UiNode } from './manifest/tree';
export type {
  Allowed,
  ChildrenSpec,
  ComponentManifest,
  EventSpec,
  IconSpec,
  JsonSchema,
  ManifestEntry,
  SlotSpec,
} from './manifest/types';
