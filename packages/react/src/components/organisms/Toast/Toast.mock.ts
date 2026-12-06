import type { ToastProps } from './Toast';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const toastMock = {
  title: 'Changes saved',
  description: 'Your profile is up to date.',
  actionLabel: 'Undo',
  actionAltText: 'Restore it from Archived projects',
} satisfies Partial<ToastProps>;
