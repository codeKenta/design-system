import { z } from 'zod';

/** One choice in a Select or RadioGroup. */
export const optionSchema = z.object({
  value: z.string().describe('Value submitted with the form.'),
  label: z.string().describe('Visible text, also the accessible name.'),
  disabled: z.boolean().optional().describe('The option cannot be chosen.'),
});

export const optionsProp = z
  .array(optionSchema)
  .min(1)
  .describe('The choices, in order: `{ value, label, disabled? }`.');

export type OptionItem = z.input<typeof optionSchema>;
