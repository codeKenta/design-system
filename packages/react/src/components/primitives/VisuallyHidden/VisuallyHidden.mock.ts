import type { VisuallyHiddenProps } from './VisuallyHidden';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const visuallyHiddenMock = {
  children: 'Text announced by screen readers only',
} satisfies Partial<VisuallyHiddenProps>;
