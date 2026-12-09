import { z } from 'zod';
import { checkContrast, type ContrastFailure } from './color/contrast.ts';
import {
  componentSchema,
  MODES,
  semanticSchema,
  semanticTypes,
  type SchemaNode,
  type Theme,
  type TokenType,
} from './schema.ts';
import {
  BORDER_WIDTHS,
  DURATIONS,
  EASING_PATTERN,
  FONT_FAMILY_PATTERN,
  FONT_SIZES,
  FONT_WEIGHTS,
  HEX_COLOR_PATTERN,
  LETTER_SPACINGS,
  LINE_HEIGHTS,
  RADII,
  SHADOW_PATTERN,
  SPACE_VALUES,
} from './values.ts';

export const valueSchemas: Record<TokenType, z.ZodType<string>> = {
  color: z
    .string()
    .regex(HEX_COLOR_PATTERN, 'Expected a lower-case hex colour (#rrggbb or #rrggbbaa)'),
  space: z.enum(SPACE_VALUES),
  radius: z.enum(RADII),
  borderWidth: z.enum(BORDER_WIDTHS),
  fontFamily: z.string().regex(FONT_FAMILY_PATTERN, 'Font family contains disallowed characters'),
  fontSize: z.enum(FONT_SIZES),
  fontWeight: z.enum(FONT_WEIGHTS),
  lineHeight: z.enum(LINE_HEIGHTS),
  letterSpacing: z.enum(LETTER_SPACINGS),
  shadow: z.string().regex(SHADOW_PATTERN, 'Shadow contains disallowed characters'),
  duration: z.enum(DURATIONS),
  easing: z.string().regex(EASING_PATTERN, 'Expected a CSS easing keyword or cubic-bezier()'),
};

export const REF_PATTERN = /^\{semantic\.([A-Za-z0-9.]+)\}$/;

/** A component value: a valid literal of the token's type, or a reference to a semantic token of that type. */
export function componentValueSchema(type: TokenType): z.ZodType<string> {
  return z.string().superRefine((value, ctx) => {
    const ref = REF_PATTERN.exec(value);
    if (ref) {
      const target = semanticTypes.get(ref[1] ?? '');
      if (!target)
        ctx.addIssue({ code: 'custom', message: `Unknown semantic token in reference ${value}` });
      else if (target !== type)
        ctx.addIssue({
          code: 'custom',
          message: `Reference ${value} is a ${target} token, expected ${type}`,
        });
      return;
    }
    const result = valueSchemas[type].safeParse(value);
    if (!result.success)
      for (const issue of result.error.issues)
        ctx.addIssue({ code: 'custom', message: issue.message });
  });
}

function fromSchema(node: SchemaNode, leaf: (type: TokenType) => z.ZodType<string>): z.ZodType {
  if (typeof node === 'string') return leaf(node);
  return z.strictObject(
    Object.fromEntries(Object.entries(node).map(([k, v]) => [k, fromSchema(v, leaf)])),
  );
}

const modeSchema = z.strictObject({
  semantic: fromSchema(semanticSchema, (type) => valueSchemas[type]),
  component: fromSchema(componentSchema, componentValueSchema),
});

/** Runtime schema for a complete theme. Use it to validate generated themes. */
export const themeSchema = z.strictObject({
  name: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/, 'Theme name must be a lower-case identifier'),
  light: modeSchema,
  dark: modeSchema,
});

export interface ThemeIssue {
  path: string;
  message: string;
}

export type ValidationResult =
  | { ok: true; theme: Theme; contrast: ContrastFailure[] }
  | { ok: false; issues: ThemeIssue[]; contrast: ContrastFailure[] };

/**
 * Validates an unknown value as a theme: shape, allowed values, references, and WCAG contrast of
 * every defined colour pair in both modes. A theme is valid only if all of these pass.
 */
export function validateTheme(input: unknown): ValidationResult {
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      contrast: [],
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    };
  }
  const theme = parsed.data as Theme;
  const contrast = MODES.flatMap((mode) => checkContrast(theme[mode].semantic.color, mode));
  if (contrast.length > 0) {
    return {
      ok: false,
      contrast,
      issues: contrast.map((f) => ({
        path: `${f.mode}.semantic.color.${f.foreground}`,
        message: `Contrast ${f.ratio.toFixed(2)}:1 against ${f.background}, needs ${String(f.minimum)}:1`,
      })),
    };
  }
  return { ok: true, theme, contrast };
}
