import { z } from 'zod';
import { alignSchema, sectionShape } from '../../../shared/section.schema';
import { RICH_TEXT_WIDTHS, SECTION_HEADING_LEVELS, richTextDefaults } from './RichText.props';

const paragraph = z.object({
  type: z.literal('paragraph'),
  text: z.string().min(1).describe('The paragraph.'),
});
const heading = z.object({
  type: z.literal('heading'),
  text: z.string().min(1).describe('A subheading inside the text.'),
});
const list = z.object({
  type: z.literal('list'),
  items: z.array(z.string().min(1)).min(1).describe('The list items.'),
  ordered: z.boolean().optional().describe('Numbered (`true`) or bulleted.'),
});
const quote = z.object({
  type: z.literal('quote'),
  text: z.string().min(1).describe('The quotation.'),
  cite: z.string().optional().describe('Who said it.'),
});

export const richTextContentSchema = z
  .array(z.discriminatedUnion('type', [paragraph, heading, list, quote]))
  .min(1)
  .describe('The text, as paragraphs, subheadings, lists and quotes, in reading order.');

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
export type RichTextContent = z.input<typeof richTextContentSchema>;
