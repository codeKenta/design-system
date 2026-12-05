import { z } from 'zod';
import { messageProps } from '../../../schema/messages';

export const formFieldSchema = z
  .object({
    label: z.string().describe('Visible label, also the accessible name of the control.'),
    ...messageProps,
    required: z
      .boolean()
      .default(false)
      .describe(
        'Shows the required marker and sets `required` on the control, so it is announced.',
      ),
    disabled: z.boolean().default(false).describe('Disables the control.'),
    id: z
      .string()
      .optional()
      .describe('Id for the control. Generated when left out (or taken from the control).'),
  })
  .describe(
    'Label, hint and error for one control (Input, Textarea or Select). Wires `id`, `aria-describedby`, `aria-invalid`, `required` and `disabled` onto the control, so it is always named and described.',
  );

export type FormFieldOwnProps = z.input<typeof formFieldSchema>;
