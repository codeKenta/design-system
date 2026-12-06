import { z } from 'zod';
import { actionsSchema, pictureSchema, sectionShape } from '../../../shared/section.schema';
import {
  HERO_HEADING_LEVELS,
  HERO_SPLIT_MEDIA_POSITIONS,
  HERO_SPLIT_MEDIA_SHAPES,
  heroSplitDefaults,
} from './HeroSplit.props';

export const heroSplitSchema = z
  .object({
    eyebrow: z.string().optional().describe('A few words above the heading, e.g. a category.'),
    heading: z.string().min(1).describe('The page or offer headline: short and specific.'),
    headingAs: z
      .enum(HERO_HEADING_LEVELS)
      .default(heroSplitDefaults.headingAs)
      .describe('`h1` when the hero opens the page (usual); `h2` further down.'),
    text: z.string().optional().describe('One or two sentences under the heading.'),
    actions: actionsSchema,
    image: pictureSchema,
    mediaPosition: z
      .enum(HERO_SPLIT_MEDIA_POSITIONS)
      .default(heroSplitDefaults.mediaPosition)
      .describe('Side of the image on wide screens. On narrow screens it goes below the text.'),
    mediaShape: z
      .enum(HERO_SPLIT_MEDIA_SHAPES)
      .default(heroSplitDefaults.mediaShape)
      .describe(
        '`rounded`: a portrait with rounded corners. `arch`: a square rounded fully on the side facing the text. `circle`: a circle.',
      ),
    ...sectionShape,
  })
  .describe(
    'Hero with the heading, text and calls to action beside a large image. Opens a page or a major section.',
  );

export type HeroSplitOwnProps = z.input<typeof heroSplitSchema>;
