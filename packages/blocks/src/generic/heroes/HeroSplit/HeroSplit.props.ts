export const HERO_HEADING_LEVELS = ['h1', 'h2'] as const;
export const HERO_SPLIT_MEDIA_POSITIONS = ['end', 'start'] as const;
export const HERO_SPLIT_MEDIA_SHAPES = ['rounded', 'arch', 'circle'] as const;
export type HeroSplitMediaShape = (typeof HERO_SPLIT_MEDIA_SHAPES)[number];

export const heroSplitDefaults = {
  headingAs: 'h1',
  mediaPosition: 'end',
  mediaShape: 'arch',
} as const;
