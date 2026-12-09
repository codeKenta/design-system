import { z } from 'zod';

export const colorFieldSchema = z
  .object({
    pickerLabel: z
      .string()
      .describe(
        'Accessible name of the colour swatch that opens the picker, e.g. "Pick primary colour". Required.',
      ),
    defaultValue: z
      .string()
      .optional()
      .describe(
        'Initial colour as hex, e.g. "#6d4aff" (uncontrolled). Use `value` + `onValueChange` to control it.',
      ),
    id: z.string().optional().describe('Id of the text field. Point a Label at it with `htmlFor`.'),
    name: z.string().optional().describe('Form field name. The submitted value is the hex text.'),
    invalid: z
      .boolean()
      .default(false)
      .describe(
        'Marks the value as invalid (`aria-invalid`). Text that is not a hex colour is marked too.',
      ),
    disabled: z.boolean().default(false).describe('Disables the field and its picker.'),
    required: z
      .boolean()
      .default(false)
      .describe('A colour must be given before the form is submitted.'),
  })
  .describe(
    "A colour as hex: a swatch that opens the browser's colour picker, beside a text field for typing or pasting a hex value (`#rgb` or `#rrggbb`). `onValueChange` gets a valid lower-case `#rrggbb` only. Needs a label: wrap it in FormField or point a Label at it.",
  );

export type ColorFieldOwnProps = z.input<typeof colorFieldSchema>;
