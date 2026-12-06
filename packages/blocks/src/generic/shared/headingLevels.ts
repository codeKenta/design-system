/** Heading levels for a section block: below the page's h1. */
export const SECTION_HEADING_LEVELS = ['h2', 'h3', 'h4'] as const;
export type SectionHeadingLevel = (typeof SECTION_HEADING_LEVELS)[number];
