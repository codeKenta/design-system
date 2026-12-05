import { wcagContrast } from 'culori';
import { INTENTS, type Mode, type SemanticColor, type SemanticTokens } from '../schema.ts';

/** WCAG 2.2 minimums: 1.4.3 (text, AA) and 1.4.11 (non-text UI and focus indicators). */
export const TEXT_CONTRAST = 4.5;
export const NON_TEXT_CONTRAST = 3;

export interface ContrastPair {
  foreground: SemanticColor;
  backgrounds: readonly SemanticColor[];
  minimum: number;
}

const surfaces = ['background', 'surface', 'surfaceRaised', 'surfaceSunken'] as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Every colour pair a component may put together, with its minimum ratio. Components must only
 * combine colours that appear here; this list is what makes any valid theme accessible.
 * `disabled` / `onDisabled` are exempt (WCAG 1.4.3 excludes inactive components).
 */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  { foreground: 'text', backgrounds: surfaces, minimum: TEXT_CONTRAST },
  { foreground: 'textMuted', backgrounds: surfaces, minimum: TEXT_CONTRAST },
  { foreground: 'textInverse', backgrounds: ['surfaceInverse'], minimum: TEXT_CONTRAST },
  // Boundaries of form controls (inputs, unchecked checkboxes, switch tracks): WCAG 1.4.11.
  { foreground: 'borderStrong', backgrounds: surfaces, minimum: NON_TEXT_CONTRAST },
  { foreground: 'focusRing', backgrounds: surfaces, minimum: NON_TEXT_CONTRAST },
  ...INTENTS.flatMap((intent): ContrastPair[] => [
    {
      foreground: `on${cap(intent)}` as SemanticColor,
      backgrounds: [intent, `${intent}Hover`, `${intent}Active`] as SemanticColor[],
      minimum: TEXT_CONTRAST,
    },
    {
      foreground: `${intent}Text` as SemanticColor,
      backgrounds: [...surfaces, `${intent}Subtle`] as SemanticColor[],
      minimum: TEXT_CONTRAST,
    },
    // Body text on tinted panels (Alert), and the glyph of a ghost neutral IconButton on them.
    {
      foreground: 'text',
      backgrounds: [`${intent}Subtle`] as SemanticColor[],
      minimum: TEXT_CONTRAST,
    },
    {
      foreground: 'neutralText',
      backgrounds: [`${intent}Subtle`] as SemanticColor[],
      minimum: NON_TEXT_CONTRAST,
    },
  ]),
];

export interface ContrastFailure {
  mode: Mode;
  foreground: SemanticColor;
  background: SemanticColor;
  ratio: number;
  minimum: number;
}

export function contrastRatio(a: string, b: string): number {
  return wcagContrast(a, b);
}

/** Checks every pair in CONTRAST_PAIRS; returns the failures (empty means accessible). */
export function checkContrast(colors: SemanticTokens['color'], mode: Mode): ContrastFailure[] {
  const failures: ContrastFailure[] = [];
  for (const { foreground, backgrounds, minimum } of CONTRAST_PAIRS) {
    for (const background of backgrounds) {
      const ratio = contrastRatio(colors[foreground], colors[background]);
      if (ratio < minimum) failures.push({ mode, foreground, background, ratio, minimum });
    }
  }
  return failures;
}
