import { z } from 'zod';

export const comboboxOptionSchema = z.object({
  value: z.string().describe('Value submitted with the form and passed to `onValueChange`.'),
  label: z.string().describe('Visible text, also what typing searches and the accessible name.'),
  description: z.string().optional().describe('A second line, also searched.'),
  disabled: z.boolean().optional().describe('The option cannot be chosen.'),
});

export const comboboxSchema = z
  .object({
    options: z
      .array(comboboxOptionSchema)
      .min(1)
      .describe('The choices, in order: `{ value, label, description?, disabled? }`.'),
    emptyMessage: z
      .string()
      .describe(
        'Shown in the list when nothing matches what was typed, e.g. "No matches". Required.',
      ),
    placeholder: z.string().optional().describe('Shown in the empty field, e.g. "Search fonts".'),
    defaultValue: z
      .string()
      .optional()
      .describe(
        'Initially chosen value (uncontrolled). Use `value` + `onValueChange` to control it.',
      ),
    id: z.string().optional().describe('Id of the text field. Point a Label at it with `htmlFor`.'),
    name: z.string().optional().describe('Form field name. The chosen value is submitted.'),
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
    'Pick one value from a list you can search: typing filters the options, the arrow keys move through them, Enter chooses and Escape closes. For long lists (fonts, countries); use Select for a few options. Follows the WAI-ARIA combobox pattern with a list popup. Needs a label: wrap it in FormField or point a Label at it.',
  );

export type ComboboxOption = z.input<typeof comboboxOptionSchema>;
export type ComboboxOwnProps = z.input<typeof comboboxSchema>;
