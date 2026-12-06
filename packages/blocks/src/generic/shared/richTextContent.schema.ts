import { z } from 'zod';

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

export type RichTextContent = z.input<typeof richTextContentSchema>;
