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
export const brandInputSchema = z
  .strictObject({
    name: z
      .string()
      .regex(/^[a-z][a-z0-9-]{0,39}$/, 'Brand name must be a lower-case identifier')
      .describe(
        'Lower-case identifier (letters, digits, hyphens; up to 40), used in the `data-ds-brand` attribute.',
      ),
    seeds: z
      .strictObject({
        primary: hexSeed.describe('Main brand colour: primary buttons, links, selection.'),
        neutral: hexSeed.describe(
          'Greys for text, surfaces and borders. A slightly tinted grey gives the brand warmth or coolness.',
        ),
        accent: hexSeed.describe('Secondary brand colour for highlights.'),
        success: hexSeed.optional().describe('Success messages. Defaults to a green.'),
        warning: hexSeed.optional().describe('Warnings. Defaults to an amber.'),
        danger: hexSeed.optional().describe('Errors and destructive actions. Defaults to a red.'),
        info: hexSeed.optional().describe('Information messages. Defaults to a blue.'),
      })
      .describe(
        'Hex seed colours. Each becomes an 11-step OKLCH palette; light and dark colours are picked from it and adjusted until every pair meets WCAG AA, so any seed gives an accessible theme.',
      ),
    typography: z
      .strictObject({
        sans: fontFamily.describe('Sans-serif font stack, e.g. "Inter, system-ui, sans-serif".'),
        serif: fontFamily.describe('Serif font stack, e.g. "Georgia, serif".'),
        mono: fontFamily.describe('Monospace font stack, for code.'),
        headings: z.enum(['sans', 'serif']).describe('Font used for display and heading styles.'),
        headingWeight: z.enum(FONT_WEIGHTS).describe('Font weight of display and heading styles.'),
        scale: z
          .enum(TYPE_SCALES)
          .describe(
            'Size steps between text styles: `compact` for dense apps, `expressive` for marketing pages.',
          ),
      })
      .describe(
        'Fonts and type scale. Font stacks cannot contain characters that end a CSS value.',
      ),
    shape: z
      .enum(SHAPES)
      .describe('Corner rounding of controls and containers: `sharp`, `soft` or `rounded`.'),
    density: z.enum(DENSITIES).describe('Spacing scale: `compact` fits more on screen.'),
    elevation: z.enum(ELEVATIONS).describe('Shadow strength of raised surfaces and overlays.'),
    overrides: z
      .strictObject({
        semantic: z
          .record(z.string(), z.unknown())
          .optional()
          .describe('Semantic tokens other than colour, e.g. `{ radius: { control: "…" } }`.'),
        component: z
          .record(z.string(), z.unknown())
          .optional()
          .describe('Component tokens, e.g. `{ button: { fontWeight: "700" } }`.'),
      })
      .optional()
      .describe(
        'Escape hatch for single tokens, applied to both modes. Colours cannot be overridden: they come from seeds. Checked strictly when the theme is validated.',
      ),
  })
  .describe(
    'What a brand decides: seed colours and a few design choices. `resolveTheme` turns it into a complete light and dark theme, validated and contrast-checked. This is the surface a theme generator writes; it never writes CSS.',
  );

/**
 * JSON Schema of a brand input, for a theme generator (e.g. a model asked to produce a brand).
 * Also shipped as `@ds/tokens/brand-input.schema.json`.
 */
export function brandInputJsonSchema(): Record<string, unknown> {
  return z.toJSONSchema(brandInputSchema);
}

/** Identity helper that gives brand definitions full type checking and autocompletion. */
export function defineBrand<const B extends BrandInput>(brand: B): B {
  return brand;
}
