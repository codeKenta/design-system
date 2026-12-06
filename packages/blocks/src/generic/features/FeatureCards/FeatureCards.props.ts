export { SECTION_HEADING_LEVELS } from '../../shared/headingLevels';
export const FEATURE_CARD_COLUMNS = { min: 2, max: 4 } as const;
export const featureCardsDefaults = {
  headingAs: 'h2',
  columns: 3,
  ratio: 'square',
  align: 'start',
} as const;
