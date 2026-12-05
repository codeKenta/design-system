import { z } from 'zod';
import { messageProps } from '../../../schema/messages';
import { optionsProp } from '../../../schema/options';
import { RADIO_GROUP_ORIENTATIONS, radioGroupDefaults } from './RadioGroup.props';

export const radioGroupSchema = z
  .object({
    legend: z
      .string()
      .describe('Visible question or title of the group, also its accessible name (a `<legend>`).'),
    name: z
      .string()
      .describe('Form field name shared by the radios. Also what makes them one group.'),
    options: optionsProp,
    ...messageProps,
    defaultValue: z
      .string()
      .optional()
      .describe(
        'Initially chosen value (uncontrolled). Use `value` + `onValueChange` to control it.',
      ),
    value: z
      .string()
      .optional()
      .describe('Chosen value (controlled). Pair it with `onValueChange`.'),
    orientation: z
      .enum(RADIO_GROUP_ORIENTATIONS)
      .default(radioGroupDefaults.orientation)
      .describe('Stack the options, or put them in a row that wraps. Arrow keys work either way.'),
    required: z
      .boolean()
      .default(false)
      .describe(
        'One option must be chosen before the form is submitted. Shows the required marker.',
      ),
    disabled: z.boolean().default(false).describe('Disables every option.'),
  })
  .describe(
    'A question with one answer from a short list: a fieldset with a legend, radios, and optional hint and error. Tab enters the group, arrow keys change the choice.',
  );

export type RadioGroupOwnProps = z.input<typeof radioGroupSchema>;
