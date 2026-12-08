'use client';

import { useEffect, useMemo, type ReactNode } from 'react';
import { renderPage, type RenderPageOptions } from './renderPage';
import type { PageIssue } from './types';

export type BlockPageProps = RenderPageOptions & {
  /** The page, e.g. parsed from a model's JSON output: `{ blocks: [{ block, props }] }`. */
  page: unknown;
  /** Shown instead when the page is invalid. Default: nothing. */
  fallback?: ReactNode;
  /** Called with the issues when the page is invalid, e.g. to send them back to the model. */
  onInvalid?: (issues: PageIssue[]) => void;
};

/** Renders a page of blocks when it is valid, or `fallback` and `onInvalid` when it is not. */
export function BlockPage({
  page,
  placeholders,
  linkComponent,
  fallback = null,
  onInvalid,
}: BlockPageProps) {
  const { element, issues } = useMemo(
    () => renderPage(page, { placeholders, linkComponent }),
    [page, placeholders, linkComponent],
  );
  useEffect(() => {
    if (issues.length > 0) onInvalid?.(issues);
  }, [issues, onInvalid]);
  return element ?? fallback;
}
