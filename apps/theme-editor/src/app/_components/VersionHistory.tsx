'use client';

import { Alert, Button, Stack, Table } from '@ds/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { VersionSummary } from '../../server/store';
import { describeProblem, type Problem } from './problem';

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

interface VersionHistoryProps {
  themeId: string;
  currentVersion: number;
  versions: VersionSummary[];
}

/** Every version, newest first. Going back adds a version; history is never rewritten. */
export function VersionHistory({ themeId, currentVersion, versions }: VersionHistoryProps) {
  const router = useRouter();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  async function revert(version: number) {
    setBusy(version);
    setProblem(null);
    const response = await fetch(`/api/themes/${encodeURIComponent(themeId)}/revert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ baseVersion: currentVersion, version }),
    });
    setBusy(null);
    if (!response.ok) setProblem((await response.json()) as Problem);
    router.refresh();
  }

  return (
    <Stack gap="sm">
      {problem && (
        <Alert tone="danger" title="Could not go back" headingAs="h3">
          {describeProblem(problem)}
        </Alert>
      )}
      <Table
        caption="Version history"
        captionVisible
        rowKey="version"
        density="compact"
        columns={[
          { key: 'version', header: 'Version', align: 'end', rowHeader: true },
          { key: 'message', header: 'Change' },
          { key: 'author', header: 'By' },
          { key: 'createdAt', header: 'When' },
          { key: 'actions', header: 'Actions' },
        ]}
        rows={versions.map((version) => ({
          version: version.version,
          message: version.message || '(no message)',
          author: version.author,
          createdAt: dateFormat.format(new Date(version.createdAt)),
          actions: '',
        }))}
        renderCell={(column, row) => {
          if (column.key !== 'actions') return row[column.key];
          const version = Number(row['version']);
          if (version === currentVersion) return 'Current';
          return (
            <Button
              size="sm"
              variant="ghost"
              loading={busy === version}
              loadingLabel="Going back"
              onClick={() => void revert(version)}
            >
              Go back to version {version}
            </Button>
          );
        }}
      />
    </Stack>
  );
}
