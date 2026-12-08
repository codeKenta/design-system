import { z } from 'zod';
import { alignSchema, sectionShape } from '../../../shared/section.schema';
import { richTextContentSchema } from '../../shared/richTextContent.schema';
import { RICH_TEXT_WIDTHS, SECTION_HEADING_LEVELS, richTextDefaults } from './RichText.props';

export const richTextSchema = z
  .object({
    content: richTextContentSchema,
    headingAs: z
      .enum(SECTION_HEADING_LEVELS)
      .default(richTextDefaults.headingAs)
      .describe('Level of the subheadings in `content`: one below the heading of the section.'),
    width: z
      .enum(RICH_TEXT_WIDTHS)
      .default(richTextDefaults.width)
      .describe('`narrow`: a comfortable reading column. `wide`: the full content width.'),
    align: alignSchema
      .default(richTextDefaults.align)
      .describe('`start`, or `center` for a column centred on the page.'),
    ...sectionShape,
  })
  .describe('Running text: paragraphs, subheadings, lists and quotes.');

export type RichTextOwnProps = z.input<typeof richTextSchema>;
export type { RichTextContent } from '../../shared/richTextContent.schema';
export { richTextContentSchema };
