import type { ButtonProps } from './Button';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const buttonMock = {
  children: 'Save changes',
  loadingLabel: 'Saving',
} satisfies Partial<ButtonProps>;
