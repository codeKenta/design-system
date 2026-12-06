import { z } from 'zod';
import { ASPECT_RATIO_NAMES, type AspectRatio } from '../../../shared/section.props';
import { pictureSchema, sectionShape } from '../../../shared/section.schema';
import { MEDIA_GRID_WIDTHS, SECTION_HEADING_LEVELS, mediaGridDefaults } from './MediaGrid.props';

const itemSchema = pictureSchema.extend({
  caption: z.string().optional().describe('A short caption shown under the image.'),
});

const rowSchema = z.object({
  ratio: z
    .enum(ASPECT_RATIO_NAMES as [AspectRatio, ...AspectRatio[]])
    .default(mediaGridDefaults.ratio)
    .describe('Aspect ratio every image in the row is cropped to.'),
  images: z.array(itemSchema).min(1).max(4).describe('One to four images, side by side.'),
});

export const mediaGridSchema = z
  .object({
    heading: z.string().optional().describe('Optional heading above the grid.'),
    headingAs: z
      .enum(SECTION_HEADING_LEVELS)
      .default(mediaGridDefaults.headingAs)
      .describe('Level of the heading in the page outline.'),
    rows: z
      .array(rowSchema)
      .min(1)
      .describe(
        'Rows of images. On narrow screens rows of portrait or square images become two columns, and wider ones stack.',
      ),
    width: z
      .enum(MEDIA_GRID_WIDTHS)
      .default(mediaGridDefaults.width)
      .describe('`lg` or `xl` content width, or `full` from edge to edge.'),
    ...sectionShape,
  })
  .describe('A gallery of images in rows, each row with its own aspect ratio and 1–4 images.');

export type MediaGridOwnProps = z.input<typeof mediaGridSchema>;
export type MediaGridRow = z.input<typeof rowSchema>;
