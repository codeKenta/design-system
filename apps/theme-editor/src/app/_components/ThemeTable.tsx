'use client';

import { Link, Table } from '@ds/react';
import NextLink from 'next/link';
import type { ThemeSummary } from '../../server/store';

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export function ThemeTable({ themes }: { themes: ThemeSummary[] }) {
  return (
    <Table
      caption="Themes"
      captionVisible={false}
      emptyMessage="No themes yet. Create one from a preset below."
      rowKey="id"
      columns={[
        { key: 'name', header: 'Name', rowHeader: true, sortable: true },
        { key: 'version', header: 'Version', align: 'end', sortable: true },
        { key: 'updated', header: 'Last changed', sortable: true },
      ]}
      rows={themes.map((theme) => ({
        id: theme.id,
        name: theme.name,
        version: theme.version,
        updated: theme.updatedAt,
      }))}
      renderCell={(column, row) => {
        if (column.key === 'name')
          return (
            <Link asChild>
              <NextLink href={`/themes/${String(row['id'])}`}>{row['name']}</NextLink>
            </Link>
          );
        if (column.key === 'updated') return dateFormat.format(new Date(String(row['updated'])));
        return row[column.key];
      }}
    />
  );
}
