import { z } from 'zod';
import { fieldProps } from '../../../schema/field';
import { TEXTAREA_RESIZE, textareaDefaults } from './Textarea.props';

export const textareaSchema = z
  .object({
    rows: z
      .number()
      .int()
      .min(2)
      .max(20)
      .default(textareaDefaults.rows)
      .describe('Visible lines of text.'),
    resize: z
      .enum(TEXTAREA_RESIZE)
      .default(textareaDefaults.resize)
      .describe('Whether the user can drag to make it taller.'),
    ...fieldProps,
  })
  .describe('A multi-line text field. Needs a label: wrap it in FormField or point a Label at it.');

export type TextareaOwnProps = z.input<typeof textareaSchema>;
