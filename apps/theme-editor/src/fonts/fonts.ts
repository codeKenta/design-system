import type { Theme } from '@ds/tokens';

/**
 * Fonts from Fontsource (https://fontsource.org): open-source fonts, each available as an npm
 * package and from the jsDelivr CDN. The editor picks a font, writes a font stack with fallbacks
 * into the brand, and loads the font files from the CDN to preview it. This module is shared by
 * the API (server) and the editor (browser), so it holds no font list itself.
 */

export type FontCategory =
  'sans-serif' | 'serif' | 'slab-serif' | 'monospace' | 'display' | 'handwriting' | 'other';

export interface FontInfo {
  /** Fontsource id, e.g. `playfair-display`: the package and CDN name. */
  id: string;
  /** Family name, e.g. `Playfair Display`. */
  family: string;
  category: FontCategory;
  weights: number[];
  /** One variable file covers every weight. */
  variable: boolean;
  italic: boolean;
}

export const CDN = 'https://cdn.jsdelivr.net/fontsource/fonts';

const SANS = 'system-ui, sans-serif';
const FALLBACKS: Record<FontCategory, string> = {
  'sans-serif': SANS,
  display: SANS,
  other: SANS,
  handwriting: 'cursive',
  serif: 'Georgia, serif',
  'slab-serif': 'Georgia, serif',
  monospace: 'ui-monospace, Menlo, monospace',
};

/** The brand's three font roles fall back to their own generic family, whatever the font is. */
const ROLE_FALLBACKS: Record<string, string> = {
  'typography.sans': SANS,
  'typography.serif': FALLBACKS.serif,
  'typography.mono': FALLBACKS.monospace,
};

/** A font stack for a field: the font, then fallbacks for the field's role or the font's kind. */
export function fontStack(font: FontInfo, path: string): string {
  return `"${font.family}", ${ROLE_FALLBACKS[path] ?? FALLBACKS[font.category]}`;
}

/** The first family of a stack, unquoted: `"Geist Mono", monospace` → `Geist Mono`. */
export function firstFamily(stack: string): string {
  return (stack.split(',')[0] ?? '').trim().replace(/^["']|["']$/g, '');
}

/** Finds fonts by family name, ignoring case. */
export class FontIndex {
  readonly #byFamily: Map<string, FontInfo>;
  readonly #byId: Map<string, FontInfo>;

  constructor(readonly fonts: readonly FontInfo[]) {
    this.#byFamily = new Map(fonts.map((font) => [font.family.toLowerCase(), font]));
    this.#byId = new Map(fonts.map((font) => [font.id, font]));
  }

  byId(id: string): FontInfo | undefined {
    return this.#byId.get(id);
  }

  /** The font a stack starts with, when Fontsource has it. */
  forStack(stack: string | undefined): FontInfo | undefined {
    return stack === undefined ? undefined : this.#byFamily.get(firstFamily(stack).toLowerCase());
  }
}

/** The weight files of a static font closest to the weights asked for. */
function staticWeights(font: FontInfo, wanted: ReadonlySet<number>): number[] {
  const nearest = (weight: number) =>
    font.weights.reduce((best, w) => (Math.abs(w - weight) < Math.abs(best - weight) ? w : best));
  return [...new Set([...wanted].map(nearest))].sort((a, b) => a - b);
}

/**
 * The font's Latin file on the jsDelivr CDN for a weight, and the `font-weight` it covers: the
 * whole range for a variable font, else the nearest weight the font has.
 */
export function fontFile(font: FontInfo, weight = 400): { url: string; weight: string } {
  if (font.variable)
    return {
      url: `${CDN}/${font.id}:vf@latest/latin-wght-normal.woff2`,
      weight: `${String(Math.min(...font.weights))} ${String(Math.max(...font.weights))}`,
    };
  const [nearest = weight] = staticWeights(font, new Set([weight]));
  return {
    url: `${CDN}/${font.id}@latest/latin-${String(nearest)}-normal.woff2`,
    weight: String(nearest),
  };
}

/**
 * `@font-face` rules that load a font's Latin files from the jsDelivr CDN: the variable file, or
 * one static file per weight (the nearest the font has to each weight asked for).
 */
export function fontFaceCss(font: FontInfo, weights: ReadonlySet<number> = new Set([400])): string {
  const files = font.variable
    ? [fontFile(font)]
    : staticWeights(font, weights).map((w) => fontFile(font, w));
  return files
    .map(
      ({ url, weight }) =>
        `@font-face {\n  font-family: "${font.family}";\n  font-style: normal;\n  font-display: swap;\n  font-weight: ${weight};\n  src: url("${url}") format("woff2");\n}\n`,
    )
    .join('');
}

/** The npm package that self-hosts a font. */
export const fontPackage = (font: FontInfo): string =>
  font.variable ? `@fontsource-variable/${font.id}` : `@fontsource/${font.id}`;

/**
 * The Fontsource fonts a theme uses, with the weights it uses them at: the first family of every
 * text style, in both modes, and of the brand's three font stacks.
 */
export function themeFonts(theme: Theme, index: FontIndex): Map<FontInfo, Set<number>> {
  const used = new Map<FontInfo, Set<number>>();
  const add = (stack: string, weight: number) => {
    const font = index.forStack(stack);
    if (!font) return;
    const weights = used.get(font) ?? new Set<number>();
    weights.add(weight);
    used.set(font, weights);
  };
  for (const mode of [theme.light, theme.dark]) {
    for (const stack of Object.values(mode.semantic.font)) add(stack, 400);
    for (const style of Object.values(mode.semantic.typography))
      add(style.family, Number.parseInt(style.weight, 10) || 400);
  }
  return used;
}

/** `@font-face` rules for every Fontsource font a theme uses. Empty when it uses none. */
export function themeFontCss(theme: Theme, index: FontIndex): string {
  return [...themeFonts(theme, index)]
    .map(([font, weights]) => fontFaceCss(font, weights))
    .join('');
}
