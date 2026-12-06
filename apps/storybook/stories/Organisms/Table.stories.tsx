import { Badge, Table, type TableProps } from '@ds/react';
import { tableSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { tableMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(tableSchema);

const meta = {
  title: 'Components/Organisms/Table',
  component: Table,
  parameters: { docs: { description: { component: tableSchema.description ?? '' } } },
  args: {
    ...args,
    caption: tableMock.caption,
    rowKey: tableMock.rowKey,
    columns: tableMock.columns,
    rows: tableMock.rows,
  } as Partial<TableProps>,
  argTypes: {
    ...argTypes,
    sortKey: { control: false, description: 'Sorted column (controlled).' },
    sortDirection: { control: false, description: 'Sort direction (controlled).' },
    onSortChange: {
      description: 'Called when a sortable heading is pressed.',
      table: { type: { summary: '(key: string, direction: SortDirection) => void' } },
    },
    renderCell: {
      control: false,
      description: "Renders a cell's content, e.g. a Link or Badge; `undefined` shows the value.",
      table: { type: { summary: '(column, row) => ReactNode' } },
    },
  },
  render: (props: TableProps) => <Table {...props} />,
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

const STATUS_TONE = { Paid: 'success', Due: 'neutral', Overdue: 'danger' } as const;

/**
 * Public story: sortable columns and a status Badge via `renderCell`. Keyboard: Tab reaches the
 * scroll area, then the sort buttons; Enter sorts and sets `aria-sort` on the heading.
 */
export const Default: Story = {
  args: {
    renderCell: (column, row) =>
      column.key === 'status' ? (
        <Badge tone={STATUS_TONE[row.status as keyof typeof STATUS_TONE]}>{row.status}</Badge>
      ) : undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('region', { name: 'Invoices, 2026' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Amount (SEK)' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const amount = canvas.getByRole('columnheader', { name: 'Amount (SEK)' });
    await expect(amount).toHaveAttribute('aria-sort', 'ascending');
    const first = canvas.getAllByRole('rowheader')[0];
    await expect(first).toHaveTextContent('INV-1043');
  },
};

/** Compact and striped: smaller padding and `surfaceSunken` on every other row. */
export const CompactStriped: Story = { args: { density: 'compact', striped: true } };

/** Empty: the message spans every column. */
export const Empty: Story = { args: { rows: [], emptyMessage: tableMock.emptyMessage } };
