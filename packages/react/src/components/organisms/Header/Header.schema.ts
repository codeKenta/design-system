import { z } from 'zod';
import { headerDefaults } from './Header.props';

export const headerNavItemSchema = z.object({
  label: z.string().describe('Visible text of the link.'),
  href: z.string().describe('Destination of the link.'),
  current: z
    .boolean()
    .optional()
    .describe('This is the page (or section) being shown: `aria-current="page"` and a marker.'),
});

export const headerSchema = z
  .object({
    title: z
      .string()
      .describe(
        "Site or app name, shown at the start. With `logo`, it becomes the logo's text alternative. Required.",
      ),
    homeHref: z
      .string()
      .optional()
      .describe('Makes the title (and logo) a link to this address, usually "/".'),
    navLabel: z
      .string()
      .describe('Accessible name of the navigation landmark, e.g. "Main". Required.'),
    items: z
      .array(headerNavItemSchema)
      .describe('Main sections: `{ label, href, current? }`. Mark at most one `current`.'),
    menuLabel: z
      .string()
      .describe(
        'Accessible name of the button that shows the links when the header is narrow, e.g. "Menu". Required.',
      ),
    sticky: z
      .boolean()
      .default(headerDefaults.sticky)
      .describe('Stays at the top of the viewport while the page scrolls.'),
  })
  .describe(
    'The top bar of a site or app: name or logo, main navigation and actions, in a `header` landmark with a named `nav`. Below 48rem of its own width the links move behind a menu button (a disclosure, `aria-expanded`) that opens them in a panel under the bar; Escape closes it and returns focus to the button.',
  );

export type HeaderNavItem = z.input<typeof headerNavItemSchema>;
export type HeaderOwnProps = z.input<typeof headerSchema>;
