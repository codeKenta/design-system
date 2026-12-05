import { z } from 'zod';
import { TEXT_ALIGN, textToneSchema } from '../../../schema/common';
import { TEXT_ELEMENTS, TEXT_VARIANTS, textDefaults } from './Text.props';

export const textSchema = z
  .object({
    as: z
      .enum(TEXT_ELEMENTS)
      .default(textDefaults.as)
      .describe(
        'Element to render. `strong` and `em` add meaning (importance, stress), not just style.',
      ),
    variant: z
      .enum(TEXT_VARIANTS)
      .default(textDefaults.variant)
      .describe('Typography role: font, size, weight, line height and tracking from tokens.'),
    tone: textToneSchema.default(textDefaults.tone),
    align: z.enum(TEXT_ALIGN).default(textDefaults.align).describe('Text alignment.'),
  })
  .describe('Body text in one of the typography roles. For headings use Heading.');

export type TextOwnProps = z.input<typeof textSchema>;
