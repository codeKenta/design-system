import type { CardProps } from './Card';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const cardMock = {
  title: 'Team plan',
  description: 'For up to 20 people',
  children: 'Shared workspaces, admin roles and priority support.',
} satisfies Partial<CardProps>;
