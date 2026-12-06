import type { TableProps } from './Table';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const tableMock = {
  caption: 'Invoices, 2026',
  emptyMessage: 'No invoices yet',
  rowKey: 'invoice',
  columns: [
    {
      key: 'invoice',
      header: 'Invoice',
      rowHeader: true,
      sortable: true,
    },
    {
      key: 'customer',
      header: 'Customer',
      sortable: true,
    },
    {
      key: 'due',
      header: 'Due',
      sortable: true,
    },
    {
      key: 'amount',
      header: 'Amount (SEK)',
      align: 'end',
      sortable: true,
    },
    {
      key: 'status',
      header: 'Status',
    },
  ],
  rows: [
    {
      invoice: 'INV-1042',
      customer: 'Fjällräven Café',
      due: '2026-12-01',
      amount: 12400,
      status: 'Paid',
    },
    {
      invoice: 'INV-1043',
      customer: 'Bergström & Co',
      due: '2026-12-15',
      amount: 860,
      status: 'Due',
    },
    {
      invoice: 'INV-1044',
      customer: 'Atlas Studio',
      due: '2026-11-20',
      amount: 3250,
      status: 'Overdue',
    },
    {
      invoice: 'INV-1045',
      customer: 'Nordvik AB',
      due: '2027-01-10',
      amount: 47900,
      status: 'Due',
    },
  ],
} satisfies Partial<TableProps>;
