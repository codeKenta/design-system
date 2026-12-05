import { z } from 'zod';

export const breadcrumbItemSchema = z.object({
  label: z.string().describe('Visible text of the page.'),
  href: z
    .string()
    .optional()
    .describe('Link to the page. Left out on the last item (the current page).'),
});

export const breadcrumbSchema = z
  .object({
    label: z
      .string()
      .describe('Accessible name of the navigation landmark, e.g. "Breadcrumb". Required.'),
    items: z
      .array(breadcrumbItemSchema)
      .min(1)
      .describe(
        'Pages from the top level down: `{ label, href? }`. The last one is the current page and is not a link.',
      ),
  })
  .describe(
    'Where the current page sits in the site hierarchy: a `nav` landmark with an ordered list of links, ending in the current page.',
  );

export type BreadcrumbOwnProps = z.input<typeof breadcrumbSchema>;
