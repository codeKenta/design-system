import type { SemanticTokens } from '@ds/tokens';

/**
 * Token keys components accept as props. Kept here (not imported from @ds/tokens at runtime) so
 * component bundles stay free of the token tooling; `satisfies` and tokens.test.ts keep them in
 * step with the token schema.
 */
export const SPACE_KEYS = [
  '3xs',
  '2xs',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
] as const satisfies readonly (keyof SemanticTokens['space'])[];
export type SpaceKey = (typeof SPACE_KEYS)[number];

/** Spacing props also accept `none`. */
export const SPACE_OPTIONS = ['none', ...SPACE_KEYS] as const;
export type SpaceOption = (typeof SPACE_OPTIONS)[number];

export const RADIUS_KEYS = [
  'none',
  'control',
  'container',
  'pill',
] as const satisfies readonly (keyof SemanticTokens['radius'])[];
export type RadiusKey = (typeof RADIUS_KEYS)[number];

export const ELEVATION_KEYS = [
  'raised',
  'overlay',
  'modal',
] as const satisfies readonly (keyof SemanticTokens['elevation'])[];
export const SHADOW_OPTIONS = ['none', ...ELEVATION_KEYS] as const;
export type ShadowOption = (typeof SHADOW_OPTIONS)[number];

/** Surfaces a layout box may paint, each paired with a text colour that passes contrast on it. */
export const SURFACE_KEYS = [
  'background',
  'surface',
  'surfaceRaised',
  'surfaceSunken',
  'surfaceInverse',
] as const satisfies readonly (keyof SemanticTokens['color'])[];
export const BACKGROUND_OPTIONS = ['none', ...SURFACE_KEYS] as const;
export type BackgroundOption = (typeof BACKGROUND_OPTIONS)[number];

export const BORDER_OPTIONS = ['none', 'default', 'strong'] as const;
export type BorderOption = (typeof BORDER_OPTIONS)[number];

export const TYPOGRAPHY_ROLES = [
  'display',
  'heading1',
  'heading2',
  'heading3',
  'heading4',
  'heading5',
  'heading6',
  'body',
  'bodySm',
  'label',
  'caption',
  'code',
] as const satisfies readonly (keyof SemanticTokens['typography'])[];
export type TypographyRole = (typeof TYPOGRAPHY_ROLES)[number];

/** Intents with a colour set (solid, on-solid, subtle, text). */
export const INTENT_KEYS = [
  'primary',
  'accent',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const;
export type IntentKey = (typeof INTENT_KEYS)[number];

/**
 * Text colours. `inherit` keeps the surrounding colour (safe on any surface, including inverse);
 * the others are contrast-checked against every standard surface.
 */
export const TEXT_TONES = [
  'inherit',
  'default',
  'muted',
  'primary',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
] as const;
export type TextTone = (typeof TEXT_TONES)[number];
