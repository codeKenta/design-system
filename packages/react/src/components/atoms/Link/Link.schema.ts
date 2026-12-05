import { z } from 'zod';
import { LINK_TONES, linkDefaults } from './Link.props';

export const linkSchema = z
  .object({
    href: z
      .string()
      .optional()
      .describe('Destination URL. Required unless `asChild` wraps a router link.'),
    tone: z
      .enum(LINK_TONES)
      .default(linkDefaults.tone)
      .describe(
        '`primary` uses the brand link colour; `inherit` keeps the surrounding colour (e.g. on inverse surfaces). Always underlined.',
      ),
    openInNewTab: z
      .boolean()
      .default(linkDefaults.openInNewTab)
      .describe(
        'Open in a new tab. Adds an icon and `newTabHint` for screen readers. Prefer the same tab.',
      ),
    newTabHint: z
      .string()
      .optional()
      .describe(
        'Screen-reader text added when `openInNewTab` is set, e.g. "opens in a new tab". Required then.',
      ),
    asChild: z
      .boolean()
      .default(linkDefaults.asChild)
      .describe(
        'Style a single child element (e.g. a router link) as this link instead of rendering an `<a>`.',
      ),
  })
  .superRefine((value, ctx) => {
    if (value.openInNewTab && !value.newTabHint)
      ctx.addIssue({
        code: 'custom',
        path: ['newTabHint'],
        message: 'Required when openInNewTab is set',
      });
    if (!value.asChild && !value.href)
      ctx.addIssue({ code: 'custom', path: ['href'], message: 'Required unless asChild is set' });
  })
  .describe('A navigation link: underlined, with a visible focus ring.');

export type LinkOwnProps = z.input<typeof linkSchema>;
