import { z } from 'zod';
import { fieldProps } from '../../../schema/field';
import { INPUT_TYPES, inputDefaults } from './Input.props';

export const inputSchema = z
  .object({
    type: z
      .enum(INPUT_TYPES)
      .default(inputDefaults.type)
      .describe('Kind of value. The right type gives the right mobile keyboard and autofill.'),
    autoComplete: z
      .string()
      .optional()
      .describe(
        'Autofill hint, e.g. `email` or `postal-code`. Set it for personal data (WCAG 1.3.5).',
      ),
    ...fieldProps,
  })
  .describe(
    'A single-line text field. Needs a label: wrap it in FormField or point a Label at it.',
  );

export type InputOwnProps = z.input<typeof inputSchema>;
