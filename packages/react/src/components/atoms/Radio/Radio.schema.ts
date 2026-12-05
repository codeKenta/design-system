import { z } from 'zod';
import { choiceProps, invalidProp } from '../../../schema/choice';

export const radioSchema = z
  .object({ ...choiceProps, invalid: invalidProp })
  .describe(
    'One option of a set; radios with the same `name` form a group (arrow keys move between them). Group them in a fieldset with a legend (RadioGroup).',
  );

export type RadioOwnProps = z.input<typeof radioSchema>;
