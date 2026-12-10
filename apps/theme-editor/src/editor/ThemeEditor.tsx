'use client';

import {
  Accordion,
  AccordionItem,
  Alert,
  Badge,
  Button,
  FormField,
  Inline,
  Input,
  Stack,
  Text,
} from '@ds/react';
import { EDITABLE_FIELDS, type BrandInput } from '@ds/tokens';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { describeProblem, type Problem } from '../app/_components/problem';
import {
  createDraft,
  draftValue,
  effectiveValue,
  groupFields,
  issuesByField,
  revertField,
  searchFields,
  setField,
  toEdits,
} from './draft';
import s from './editor.module.css';
import { FieldControl } from './FieldControl';
import { Preview } from './Preview';

export interface ThemeEditorProps {
  themeId: string;
  version: number;
  brand: BrandInput;
}

const plural = (count: number, word: string) => `${String(count)} ${word}${count === 1 ? '' : 's'}`;

/**
 * Every editable field beside a live preview. Changes stay in the browser as a draft, checked as
 * they are made, until Save adds them to the theme as one version.
 */
export function ThemeEditor({ themeId, version, brand }: ThemeEditorProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => createDraft(brand));
  const [savedVersion, setSavedVersion] = useState(version);
  // A new version from the server (a save, or going back in the history) starts a fresh draft.
  if (version !== savedVersion) {
    setSavedVersion(version);
    setDraft(createDraft(brand));
  }
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string[]>(['Colours']);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const pending = draft.edits.size;
  const canSave = pending > 0 && draft.issues.length === 0;

  const groups = useMemo(() => groupFields(searchFields(EDITABLE_FIELDS, query)), [query]);
  const searching = query.trim() !== '';
  const { byPath, other } = useMemo(() => issuesByField(draft.issues, EDITABLE_FIELDS), [draft]);

  const onChange = useCallback((path: string, value: string | null) => {
    setDraft((current) => setField(current, path, value));
  }, []);
  const onRevert = useCallback((path: string) => {
    setDraft((current) => revertField(current, path));
  }, []);

  // Unsaved changes would be lost on leaving the page.
  useEffect(() => {
    if (pending === 0) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
    };
  }, [pending]);

  async function save() {
    setSaving(true);
    setProblem(null);
    const response = await fetch(`/api/themes/${encodeURIComponent(themeId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ baseVersion: savedVersion, edits: toEdits(draft.edits) }),
    });
    setSaving(false);
    if (!response.ok) {
      setProblem((await response.json()) as Problem);
      return;
    }
    router.refresh();
  }

  return (
    <div className={s.editor}>
      <div className={s.controls}>
        <Stack gap="sm" className={s.saveBar}>
          <Inline gap="sm" align="center" wrap>
            <Button
              onClick={() => void save()}
              disabled={!canSave}
              loading={saving}
              loadingLabel="Saving"
            >
              Save version
            </Button>
            <Button
              variant="outline"
              disabled={pending === 0 || saving}
              onClick={() => {
                setDraft(createDraft(draft.saved));
              }}
            >
              Discard
            </Button>
            {pending > 0 ? (
              <Badge tone="info">{plural(pending, 'unsaved change')}</Badge>
            ) : (
              <Text variant="bodySm">All changes saved</Text>
            )}
          </Inline>
          {problem && (
            <Alert tone="danger" title="Not saved" headingAs="h2">
              {describeProblem(problem)}
              {problem.error === 'conflict' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    router.refresh();
                  }}
                >
                  Load the latest version
                </Button>
              )}
            </Alert>
          )}
          {other.length > 0 && (
            <Alert tone="warning" title="These changes do not make a valid theme" headingAs="h2">
              {other.map((issue) => `${issue.path}: ${issue.message}`).join(' ')}
            </Alert>
          )}
          <FormField label="Find a setting" hint="Searches names, groups and descriptions.">
            <Input
              type="search"
              value={query}
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value);
              }}
            />
          </FormField>
        </Stack>

        {groups.length === 0 ? (
          <Text>No setting matches “{query}”.</Text>
        ) : (
          <Accordion
            headingAs="h2"
            type="multiple"
            value={searching ? groups.map(([group]) => group) : open}
            onValueChange={(value: string[]) => {
              if (!searching) setOpen(value);
            }}
          >
            {groups.map(([group, fields]) => {
              const changed = fields.filter((field) => draft.edits.has(field.path)).length;
              return (
                <AccordionItem
                  key={group}
                  value={group}
                  title={changed > 0 ? `${group} (${String(changed)} changed)` : group}
                >
                  <Stack gap="lg">
                    {group === 'Colours' && draft.adjustments.length > 0 && (
                      <Text variant="bodySm">
                        To meet contrast, {plural(draft.adjustments.length, 'colour token')} use
                        another step of their palette, e.g. {draft.adjustments[0]?.token} in{' '}
                        {draft.adjustments[0]?.mode} mode.
                      </Text>
                    )}
                    {fields.map((field) => (
                      <FieldControl
                        key={field.path}
                        field={field}
                        value={draftValue(draft, field.path)}
                        effective={effectiveValue(draft, field.path)}
                        changed={draft.edits.has(field.path)}
                        error={byPath.get(field.path)?.join(' ')}
                        onChange={onChange}
                        onRevert={onRevert}
                      />
                    ))}
                  </Stack>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
      </div>
      <Preview theme={draft.theme} />
    </div>
  );
}
