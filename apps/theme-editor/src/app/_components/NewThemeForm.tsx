'use client';

import { Alert, Button, Card, FormField, Inline, Input, Select, Stack } from '@ds/react';
import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { describeProblem, type Problem } from './problem';

/** Creates a theme as a copy of a preset, then opens it. */
export function NewThemeForm({ presets }: { presets: string[] }) {
  const router = useRouter();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = data.get('name');
    const name = typeof value === 'string' ? value.trim() : '';
    setBusy(true);
    setProblem(null);
    const response = await fetch('/api/themes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, from: data.get('from') }),
    });
    setBusy(false);
    if (!response.ok) {
      setProblem((await response.json()) as Problem);
      return;
    }
    router.push(`/themes/${name}`);
    router.refresh();
  }

  return (
    <Card title="New theme" headingAs="h2">
      <form onSubmit={(event) => void submit(event)}>
        <Stack gap="md">
          {problem && (
            <Alert tone="danger" title="The theme was not created" headingAs="h3">
              {describeProblem(problem)}
            </Alert>
          )}
          <Inline gap="md" align="end" wrap>
            <FormField
              label="Name"
              hint="Lower-case letters, digits and hyphens, e.g. acme."
              required
            >
              <Input name="name" autoComplete="off" pattern="[a-z][a-z0-9\-]{0,39}" required />
            </FormField>
            <FormField label="Start from">
              <Select name="from" options={presets.map((value) => ({ value, label: value }))} />
            </FormField>
            <Button type="submit" loading={busy} loadingLabel="Creating">
              Create theme
            </Button>
          </Inline>
        </Stack>
      </form>
    </Card>
  );
}
