import type { BreadcrumbProps } from './Breadcrumb';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const breadcrumbMock = {
  label: 'Breadcrumb',
  items: [
    {
      label: 'Home',
      href: '#',
    },
    {
      label: 'Furniture',
      href: '#',
    },
    {
      label: 'Chairs',
      href: '#',
    },
    {
      label: 'Oslo lounge chair',
    },
  ],
} satisfies Partial<BreadcrumbProps>;
