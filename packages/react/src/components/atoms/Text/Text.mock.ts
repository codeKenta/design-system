import type { TextProps } from './Text';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const textMock = {
  children: 'Calm water reflects the light. Text inherits its colour unless a tone is set.',
} satisfies Partial<TextProps>;
