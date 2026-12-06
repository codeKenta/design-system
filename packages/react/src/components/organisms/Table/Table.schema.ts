import { z } from 'zod';
import { SORT_DIRECTIONS, TABLE_ALIGNS, TABLE_DENSITIES, tableDefaults } from './Table.props';

export const tableColumnSchema = z.object({
  key: z.string().describe('Property of each row shown in this column.'),
  header: z.string().describe('Column heading.'),
  align: z
    .enum(TABLE_ALIGNS)
    .optional()
    .describe('`end` for numbers and amounts, so digits line up. Default `start`.'),
  sortable: z
    .boolean()
    .optional()
    .describe('The heading becomes a button that sorts the rows by this column.'),
  rowHeader: z
    .boolean()
    .optional()
    .describe(
      "This column names each row (e.g. a product name): its cells are row headers, read before the other cells' values.",
    ),
});

export const tableSchema = z
  .object({
    caption: z
      .string()
      .describe('Title of the table and its accessible name, e.g. "Invoices, 2026". Required.'),
    captionVisible: z
      .boolean()
      .default(tableDefaults.captionVisible)
      .describe(
        'Show the caption above the table. Hide it only when a visible heading right above already says the same.',
      ),
    columns: z
      .array(tableColumnSchema)
      .min(1)
      .describe('Columns in order: `{ key, header, align?, sortable?, rowHeader? }`.'),
    rows: z
      .array(z.record(z.string(), z.union([z.string(), z.number()])))
      .describe('One object per row, with a value for each column `key`.'),
    rowKey: z
      .string()
      .optional()
      .describe('Column key whose values are unique, used to keep rows stable when sorting.'),
    emptyMessage: z
      .string()
      .optional()
      .describe('Shown in place of the rows when there are none, e.g. "No invoices yet".'),
    density: z
      .enum(TABLE_DENSITIES)
      .default(tableDefaults.density)
      .describe('Row height: `compact` fits more rows on screen.'),
    striped: z
      .boolean()
      .default(tableDefaults.striped)
      .describe('Alternate row backgrounds, which helps follow wide rows.'),
    defaultSortKey: z
      .string()
      .optional()
      .describe(
        'Sortable column the rows start sorted by (uncontrolled). Use `sortKey`, `sortDirection` and `onSortChange` to control it.',
      ),
    defaultSortDirection: z
      .enum(SORT_DIRECTIONS)
      .default(tableDefaults.defaultSortDirection)
      .describe('Direction of that first sort.'),
  })
  .describe(
    'Data in rows and columns, with a caption, column headers and optional row headers, so screen readers announce each cell with its headers. Sortable columns have a button in the heading and `aria-sort`. A table wider than its container scrolls sideways, and the scroll area can be focused and scrolled with the keyboard.',
  );

export type TableColumn = z.input<typeof tableColumnSchema>;
export type TableRow = Record<string, string | number>;
export type TableOwnProps = z.input<typeof tableSchema>;
