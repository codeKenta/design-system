import { z } from 'zod';

/** Help and error text shared by FormField and RadioGroup. */
export const messageProps = {
  hint: z
    .string()
    .optional()
    .describe(
      'Help text under the label, e.g. the expected format. Linked with `aria-describedby`.',
    ),
  error: z
    .string()
    .optional()
    .describe(
      'Error message. When set, the control is marked invalid and the message is linked with `aria-describedby`. Say how to fix it, not only what is wrong.',
    ),
};
