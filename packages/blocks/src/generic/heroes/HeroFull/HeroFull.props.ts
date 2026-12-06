export { HERO_HEADING_LEVELS } from '../HeroSplit/HeroSplit.props';
export const HERO_FULL_OVERLAYS = ['panel', 'scrim'] as const;
export const HERO_FULL_HEIGHTS = ['md', 'lg', 'screen'] as const;
export type HeroFullHeight = (typeof HERO_FULL_HEIGHTS)[number];

export const heroFullDefaults = {
  headingAs: 'h1',
  overlay: 'panel',
  align: 'center',
  height: 'lg',
} as const;
