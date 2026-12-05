import { brandInputSchema, DEFAULT_STATUS_SEEDS, type BrandInput } from './brand.ts';
import { contrastRatio, NON_TEXT_CONTRAST, TEXT_CONTRAST } from './color/contrast.ts';
import {
  generatePalette,
  offsetStep,
  SCALE_STEPS,
  shiftLightness,
  stepIndex,
  type GeneratedPalette,
  type ScaleStep,
} from './color/palette.ts';
import {
  COMPONENT_DEFAULTS,
  elevationTokens,
  FIXED_SEMANTIC,
  RADIUS_PRESETS,
  SPACE_PRESETS,
  typographyTokens,
} from './presets.ts';
import {
  INTENTS,
  MODES,
  type Intent,
  type Mode,
  type ModeTokens,
  type SemanticColor,
  type SemanticTokens,
  type Theme,
} from './schema.ts';
import { validateTheme } from './validate.ts';
import type { HexColor } from './values.ts';

const WHITE = '#ffffff' as HexColor;
const BLACK = '#000000' as HexColor;

/** A colour the resolver moved along its scale to meet a contrast minimum. */
export interface ContrastAdjustment {
  mode: Mode;
  token: SemanticColor;
  from: HexColor;
  to: HexColor;
}

export interface ResolvedTheme {
  theme: Theme;
  /** Informational: where generated colours were adjusted for contrast. */
  adjustments: ContrastAdjustment[];
}

type Palettes = Record<Intent, GeneratedPalette>;
type Colors = SemanticTokens['color'];

const cap = <S extends string>(s: S) => (s.charAt(0).toUpperCase() + s.slice(1)) as Capitalize<S>;

class ColorBuilder {
  readonly colors = {} as Colors;
  readonly adjustments: ContrastAdjustment[] = [];

  constructor(
    private readonly mode: Mode,
    private readonly palettes: Palettes,
  ) {}

  set(token: SemanticColor, value: HexColor): HexColor {
    this.colors[token] = value;
    return value;
  }

  /**
   * Takes `start` from the intent's scale and walks it (darker in light mode, lighter in dark
   * mode) until it reaches `minimum` against every background. Falls back to black or white.
   */
  accessible(
    token: SemanticColor,
    intent: Intent,
    start: ScaleStep,
    backgrounds: readonly SemanticColor[],
    minimum: number,
  ): HexColor {
    const scale = this.palettes[intent].steps;
    const direction = this.mode === 'light' ? 1 : -1;
    const passes = (color: string) =>
      backgrounds.every((bg) => contrastRatio(color, this.colors[bg]) >= minimum);

    const candidates: HexColor[] = [];
    for (let i = stepIndex(start); i >= 0 && i < SCALE_STEPS.length; i += direction) {
      const step = SCALE_STEPS[i];
      if (step !== undefined) candidates.push(scale[step]);
    }
    candidates.push(this.mode === 'light' ? BLACK : WHITE);

    const chosen = candidates.find(passes) ?? (this.mode === 'light' ? BLACK : WHITE);
    if (chosen !== scale[start])
      this.adjustments.push({ mode: this.mode, token, from: scale[start], to: chosen });
    return this.set(token, chosen);
  }
}

function resolveColors(
  mode: Mode,
  palettes: Palettes,
): { colors: Colors; adjustments: ContrastAdjustment[] } {
  const b = new ColorBuilder(mode, palettes);
  const n = palettes.neutral.steps;
  const light = mode === 'light';

  // Surfaces and fixed neutrals first: everything else is checked against them.
  b.set('background', light ? WHITE : n[950]);
  b.set('surface', light ? WHITE : n[900]);
  b.set('surfaceRaised', light ? WHITE : n[800]);
  b.set('surfaceSunken', light ? n[50] : shiftLightness(n[950], -0.05));
  b.set('surfaceInverse', light ? n[900] : n[50]);
  b.set('border', light ? n[200] : n[800]);
  b.set('disabled', light ? n[100] : n[800]);
  b.set('onDisabled', light ? n[400] : n[500]);
  b.set('overlay', `${light ? n[950] : BLACK}${light ? '99' : 'b3'}` as HexColor);

  const surfaces = ['background', 'surface', 'surfaceRaised', 'surfaceSunken'] as const;
  b.accessible('text', 'neutral', light ? 900 : 50, surfaces, TEXT_CONTRAST);
  b.accessible('textMuted', 'neutral', light ? 600 : 400, surfaces, TEXT_CONTRAST);
  b.accessible('textInverse', 'neutral', light ? 50 : 900, ['surfaceInverse'], TEXT_CONTRAST);
  b.accessible(
    'borderStrong',
    'neutral',
    light ? 400 : 500,
    ['background', 'surface'],
    NON_TEXT_CONTRAST,
  );

  for (const intent of INTENTS) resolveIntent(b, intent, mode, palettes[intent]);

  const primaryFocus = light
    ? palettes.primary.seedStep
    : offsetStep(palettes.primary.seedStep, -2);
  b.accessible('focusRing', 'primary', primaryFocus, surfaces, NON_TEXT_CONTRAST);

  return { colors: b.colors, adjustments: b.adjustments };
}

function resolveIntent(
  b: ColorBuilder,
  intent: Intent,
  mode: Mode,
  palette: GeneratedPalette,
): void {
  const { steps, seedStep } = palette;
  const light = mode === 'light';
  const on = `on${cap(intent)}` as SemanticColor;

  // Solid fill: the seed itself in light mode (neutral uses a dark grey for a quiet secondary
  // fill); in dark mode no darker than 500, so it stands out from dark surfaces.
  const solidStep: ScaleStep =
    intent === 'neutral'
      ? light
        ? 800
        : 200
      : light
        ? seedStep
        : (SCALE_STEPS[Math.min(stepIndex(seedStep), stepIndex(500))] ?? 500);
  const solid = b.set(intent, steps[solidStep]);

  // Text on the fill: white if it passes, otherwise black. One of them always reaches 4.58:1.
  const onColor = contrastRatio(WHITE, solid) >= TEXT_CONTRAST ? WHITE : BLACK;
  b.set(on, onColor);

  // Hover and active move away from the text colour, so their contrast only increases.
  const away = onColor === WHITE ? 1 : -1;
  b.set(`${intent}Hover` as SemanticColor, steps[offsetStep(solidStep, away)]);
  b.set(`${intent}Active` as SemanticColor, steps[offsetStep(solidStep, 2 * away)]);

  b.set(`${intent}Subtle` as SemanticColor, light ? steps[50] : shiftLightness(steps[950], -0.03));
  b.accessible(
    `${intent}Text` as SemanticColor,
    intent,
    light ? 700 : 300,
    ['background', 'surface', 'surfaceRaised', 'surfaceSunken', `${intent}Subtle` as SemanticColor],
    TEXT_CONTRAST,
  );
}

type PlainObject = Record<string, unknown>;
const isObject = (v: unknown): v is PlainObject =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function deepMerge<T>(base: T, patch: unknown): T {
  if (!isObject(base) || !isObject(patch)) return (patch === undefined ? base : patch) as T;
  const out: PlainObject = { ...base };
  for (const [key, value] of Object.entries(patch)) out[key] = deepMerge(out[key], value);
  return out as T;
}

export class ThemeResolutionError extends Error {
  constructor(
    message: string,
    readonly issues: { path: string; message: string }[],
  ) {
    super(`${message}\n${issues.map((i) => `  ${i.path}: ${i.message}`).join('\n')}`);
    this.name = 'ThemeResolutionError';
  }
}

/**
 * Resolves a brand input into a complete theme (light + dark), guaranteed to pass schema
 * validation and every WCAG contrast pair. Throws ThemeResolutionError otherwise.
 */
export function resolveTheme(input: BrandInput): ResolvedTheme {
  const parsedInput = brandInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new ThemeResolutionError(
      `Invalid brand input "${input.name}"`,
      parsedInput.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    );
  }

  const seeds = { ...DEFAULT_STATUS_SEEDS, ...input.seeds };
  const palettes = Object.fromEntries(
    INTENTS.map((intent) => [intent, generatePalette(seeds[intent])]),
  ) as Palettes;

  const adjustments: ContrastAdjustment[] = [];
  const mode = (m: Mode): ModeTokens => {
    const { colors, adjustments: modeAdjustments } = resolveColors(m, palettes);
    adjustments.push(...modeAdjustments);
    const semantic: SemanticTokens = {
      color: colors,
      space: SPACE_PRESETS[input.density],
      radius: RADIUS_PRESETS[input.shape],
      font: {
        sans: input.typography.sans,
        serif: input.typography.serif,
        mono: input.typography.mono,
      },
      typography: typographyTokens(input.typography),
      elevation: elevationTokens(input.elevation, m, palettes.neutral.steps[950]),
      ...structuredClone(FIXED_SEMANTIC),
    };
    return {
      semantic: deepMerge(semantic, input.overrides?.semantic),
      component: deepMerge(structuredClone(COMPONENT_DEFAULTS), input.overrides?.component),
    };
  };

  const theme: Theme = { name: input.name, light: mode(MODES[0]), dark: mode(MODES[1]) };
  const result = validateTheme(theme);
  if (!result.ok)
    throw new ThemeResolutionError(
      `Brand "${input.name}" does not resolve to a valid theme`,
      result.issues,
    );
  return { theme: result.theme, adjustments };
}
