/**
 * Allowed values for range-type tokens. A theme (hand-written or generated) may only use values
 * from these sets; each set is both a TypeScript literal union and a runtime enum.
 *
 * The keys of the `*_SCALE` objects are the core-tier names; brand presets refer to those names.
 */

/** Spacing, in quarter-rem steps (key = multiples of 0.25rem, Tailwind-style). */
export const SPACE_SCALE = {
  '0': '0',
  '0.5': '0.125rem',
  '1': '0.25rem',
  '1.5': '0.375rem',
  '2': '0.5rem',
  '3': '0.75rem',
  '4': '1rem',
  '5': '1.25rem',
  '6': '1.5rem',
  '8': '2rem',
  '10': '2.5rem',
  '12': '3rem',
  '16': '4rem',
  '20': '5rem',
  '24': '6rem',
} as const;

export const FONT_SIZE_SCALE = {
  xs: '0.75rem',
  sm: '0.875rem',
  md: '1rem',
  lg: '1.125rem',
  xl: '1.25rem',
  '2xl': '1.5rem',
  '3xl': '1.875rem',
  '4xl': '2.25rem',
  '5xl': '3rem',
  '6xl': '3.75rem',
} as const;

export const FONT_WEIGHT_SCALE = {
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
} as const;

export const LINE_HEIGHT_SCALE = {
  tight: '1.15',
  snug: '1.3',
  normal: '1.5',
  relaxed: '1.65',
} as const;

export const LETTER_SPACING_SCALE = {
  tighter: '-0.025em',
  tight: '-0.0125em',
  normal: '0',
  wide: '0.0125em',
  wider: '0.025em',
  widest: '0.05em',
} as const;

export const RADIUS_SCALE = {
  none: '0',
  xs: '0.125rem',
  sm: '0.25rem',
  md: '0.375rem',
  lg: '0.5rem',
  xl: '0.75rem',
  '2xl': '1rem',
  full: '9999px',
} as const;

export const BORDER_WIDTH_SCALE = {
  none: '0',
  thin: '1px',
  medium: '2px',
  thick: '3px',
  heavy: '4px',
} as const;

export const DURATION_SCALE = {
  instant: '0ms',
  fast: '100ms',
  quick: '150ms',
  base: '200ms',
  slow: '300ms',
  slower: '500ms',
} as const;

const values = <T extends Record<string, string>>(scale: T) =>
  Object.values(scale) as [T[keyof T], ...T[keyof T][]];

export const SPACE_VALUES = values(SPACE_SCALE);
export const FONT_SIZES = values(FONT_SIZE_SCALE);
export const FONT_WEIGHTS = values(FONT_WEIGHT_SCALE);
export const LINE_HEIGHTS = values(LINE_HEIGHT_SCALE);
export const LETTER_SPACINGS = values(LETTER_SPACING_SCALE);
export const RADII = values(RADIUS_SCALE);
export const BORDER_WIDTHS = values(BORDER_WIDTH_SCALE);
export const DURATIONS = values(DURATION_SCALE);

export type SpaceValue = (typeof SPACE_VALUES)[number];
export type FontSizeValue = (typeof FONT_SIZES)[number];
export type FontWeightValue = (typeof FONT_WEIGHTS)[number];
export type LineHeightValue = (typeof LINE_HEIGHTS)[number];
export type LetterSpacingValue = (typeof LETTER_SPACINGS)[number];
export type RadiusValue = (typeof RADII)[number];
export type BorderWidthValue = (typeof BORDER_WIDTHS)[number];
export type DurationValue = (typeof DURATIONS)[number];

/** `#rrggbb` or `#rrggbbaa`, lower-case. Themes always store colours as hex. */
export type HexColor = `#${string}`;
export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;

/**
 * Free-form values are validated by shape. They end up inside CSS declarations, so they must
 * never be able to close a declaration or rule: no `;`, braces, angle brackets, backslashes or
 * line breaks. This matters for generated themes.
 */
export const FONT_FAMILY_PATTERN = /^[A-Za-z0-9 ,"'_-]{1,200}$/;
export const SHADOW_PATTERN = /^(none|[a-z0-9 #(),.%-]{1,300})$/;
export const EASING_PATTERN =
  /^(linear|ease|ease-in|ease-out|ease-in-out|cubic-bezier\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\))$/;

/**
 * Breakpoints and z-index layers are global constants, not themeable tokens: CSS custom
 * properties cannot be used in media or container queries, so these are consumed at build time
 * (e.g. by vanilla-extract sprinkles conditions).
 */
export const BREAKPOINTS = {
  sm: '40rem',
  md: '48rem',
  lg: '64rem',
  xl: '80rem',
} as const;
export type Breakpoint = keyof typeof BREAKPOINTS;

export const Z_INDEX = {
  base: 0,
  raised: 10,
  dropdown: 1000,
  sticky: 1100,
  overlay: 1200,
  modal: 1300,
  toast: 1400,
  tooltip: 1500,
} as const;
