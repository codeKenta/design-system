import type { Mode } from '@ds/tokens';

/** Attribute that selects the brand on the theme root, e.g. `<html data-ds-brand="fjord">`. */
export const BRAND_ATTRIBUTE = 'data-ds-brand';
/** Attribute that selects the colour mode on the theme root, e.g. `<html data-ds-mode="dark">`. */
export const MODE_ATTRIBUTE = 'data-ds-mode';

/** CSS selector that scopes a brand × mode theme. */
export function themeSelector(brand: string, mode: Mode): string {
  return `[${BRAND_ATTRIBUTE}="${brand}"][${MODE_ATTRIBUTE}="${mode}"]`;
}

export { BRANDS, MODES, cssVarName } from '@ds/tokens';
export type { Brand, Mode } from '@ds/tokens';
