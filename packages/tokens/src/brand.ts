import { z } from 'zod';
import type { ComponentTokens, SemanticTokens } from './schema.ts';
import { FONT_FAMILY_PATTERN, FONT_WEIGHTS, type FontWeightValue } from './values.ts';

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

export const SHAPES = ['sharp', 'soft', 'rounded'] as const;
export const DENSITIES = ['compact', 'comfortable'] as const;
export const TYPE_SCALES = ['compact', 'default', 'expressive'] as const;
export const ELEVATIONS = ['flat', 'soft', 'pronounced'] as const;

/**
 * What a brand decides. This is the small, safe surface a theme generator writes: seed colours
 * and a few design choices. `resolveTheme` turns it into a complete, validated, accessible theme.
 */
export interface BrandInput {
  /** Lower-case identifier, used in the `data-ds-brand` attribute. */
  name: string;
  /** Hex seed colours. Each becomes an 11-step tonal palette. Status seeds default to DEFAULT_STATUS_SEEDS. */
  seeds: {
    primary: string;
    neutral: string;
    accent: string;
    success?: string;
    warning?: string;
    danger?: string;
    info?: string;
  };
  typography: {
    sans: string;
    serif: string;
    mono: string;
    /** Font used for display and heading styles. */
    headings: 'sans' | 'serif';
    headingWeight: FontWeightValue;
    scale: (typeof TYPE_SCALES)[number];
  };
  /** Corner rounding of controls and containers. */
  shape: (typeof SHAPES)[number];
  /** Spacing scale. */
  density: (typeof DENSITIES)[number];
  /** Shadow strength. */
  elevation: (typeof ELEVATIONS)[number];
  /** Optional escape hatch, applied to both modes. Colours are not overridable: they come from seeds. */
  overrides?: {
    semantic?: DeepPartial<Omit<SemanticTokens, 'color'>>;
    component?: DeepPartial<ComponentTokens>;
  };
}

export const DEFAULT_STATUS_SEEDS = {
  success: '#1e8e4f',
  warning: '#e3a008',
  danger: '#d03b3b',
  info: '#2f6fdb',
} as const;

const hexSeed = z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, 'Seed must be a hex colour');
const fontFamily = z
  .string()
  .regex(FONT_FAMILY_PATTERN, 'Font family contains disallowed characters');

/**
 * Runtime schema for a brand input (e.g. from a generator). Overrides are checked loosely here
 * and strictly when the resolved theme is validated.
 */
export const brandInputSchema = z.strictObject({
  name: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/, 'Brand name must be a lower-case identifier'),
  seeds: z.strictObject({
    primary: hexSeed,
    neutral: hexSeed,
    accent: hexSeed,
    success: hexSeed.optional(),
    warning: hexSeed.optional(),
    danger: hexSeed.optional(),
    info: hexSeed.optional(),
  }),
  typography: z.strictObject({
    sans: fontFamily,
    serif: fontFamily,
    mono: fontFamily,
    headings: z.enum(['sans', 'serif']),
    headingWeight: z.enum(FONT_WEIGHTS),
    scale: z.enum(TYPE_SCALES),
  }),
  shape: z.enum(SHAPES),
  density: z.enum(DENSITIES),
  elevation: z.enum(ELEVATIONS),
  overrides: z
    .strictObject({
      semantic: z.record(z.string(), z.unknown()).optional(),
      component: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
});

/** Identity helper that gives brand definitions full type checking and autocompletion. */
export function defineBrand<const B extends BrandInput>(brand: B): B {
  return brand;
}
