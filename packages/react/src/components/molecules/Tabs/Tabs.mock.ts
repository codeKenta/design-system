import type { TabListProps, TabPanelProps, TabProps } from './Tabs';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const tabListMock = {
  label: 'Account settings',
} satisfies Partial<TabListProps>;

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const tabMock = {
  children: 'Profile',
} satisfies Partial<TabProps>;

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const tabPanelMock = {
  children: 'Your name, photo and contact details.',
} satisfies Partial<TabPanelProps>;
