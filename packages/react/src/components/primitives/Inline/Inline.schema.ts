import { z } from 'zod';
import { LAYOUT_ELEMENTS } from '../../../elements';
import { responsive, spaceOption } from '../../../schema/helpers';
import { INLINE_ALIGN, INLINE_JUSTIFY, inlineDefaults } from './Inline.props';

export const inlineSchema = z
  .object({
    as: z
      .enum(LAYOUT_ELEMENTS)
      .default(inlineDefaults.as)
      .describe('Element to render. Use `ul` or `ol` for lists (children must then be `li`).'),
    gap: responsive(spaceOption)
      .default(inlineDefaults.gap)
      .describe('Space between items, from the spacing scale. Responsive.'),
    align: responsive(z.enum(INLINE_ALIGN))
      .default(inlineDefaults.align)
      .describe('Vertical alignment of items in a row. Responsive.'),
    justify: responsive(z.enum(INLINE_JUSTIFY))
      .default(inlineDefaults.justify)
      .describe('Horizontal distribution of items. Responsive.'),
    wrap: z
      .boolean()
      .default(inlineDefaults.wrap)
      .describe('Let items wrap onto new lines instead of overflowing.'),
  })
  .describe('Arranges items in a row with consistent space, wrapping when there is no room.');

export type InlineOwnProps = z.input<typeof inlineSchema>;
