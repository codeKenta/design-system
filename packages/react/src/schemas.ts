import type { z } from 'zod';
import { boxSchema } from './components/primitives/Box/Box.schema';
import { containerSchema } from './components/primitives/Container/Container.schema';
import { gridSchema } from './components/primitives/Grid/Grid.schema';
import { inlineSchema } from './components/primitives/Inline/Inline.schema';
import { stackSchema } from './components/primitives/Stack/Stack.schema';
import { themeRootSchema } from './components/primitives/ThemeRoot/ThemeRoot.schema';
import { visuallyHiddenSchema } from './components/primitives/VisuallyHidden/VisuallyHidden.schema';

export type AtomicLayer = 'primitives' | 'atoms' | 'molecules' | 'organisms';

export interface ComponentSchemaEntry {
  layer: AtomicLayer;
  /** Serialisable props: allowed values, defaults and descriptions. */
  schema: z.ZodObject;
}

/**
 * Props schema of every component, by name. Storybook controls are generated from these; in M6
 * the generative-UI manifest is too. Import from `@ds/react/schemas` (kept out of the main entry,
 * so apps do not load Zod).
 */
export const componentSchemas = {
  Box: { layer: 'primitives', schema: boxSchema },
  Container: { layer: 'primitives', schema: containerSchema },
  Grid: { layer: 'primitives', schema: gridSchema },
  Inline: { layer: 'primitives', schema: inlineSchema },
  Stack: { layer: 'primitives', schema: stackSchema },
  ThemeRoot: { layer: 'primitives', schema: themeRootSchema },
  VisuallyHidden: { layer: 'primitives', schema: visuallyHiddenSchema },
} as const satisfies Record<string, ComponentSchemaEntry>;

export type ComponentName = keyof typeof componentSchemas;

export {
  boxSchema,
  containerSchema,
  gridSchema,
  inlineSchema,
  stackSchema,
  themeRootSchema,
  visuallyHiddenSchema,
};
