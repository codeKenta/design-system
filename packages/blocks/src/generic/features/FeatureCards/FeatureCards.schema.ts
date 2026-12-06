import { z } from 'zod';
import { ASPECT_RATIO_NAMES, type AspectRatio } from '../../../shared/section.props';
import {
  actionsSchema,
  alignSchema,
  pictureSchema,
  sectionShape,
} from '../../../shared/section.schema';
import {
  FEATURE_CARD_COLUMNS,
  SECTION_HEADING_LEVELS,
  featureCardsDefaults,
} from './FeatureCards.props';

const cardSchema = z.object({
  heading: z.string().min(1).describe('Card title: a few words.'),
  text: z.string().optional().describe('One or two sentences under the title.'),
  image: pictureSchema.optional(),
  href: z
    .string()
    .min(1)
    .optional()
    .describe('Makes the whole card a link; the title is its link text.'),
});

export const featureCardsSchema = z
  .object({
    eyebrow: z.string().optional().describe('A few words above the heading, e.g. a category.'),
    heading: z.string().optional().describe('Heading above the cards.'),
    headingAs: z
      .enum(SECTION_HEADING_LEVELS)
      .default(featureCardsDefaults.headingAs)
      .describe(
        'Level of the heading in the page outline. Card titles are one level below it (or at this level without a heading).',
      ),
    intro: z.string().optional().describe('One or two sentences under the heading.'),
    align: alignSchema
      .default(featureCardsDefaults.align)
      .describe('Alignment of the heading and intro.'),
    cards: z
      .array(cardSchema)
      .min(1)
      .max(12)
      .describe('The cards: features, services, articles or case studies.'),
    columns: z
      .number()
      .int()
      .min(FEATURE_CARD_COLUMNS.min)
      .max(FEATURE_CARD_COLUMNS.max)
      .default(featureCardsDefaults.columns)
      .describe('Cards per row on wide screens. Two per row from small tablets, one on phones.'),
    ratio: z
      .enum(ASPECT_RATIO_NAMES as [AspectRatio, ...AspectRatio[]])
      .default(featureCardsDefaults.ratio)
      .describe('Aspect ratio every card image is cropped to.'),
    actions: actionsSchema,
    ...sectionShape,
  })
  .describe(
    'A grid of cards, each with an image, title and short text, optionally linking on. For features, services or related pages.',
  );

export type FeatureCardsOwnProps = z.input<typeof featureCardsSchema>;
export type FeatureCard = z.input<typeof cardSchema>;
