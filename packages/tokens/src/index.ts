/** Prefix for every CSS custom property the design system emits: `--ds-…`. */
export const CSS_VAR_PREFIX = 'ds';

/** Turns a token path into its CSS custom property name, e.g. `['color', 'surface']` → `--ds-color-surface`. */
export function cssVarName(path: readonly string[]): string {
  if (path.length === 0) throw new Error('cssVarName: token path must not be empty');
  return `--${CSS_VAR_PREFIX}-${path.join('-')}`;
}

/** Brands shipped with the design system. M1 replaces this with full brand definitions. */
export const BRANDS = ['fjord', 'ember'] as const;
export type Brand = (typeof BRANDS)[number];

/** Every brand has a light and a dark mode. */
export const MODES = ['light', 'dark'] as const;
export type Mode = (typeof MODES)[number];
