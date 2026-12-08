/** Heading levels for a section block: below the page's h1. */
export const SECTION_HEADING_LEVELS = ['h2', 'h3', 'h4'] as const;
export type SectionHeadingLevel = (typeof SECTION_HEADING_LEVELS)[number];

const NEXT = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5' } as const;

/** The level one below `level`: for headings inside a block, such as card titles. */
export const nextHeadingLevel = <L extends keyof typeof NEXT>(level: L) => NEXT[level];
