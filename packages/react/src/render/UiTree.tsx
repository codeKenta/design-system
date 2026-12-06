'use client';

import { useEffect, useMemo, type ReactNode } from 'react';
import type { TreeIssue } from '../manifest/tree';
import { renderTree, type RenderOptions } from './renderTree';

export type UiTreeProps = RenderOptions & {
  /** The UI tree, e.g. parsed from a model's JSON output. */
  tree: unknown;
  /** Shown instead when the tree is invalid. Default: nothing. */
  fallback?: ReactNode;
  /** Called with the issues when the tree is invalid, e.g. to send them back to the model. */
  onInvalid?: (issues: TreeIssue[]) => void;
};

/** Renders a UI tree when it is valid, or `fallback` and `onInvalid` when it is not. */
export function UiTree({ tree, icons, onAction, fallback = null, onInvalid }: UiTreeProps) {
  const { element, issues } = useMemo(
    () => renderTree(tree, { icons, onAction }),
    [tree, icons, onAction],
  );
  useEffect(() => {
    if (issues.length > 0) onInvalid?.(issues);
  }, [issues, onInvalid]);
  return element ?? fallback;
}
