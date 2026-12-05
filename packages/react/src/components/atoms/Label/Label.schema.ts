import { z } from 'zod';

export const labelSchema = z
  .object({
    htmlFor: z
      .string()
      .optional()
      .describe('Id of the control this label names. Not needed if the label wraps it.'),
    required: z
      .boolean()
      .default(false)
      .describe(
        'Shows a required marker (*). Visual only: also set `required` on the control so it is announced.',
      ),
  })
  .describe('Names a form control. Clicking it focuses or toggles the control.');

export type LabelOwnProps = z.input<typeof labelSchema>;
