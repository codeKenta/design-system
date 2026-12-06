import type { HeaderProps } from './Header';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const headerMock = {
  title: 'Northwind',
  navLabel: 'Main',
  menuLabel: 'Menu',
  items: [
    {
      label: 'Products',
      href: '#products',
    },
    {
      label: 'Pricing',
      href: '#pricing',
      current: true,
    },
    {
      label: 'Docs',
      href: '#docs',
    },
    {
      label: 'Blog',
      href: '#blog',
    },
  ],
} satisfies Partial<HeaderProps>;
