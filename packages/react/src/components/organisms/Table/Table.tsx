'use client';

import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { useId, useMemo, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '../../../internal/cx';
import { visuallyHidden } from '../../primitives/VisuallyHidden/VisuallyHidden.css';
import * as s from './Table.css';
import { tableDefaults, type SortDirection } from './Table.props';
import type { TableColumn, TableOwnProps, TableRow } from './Table.schema';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function compare(a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return collator.compare(String(a), String(b));
}

/** Rows sorted by one column; empty values last in both directions. */
function sortRows(rows: TableRow[], key: string, direction: SortDirection): TableRow[] {
  const sign = direction === 'ascending' ? 1 : -1;
  return [...rows].sort((x, y) => {
    const a = x[key];
    const b = y[key];
    if (a === undefined || a === '' || b === undefined || b === '')
      return Number(a === undefined || a === '') - Number(b === undefined || b === '');
    return sign * compare(a, b);
  });
}

export type TableProps = TableOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
    /** Sorted column (controlled). */
    sortKey?: string;
    /** Sort direction (controlled). */
    sortDirection?: SortDirection;
    /** Called when a sortable heading is pressed. Without `sortKey`, the table sorts itself. */
    onSortChange?: (key: string, direction: SortDirection) => void;
    /**
     * Renders a cell's content, e.g. a Link or Badge. Return `undefined` to show the plain value.
     * Sorting still uses the plain values.
     */
    renderCell?: (column: TableColumn, row: TableRow) => ReactNode;
    ref?: Ref<HTMLDivElement>;
  };

/**
 * Data in rows and columns, with a caption, column headers, optional row headers and sortable
 * columns. Scrolls sideways when wider than its container.
 */
export function Table({
  caption,
  captionVisible = tableDefaults.captionVisible,
  columns,
  rows,
  rowKey,
  emptyMessage,
  density = tableDefaults.density,
  striped = tableDefaults.striped,
  defaultSortKey,
  defaultSortDirection = tableDefaults.defaultSortDirection,
  sortKey: sortKeyProp,
  sortDirection: sortDirectionProp,
  onSortChange,
  renderCell,
  className,
  ...rest
}: TableProps) {
  const captionId = useId();
  const [ownSort, setOwnSort] = useState({
    key: defaultSortKey,
    direction: defaultSortDirection,
  });
  const controlled = sortKeyProp !== undefined;
  const sortKey = controlled ? sortKeyProp : ownSort.key;
  const sortDirection = (controlled ? sortDirectionProp : ownSort.direction) ?? 'ascending';

  const sorted = useMemo(
    () => (sortKey === undefined ? rows : sortRows(rows, sortKey, sortDirection)),
    [rows, sortKey, sortDirection],
  );

  const toggleSort = (key: string) => {
    const direction: SortDirection =
      key === sortKey && sortDirection === 'ascending' ? 'descending' : 'ascending';
    if (!controlled) setOwnSort({ key, direction });
    onSortChange?.(key, direction);
  };

  const pad = s.density[density];

  return (
    <div {...rest} className={cx(s.root, className)}>
      {/* Focusable, so keyboard users can scroll a wide table; named by the caption. */}
      <div className={s.scroll} role="region" aria-labelledby={captionId} tabIndex={0}>
        <table className={s.table}>
          <caption id={captionId} className={captionVisible ? s.caption : visuallyHidden}>
            {caption}
          </caption>
          <thead>
            <tr>
              {columns.map((column) => {
                const isSorted = column.sortable === true && column.key === sortKey;
                const Arrow = isSorted
                  ? sortDirection === 'ascending'
                    ? ArrowUp
                    : ArrowDown
                  : ChevronsUpDown;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={isSorted ? sortDirection : undefined}
                    className={cx(s.cell, s.headerCell, pad, column.align === 'end' && s.alignEnd)}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        className={s.sortButton}
                        onClick={() => {
                          toggleSort(column.key);
                        }}
                      >
                        {column.header}
                        <Arrow
                          className={cx(s.sortIcon, !isSorted && s.sortIconIdle)}
                          aria-hidden="true"
                          focusable={false}
                        />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && emptyMessage !== undefined ? (
              <tr>
                <td colSpan={columns.length} className={cx(s.cell, pad, s.empty)}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sorted.map((row, index) => (
                <tr
                  key={rowKey !== undefined ? String(row[rowKey]) : index}
                  className={cx(striped && s.striped)}
                >
                  {columns.map((column) => {
                    const Cell = column.rowHeader ? 'th' : 'td';
                    return (
                      <Cell
                        key={column.key}
                        scope={column.rowHeader ? 'row' : undefined}
                        className={cx(
                          s.cell,
                          pad,
                          column.rowHeader && s.rowHeaderCell,
                          column.align === 'end' && s.alignEnd,
                        )}
                      >
                        {renderCell?.(column, row) ?? row[column.key]}
                      </Cell>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
