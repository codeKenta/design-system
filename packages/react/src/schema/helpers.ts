import { z } from 'zod';
import { CONDITIONS } from '../responsive';
import { SPACE_OPTIONS } from '../tokens';

/**
 * Helpers for component props schemas (`*.schema.ts`). Schemas describe every serialisable prop
 * with allowed values, default and description. Storybook controls and (M6) the generative-UI
 * manifest are generated from them. Component runtime code imports only their types.
 */

/** A value, or values per responsive condition (`{ base, sm, md, lg, xl }`). */
export function responsive<T extends z.ZodType>(value: T) {
  return z.union([value, z.partialRecord(z.enum(CONDITIONS), value)]);
}

export const spaceOption = z.enum(SPACE_OPTIONS);

/** Element choices for layout components. */
export const LAYOUT_ELEMENTS = [
  'div',
  'section',
  'article',
  'aside',
  'header',
  'footer',
  'main',
  'nav',
  'ul',
  'ol',
  'li',
  'span',
  'form',
] as const;
