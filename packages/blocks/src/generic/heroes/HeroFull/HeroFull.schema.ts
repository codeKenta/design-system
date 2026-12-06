import { z } from 'zod';
import { actionsSchema, alignSchema, pictureSchema } from '../../../shared/section.schema';
import {
  HERO_FULL_HEIGHTS,
  HERO_FULL_OVERLAYS,
  HERO_HEADING_LEVELS,
  heroFullDefaults,
} from './HeroFull.props';

export const heroFullSchema = z
  .object({
    eyebrow: z.string().optional().describe('A few words above the heading, e.g. a category.'),
    heading: z.string().min(1).describe('The page or campaign headline: short and specific.'),
    headingAs: z
      .enum(HERO_HEADING_LEVELS)
      .default(heroFullDefaults.headingAs)
      .describe('`h1` when the hero opens the page (usual); `h2` further down.'),
    text: z.string().optional().describe('One or two sentences under the heading.'),
    actions: actionsSchema,
    image: pictureSchema.describe(
      'The background image, cropped to fill the hero. Usually decorative (`alt: ""`).',
    ),
    overlay: z
      .enum(HERO_FULL_OVERLAYS)
      .default(heroFullDefaults.overlay)
      .describe(
        '`panel`: the text sits on a surface over the image, which stays fully visible. `scrim`: the whole image is dimmed and the text sits on it directly.',
      ),
    align: alignSchema
      .default(heroFullDefaults.align)
      .describe('Position of the text: centred, or at the inline start.'),
    height: z
      .enum(HERO_FULL_HEIGHTS)
      .default(heroFullDefaults.height)
      .describe('Minimum height: `md`, `lg`, or the full `screen` height.'),
    id: z.string().optional().describe('Anchor id, so in-page links can jump to the block.'),
  })
  .describe(
    'Full-width hero with the heading, text and calls to action over a background image. Opens a page or a campaign.',
  );

export type HeroFullOwnProps = z.input<typeof heroFullSchema>;
