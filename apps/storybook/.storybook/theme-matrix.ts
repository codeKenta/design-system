import { BRANDS, MODES } from '@ds/theme';

/** Every brand × mode combination. Toolbar options, the a11y run and visual tests all use this. */
export const THEME_MATRIX = BRANDS.flatMap((brand) => MODES.map((mode) => ({ brand, mode })));
