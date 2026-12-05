import { z } from 'zod';
import { choiceProps, invalidProp } from '../../../schema/choice';

export const checkboxSchema = z
  .object({
    ...choiceProps,
    indeterminate: z
      .boolean()
      .default(false)
      .describe(
        'Mixed state, e.g. a "select all" when only some items are selected. Announced as "mixed".',
      ),
    invalid: invalidProp,
  })
  .describe('A checkbox with its label. A native input, so it works in forms without JavaScript.');

export type CheckboxOwnProps = z.input<typeof checkboxSchema>;
