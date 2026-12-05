import { z } from 'zod';
import { LAYOUT_ELEMENTS } from '../../../elements';
import { responsive, spaceOption } from '../../../schema/helpers';
import { STACK_ALIGN, STACK_JUSTIFY, stackDefaults } from './Stack.props';

export const stackSchema = z
  .object({
    as: z
      .enum(LAYOUT_ELEMENTS)
      .default(stackDefaults.as)
      .describe('Element to render. Use `ul` or `ol` for lists (children must then be `li`).'),
    gap: responsive(spaceOption)
      .default(stackDefaults.gap)
      .describe('Space between items, from the spacing scale. Responsive.'),
    align: responsive(z.enum(STACK_ALIGN))
      .default(stackDefaults.align)
      .describe('Horizontal alignment of items. Responsive.'),
    justify: responsive(z.enum(STACK_JUSTIFY))
      .default(stackDefaults.justify)
      .describe(
        'Vertical distribution of items when the stack is taller than its content. Responsive.',
      ),
  })
  .describe('Arranges items vertically with consistent space between them.');

export type StackOwnProps = z.input<typeof stackSchema>;
