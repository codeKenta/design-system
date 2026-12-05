import { z } from 'zod';
import { LAYOUT_ELEMENTS } from '../../../elements';
import { responsive, spaceOption } from '../../../schema/helpers';
import { GRID_MAX_COLUMNS, gridDefaults } from './Grid.props';

export const gridSchema = z
  .object({
    as: z
      .enum(LAYOUT_ELEMENTS)
      .default(gridDefaults.as)
      .describe('Element to render. Use `ul` or `ol` for lists (children must then be `li`).'),
    columns: responsive(z.number().int().min(1).max(GRID_MAX_COLUMNS))
      .default(gridDefaults.columns)
      .describe('Number of equal-width columns (1–12). Responsive, e.g. `{ base: 1, md: 3 }`.'),
    gap: responsive(spaceOption)
      .default(gridDefaults.gap)
      .describe('Space between rows and columns, from the spacing scale. Responsive.'),
  })
  .describe('Places items in equal-width columns that can change per breakpoint.');

export type GridOwnProps = z.input<typeof gridSchema>;
