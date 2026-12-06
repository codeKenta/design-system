import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Accordion, AccordionItem } from './Accordion';
import { Header } from './Header';
import { Table } from './Table';

describe('Accordion', () => {
  it('renders headings at the chosen level and toggles one item at a time', async () => {
    render(
      <Accordion headingAs="h4" defaultValue="a">
        <AccordionItem value="a" title="Shipping">
          Ships in 2 days.
        </AccordionItem>
        <AccordionItem value="b" title="Returns">
          30 days.
        </AccordionItem>
        <AccordionItem value="c" title="Warranty" disabled>
          2 years.
        </AccordionItem>
      </Accordion>,
    );
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(3);
    const shipping = screen.getByRole('button', { name: 'Shipping' });
    const returns = screen.getByRole('button', { name: 'Returns' });
    expect(shipping.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Ships in 2 days.')).toBeTruthy();
    await userEvent.click(returns);
    expect(returns.getAttribute('aria-expanded')).toBe('true');
    expect(shipping.getAttribute('aria-expanded')).toBe('false');
    // Collapsible by default: the open item closes again.
    await userEvent.click(returns);
    expect(returns.getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByRole('button', { name: 'Warranty' }).hasAttribute('disabled')).toBe(true);
  });

  it('opens several items with type="multiple" and moves with arrow keys', async () => {
    const onValueChange = vi.fn();
    render(
      <Accordion headingAs="h3" type="multiple" onValueChange={onValueChange}>
        <AccordionItem value="a" title="One">
          1
        </AccordionItem>
        <AccordionItem value="b" title="Two">
          2
        </AccordionItem>
      </Accordion>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'One' }));
    await userEvent.click(screen.getByRole('button', { name: 'Two' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b']);
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'One' }));
  });
});

describe('Table', () => {
  const columns = [
    { key: 'name', header: 'Product', rowHeader: true, sortable: true },
    { key: 'stock', header: 'In stock', align: 'end' as const, sortable: true },
    { key: 'note', header: 'Note' },
  ];
  const rows = [
    { name: 'Chair 10', stock: 4, note: '' },
    { name: 'Chair 9', stock: 12, note: 'Oak' },
    { name: 'Desk', stock: 0, note: 'Walnut' },
  ];
  const names = () => screen.getAllByRole('rowheader').map((cell) => cell.textContent);

  it('has a caption, column and row headers, and a named focusable scroll region', () => {
    render(<Table caption="Stock" columns={columns} rows={rows} rowKey="name" />);
    const table = screen.getByRole('table', { name: 'Stock' });
    expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
    expect(names()).toEqual(['Chair 10', 'Chair 9', 'Desk']);
    const region = screen.getByRole('region', { name: 'Stock' });
    expect(region.getAttribute('tabindex')).toBe('0');
  });

  it('sorts by a column, numerically and naturally, and sets aria-sort', async () => {
    render(<Table caption="Stock" columns={columns} rows={rows} defaultSortKey="name" />);
    expect(names()).toEqual(['Chair 9', 'Chair 10', 'Desk']);
    const product = screen.getByRole('columnheader', { name: 'Product' });
    expect(product.getAttribute('aria-sort')).toBe('ascending');
    await userEvent.click(screen.getByRole('button', { name: 'Product' }));
    expect(product.getAttribute('aria-sort')).toBe('descending');
    expect(names()).toEqual(['Desk', 'Chair 10', 'Chair 9']);
    await userEvent.click(screen.getByRole('button', { name: 'In stock' }));
    expect(product.hasAttribute('aria-sort')).toBe(false);
    expect(names()).toEqual(['Desk', 'Chair 10', 'Chair 9']);
  });

  it('reports sort changes when controlled and keeps empty values last', async () => {
    const onSortChange = vi.fn();
    const { rerender } = render(
      <Table
        caption="Stock"
        columns={columns}
        rows={rows}
        sortKey="note"
        sortDirection="ascending"
        onSortChange={onSortChange}
      />,
    );
    expect(names()).toEqual(['Chair 9', 'Desk', 'Chair 10']);
    rerender(
      <Table
        caption="Stock"
        columns={columns}
        rows={rows}
        sortKey="note"
        sortDirection="descending"
        onSortChange={onSortChange}
      />,
    );
    expect(names()).toEqual(['Desk', 'Chair 9', 'Chair 10']);
    await userEvent.click(screen.getByRole('button', { name: 'In stock' }));
    expect(onSortChange).toHaveBeenCalledWith('stock', 'ascending');
  });

  it('shows the empty message and custom cells', () => {
    const { rerender } = render(
      <Table caption="Stock" columns={columns} rows={[]} emptyMessage="Nothing here" />,
    );
    expect(screen.getByRole('cell', { name: 'Nothing here' }).getAttribute('colspan')).toBe('3');
    rerender(
      <Table
        caption="Stock"
        columns={columns}
        rows={rows}
        renderCell={(column, row) =>
          column.key === 'name' ? <a href={`/p/${String(row.name)}`}>{row.name}</a> : undefined
        }
      />,
    );
    expect(screen.getByRole('link', { name: 'Desk' }).getAttribute('href')).toBe('/p/Desk');
  });
});

describe('Header', () => {
  const items = [
    { label: 'Home', href: '/' },
    { label: 'Pricing', href: '/pricing', current: true },
    { label: 'Docs', href: '/docs' },
  ];

  it('is a banner with a home link and a named nav marking the current page', () => {
    render(
      <Header title="Northwind" homeHref="/" navLabel="Main" items={items} menuLabel="Menu" />,
    );
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Northwind' }).getAttribute('href')).toBe('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Pricing' }).getAttribute('aria-current')).toBe(
      'page',
    );
  });

  it('toggles the link panel with the menu button and closes it with Escape', async () => {
    render(<Header title="Northwind" navLabel="Main" items={items} menuLabel="Menu" />);
    const toggle = screen.getByRole('button', { name: 'Menu' });
    const list = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(list?.hasAttribute('data-open')).toBe(true);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Home' }));
    await userEvent.keyboard('{Escape}');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });
});
