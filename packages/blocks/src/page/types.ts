import type { BlockName } from '../schemas';

/** One block on a page: which block, and its props as plain JSON. */
export interface PageBlock {
  /** A block name from the manifest, e.g. `"HeroSplit"`. */
  block: BlockName | (string & {});
  props?: Record<string, unknown>;
  /** Optional stable key, e.g. when blocks are reordered. Unique on the page. */
  key?: string;
}

/** A page: blocks stacked in order, top to bottom. */
export interface Page {
  blocks: PageBlock[];
}

export interface PageIssue {
  /** Where the problem is, e.g. `$.blocks[1].props.heading`. */
  path: string;
  message: string;
}

export interface PageValidation {
  valid: boolean;
  issues: PageIssue[];
}

/** The most blocks a page may have. */
export const MAX_PAGE_BLOCKS = 40;
