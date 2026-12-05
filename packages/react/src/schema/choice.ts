import { z } from 'zod';

/** Props shared by Checkbox, Radio and Switch. */
export const choiceProps = {
  label: z
    .string()
    .describe('Visible label, also the accessible name. Clicking it toggles the control.'),
  id: z.string().optional().describe('Element id of the input.'),
  name: z.string().optional().describe('Form field name.'),
  value: z.string().optional().describe('Value submitted with the form when checked.'),
  defaultChecked: z
    .boolean()
    .default(false)
    .describe('Initially checked (uncontrolled). Use `checked` + `onChange` to control it.'),
  disabled: z.boolean().default(false).describe('Disables the control.'),
  required: z
    .boolean()
    .default(false)
    .describe('Must be checked (or, for radios, one chosen) before submitting.'),
};

export const invalidProp = z
  .boolean()
  .default(false)
  .describe('Marks it as invalid (`aria-invalid`). Pair it with an error message (FormField).');
