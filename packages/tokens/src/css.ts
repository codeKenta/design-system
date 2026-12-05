import {
  componentSchema,
  MODES,
  semanticSchema,
  walkSchema,
  type Mode,
  type ModeTokens,
  type Theme,
} from './schema.ts';
import { REF_PATTERN } from './validate.ts';

/** Prefix for every CSS custom property the design system emits: `--ds-…`. */
export const CSS_VAR_PREFIX = 'ds';

/** Attribute that selects the brand on the theme root, e.g. `<html data-ds-brand="fjord">`. */
export const BRAND_ATTRIBUTE = 'data-ds-brand';
/** Attribute that selects the colour mode on the theme root, e.g. `<html data-ds-mode="dark">`. */
export const MODE_ATTRIBUTE = 'data-ds-mode';

const kebab = (segment: string) => segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/**
 * CSS custom property for a token path. Semantic paths omit the tier
 * (`['color', 'surfaceRaised']` → `--ds-color-surface-raised`); component paths start with the
 * component (`['button', 'radius']` → `--ds-button-radius`).
 */
export function cssVarName(path: readonly string[]): string {
  if (path.length === 0) throw new Error('cssVarName: token path must not be empty');
  return `--${CSS_VAR_PREFIX}-${path.map(kebab).join('-')}`;
}

/** CSS selector that scopes a brand × mode theme. */
export function themeSelector(brand: string, mode: Mode): string {
  return `[${BRAND_ATTRIBUTE}="${brand}"][${MODE_ATTRIBUTE}="${mode}"]`;
}

function get(source: unknown, path: readonly string[]): string {
  let node = source;
  for (const key of path) node = (node as Record<string, unknown>)[key];
  if (typeof node !== 'string') throw new Error(`No token value at ${path.join('.')}`);
  return node;
}

/**
 * Every CSS custom property for one mode, in schema order. Component references stay live as
 * `var(--ds-…)`, so overriding a semantic token at runtime also updates the components using it.
 */
export function themeVars(tokens: ModeTokens): Record<string, string> {
  const vars: Record<string, string> = {};
  walkSchema(semanticSchema, (path) => {
    vars[cssVarName(path)] = get(tokens.semantic, path);
  });
  walkSchema(componentSchema, (path) => {
    const value = get(tokens.component, path);
    const ref = REF_PATTERN.exec(value);
    vars[cssVarName(path)] = ref ? `var(${cssVarName((ref[1] ?? '').split('.'))})` : value;
  });
  return vars;
}

export interface ThemeCssOptions {
  /** Selector per mode. Defaults to `[data-ds-brand="<name>"][data-ds-mode="<mode>"]`. */
  selector?: (mode: Mode) => string;
}

/** Every motion duration variable, so reduced-motion users get no animation. */
const DURATION_VARS: readonly string[] = (() => {
  const names: string[] = [];
  walkSchema(semanticSchema, (path, type) => {
    if (type === 'duration') names.push(cssVarName(path));
  });
  return names;
})();

/**
 * CSS for a theme: one rule per mode, each setting `color-scheme` and every custom property, plus
 * a `prefers-reduced-motion` rule that sets every motion duration to 0ms.
 */
export function themeToCss(theme: Theme, options: ThemeCssOptions = {}): string {
  const selector = options.selector ?? ((mode: Mode) => themeSelector(theme.name, mode));
  const modes = MODES.map((mode) => {
    const declarations = Object.entries(themeVars(theme[mode]))
      .map(([name, value]) => `  ${name}: ${value};`)
      .join('\n');
    return `${selector(mode)} {\n  color-scheme: ${mode};\n${declarations}\n}\n`;
  });
  const reducedMotion = [
    '@media (prefers-reduced-motion: reduce) {',
    `  ${MODES.map(selector).join(',\n  ')} {`,
    ...DURATION_VARS.map((name) => `    ${name}: 0ms;`),
    '  }',
    '}',
    '',
  ].join('\n');
  return [...modes, reducedMotion].join('\n');
}
