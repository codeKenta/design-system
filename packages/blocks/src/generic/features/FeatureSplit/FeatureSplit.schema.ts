import { z } from 'zod';
import { ASPECT_RATIO_NAMES, type AspectRatio } from '../../../shared/section.props';
import { actionsSchema, pictureSchema, sectionShape } from '../../../shared/section.schema';
import { richTextContentSchema } from '../../shared/richTextContent.schema';
import {
  FEATURE_SPLIT_MEDIA_POSITIONS,
  SECTION_HEADING_LEVELS,
  featureSplitDefaults,
} from './FeatureSplit.props';

export const featureSplitSchema = z
  .object({
    eyebrow: z.string().optional().describe('A few words above the heading, e.g. a category.'),
    heading: z.string().min(1).describe('What this feature or topic is: short and specific.'),
    headingAs: z
      .enum(SECTION_HEADING_LEVELS)
      .default(featureSplitDefaults.headingAs)
      .describe('Level of the heading in the page outline. Subheadings in `body` go one below.'),
    body: richTextContentSchema
      .optional()
      .describe('The text beside the image: paragraphs, subheadings, lists and quotes.'),
    actions: actionsSchema,
    image: pictureSchema,
    mediaPosition: z
      .enum(FEATURE_SPLIT_MEDIA_POSITIONS)
      .default(featureSplitDefaults.mediaPosition)
      .describe(
        'Side of the image on wide screens; below the text on narrow ones. Alternate it between consecutive FeatureSplits.',
      ),
    ratio: z
      .enum(ASPECT_RATIO_NAMES as [AspectRatio, ...AspectRatio[]])
      .default(featureSplitDefaults.ratio)
      .describe('Aspect ratio the image is cropped to.'),
    ...sectionShape,
  })
  .describe(
    'A feature or topic: heading, text and calls to action beside an image. Stack several, alternating the image side, to walk through a story.',
  );

export type FeatureSplitOwnProps = z.input<typeof featureSplitSchema>;
