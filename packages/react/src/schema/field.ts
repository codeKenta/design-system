import { z } from 'zod';

/** Props shared by text-entry fields. */
export const fieldProps = {
  id: z.string().optional().describe('Element id. Point a Label at it with `htmlFor`.'),
  name: z.string().optional().describe('Form field name.'),
  defaultValue: z.string().optional().describe('Initial value (uncontrolled).'),
  placeholder: z
    .string()
    .optional()
    .describe('Example input. Never a replacement for a label: it disappears while typing.'),
  invalid: z
    .boolean()
    .default(false)
    .describe(
      'Marks the value as invalid (`aria-invalid`). Pair it with an error message (FormField).',
    ),
  disabled: z.boolean().default(false).describe('Disables the field.'),
  readOnly: z.boolean().default(false).describe('Value can be read and copied but not changed.'),
  required: z
    .boolean()
    .default(false)
    .describe('The field must be filled in before the form is submitted.'),
};
