import type { LinkProps } from './Link';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const linkMock = {
  children: 'Read the documentation',
  newTabHint: 'opens in a new tab',
} satisfies Partial<LinkProps>;
