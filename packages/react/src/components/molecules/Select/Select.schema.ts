import { z } from 'zod';
import { optionsProp } from '../../../schema/options';

export const selectSchema = z
  .object({
    options: optionsProp,
    placeholder: z
      .string()
      .optional()
      .describe(
        'Text of an empty first choice, e.g. "Choose a country". It cannot be chosen again, and with `required` the form cannot be sent until a real choice is made.',
      ),
    id: z.string().optional().describe('Element id. Point a Label at it with `htmlFor`.'),
    name: z.string().optional().describe('Form field name.'),
    defaultValue: z
      .string()
      .optional()
      .describe('Initially chosen value (uncontrolled). Use `value` + `onChange` to control it.'),
    invalid: z
      .boolean()
      .default(false)
      .describe(
        'Marks the value as invalid (`aria-invalid`). Pair it with an error message (FormField).',
      ),
    disabled: z.boolean().default(false).describe('Disables the field.'),
    required: z
      .boolean()
      .default(false)
      .describe('A choice must be made before the form is submitted.'),
  })
  .describe(
    "Pick one value from a list. A native `<select>`: the browser's own list works with keyboard, screen readers, touch and forms. Needs a label: wrap it in FormField or point a Label at it.",
  );

export type SelectOwnProps = z.input<typeof selectSchema>;
