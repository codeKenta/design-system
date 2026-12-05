export const HEADING_LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;
export type HeadingLevel = (typeof HEADING_LEVELS)[number];
export const HEADING_SIZES = [
  'display',
  'heading1',
  'heading2',
  'heading3',
  'heading4',
  'heading5',
  'heading6',
] as const;
export const HEADING_TONES = ['inherit', 'default', 'muted'] as const;

/** Visual size that matches each level when `size` is not set. */
export const LEVEL_SIZE = {
  h1: 'heading1',
  h2: 'heading2',
  h3: 'heading3',
  h4: 'heading4',
  h5: 'heading5',
  h6: 'heading6',
} as const;

export const headingDefaults = { tone: 'inherit', align: 'start' } as const;
