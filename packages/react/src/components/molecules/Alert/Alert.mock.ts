import type { AlertProps } from './Alert';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const alertMock = {
  title: 'Scheduled maintenance',
  dismissLabel: 'Dismiss',
  children: 'The service is unavailable on Sunday from 02:00 to 04:00.',
} satisfies Partial<AlertProps>;
