import { createElement, Fragment, type ReactElement } from 'react';
import type { LinkComponent } from '../shared/section.props';
import type { BlockName } from '../schemas';
import { BLOCK_COMPONENTS, LINK_BLOCKS, type AnyBlock } from './components';
import { withPlaceholders } from './placeholders';
import type { Page, PageIssue } from './types';
import { validatePage } from './validatePage';

export interface RenderPageOptions {
  /** Fill missing copy and images from each block's mock, to preview a layout without copy. */
  placeholders?: boolean | undefined;
  /** Router link component for blocks with links; plain `<a>` by default. */
  linkComponent?: LinkComponent | undefined;
}

export interface RenderPageResult {
  /** The blocks in order, or `null` when there are issues. */
  element: ReactElement | null;
  /** Validation issues. Empty when the page rendered. */
  issues: PageIssue[];
  /** The page that was validated: with placeholders filled in, when asked for. */
  page: unknown;
}

/**
 * Validates a page against the block manifest and renders its blocks in order. Nothing is
 * rendered unless the whole page is valid.
 */
export function renderPage(page: unknown, options: RenderPageOptions = {}): RenderPageResult {
  const filled =
    options.placeholders &&
    typeof page === 'object' &&
    page !== null &&
    Array.isArray((page as Page).blocks)
      ? withPlaceholders(page as Page)
      : page;
  const { issues } = validatePage(filled);
  if (issues.length > 0) return { element: null, issues, page: filled };

  const blocks = (filled as Page).blocks.map((node, index) => {
    const name = node.block as BlockName;
    const component: AnyBlock = BLOCK_COMPONENTS[name];
    return createElement(component, {
      ...node.props,
      ...(options.linkComponent &&
        LINK_BLOCKS.has(name) && { linkComponent: options.linkComponent }),
      key: node.key ?? `${String(index)}-${name}`,
    });
  });
  return { element: createElement(Fragment, null, ...blocks), issues: [], page: filled };
}
