import type { InputProps } from './Input';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const inputMock = {
  placeholder: 'name@example.com',
} satisfies Partial<InputProps>;
