import type { DialogProps } from './Dialog';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const dialogMock = {
  title: 'Rename project',
  description: 'The new name is shown to everyone on the team.',
  closeLabel: 'Close',
  children: 'Pick a short name the team will recognise.',
} satisfies Partial<DialogProps>;
