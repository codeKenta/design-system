import { z } from 'zod';
import { CARD_ELEMENTS, CARD_HEADING_LEVELS, CARD_VARIANTS, cardDefaults } from './Card.props';

export const cardSchema = z
  .object({
    title: z.string().optional().describe('Card heading. Needs `headingAs`.'),
    headingAs: z
      .enum(CARD_HEADING_LEVELS)
      .optional()
      .describe(
        'Heading level of the title, chosen to fit the page outline (one level below the section the card is in). The visual size stays the same.',
      ),
    description: z.string().optional().describe('Short muted text under the title.'),
    variant: z
      .enum(CARD_VARIANTS)
      .default(cardDefaults.variant)
      .describe(
        '`raised`: lifted surface with shadow. `outlined`: flat, on the page colour. `sunken`: recessed, for grouping inside another surface.',
      ),
    as: z
      .enum(CARD_ELEMENTS)
      .default(cardDefaults.as)
      .describe(
        'Element: `article` for self-contained content, `section` for a titled part of a page, `li` inside a list of cards.',
      ),
  })
  .refine((p) => !p.title || p.headingAs, {
    error: 'A card with a title needs headingAs.',
    path: ['headingAs'],
  })
  .describe(
    'A surface that groups related content, with an optional title, description, body and footer actions.',
  );

export type CardOwnProps = z.input<typeof cardSchema>;
