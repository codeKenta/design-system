import { z } from 'zod';
import { sliderDefaults } from './Slider.props';

export const sliderSchema = z
  .object({
    min: z.number().default(sliderDefaults.min).describe('Lowest value.'),
    max: z.number().default(sliderDefaults.max).describe('Highest value.'),
    step: z
      .number()
      .positive()
      .default(sliderDefaults.step)
      .describe('Distance between allowed values. The slider snaps to them.'),
    defaultValue: z
      .number()
      .optional()
      .describe('Initial value (uncontrolled). Use `value` + `onValueChange` to control it.'),
    showValue: z
      .boolean()
      .default(sliderDefaults.showValue)
      .describe('Shows the current value (its `valueText`) after the slider.'),
    id: z.string().optional().describe('Element id. Point a Label at it with `htmlFor`.'),
    name: z.string().optional().describe('Form field name.'),
    invalid: z
      .boolean()
      .default(false)
      .describe(
        'Marks the value as invalid (`aria-invalid`). Pair it with an error message (FormField).',
      ),
    disabled: z.boolean().default(false).describe('Disables the slider.'),
  })
  .describe(
    'Choose a number from a range by dragging, clicking or with the arrow keys. A native range input, so keyboard, touch, screen readers and forms work as the browser makes them. Needs a label: wrap it in FormField or point a Label at it. `valueText` turns the number into the words shown and read out, e.g. the name of a step on a scale.',
  );

export type SliderOwnProps = z.input<typeof sliderSchema>;
