import { z } from 'zod';
import { choiceProps } from '../../../schema/choice';

export const switchSchema = z
  .object(choiceProps)
  .describe(
    'Turns a setting on or off with immediate effect. For choices applied on submit, use Checkbox.',
  );

export type SwitchOwnProps = z.input<typeof switchSchema>;
