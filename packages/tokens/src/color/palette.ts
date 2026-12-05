import { clampChroma, formatHex, oklch, type Oklch } from 'culori';
import type { HexColor } from '../values.ts';

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type ScaleStep = (typeof SCALE_STEPS)[number];
export type Palette = Record<ScaleStep, HexColor>;

/** OKLCH lightness target per step: perceptually even, light (50) to dark (950). */
const LIGHTNESS: Record<ScaleStep, number> = {
  50: 0.975,
  100: 0.945,
  200: 0.89,
  300: 0.82,
  400: 0.72,
  500: 0.63,
  600: 0.54,
  700: 0.46,
  800: 0.38,
  900: 0.3,
  950: 0.22,
};

export interface GeneratedPalette {
  steps: Palette;
  /** The step that holds the seed colour exactly. */
  seedStep: ScaleStep;
}

const SEED_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function toOklch(color: string): Oklch {
  const parsed = oklch(color);
  if (!parsed) throw new Error(`Not a valid colour: ${color}`);
  return parsed;
}

export function toHex(color: Oklch | string): HexColor {
  return formatHex(typeof color === 'string' ? color : clampChroma(color, 'oklch')) as HexColor;
}

/** Same hue and chroma, lightness moved by `delta` (OKLCH). */
export function shiftLightness(color: string, delta: number): HexColor {
  const c = toOklch(color);
  return toHex({ ...c, l: Math.min(1, Math.max(0, c.l + delta)) });
}

/**
 * Builds an 11-step tonal scale from a seed. The seed sits unchanged at the step nearest its own
 * lightness, so the brand colour appears exactly. Other steps keep the seed's hue, taper chroma
 * towards the light and dark ends, and are clamped into the sRGB gamut.
 */
export function generatePalette(seed: string): GeneratedPalette {
  if (!SEED_PATTERN.test(seed))
    throw new Error(`Seed must be a hex colour (#rgb or #rrggbb): ${seed}`);
  const base = toOklch(seed);
  const hue = base.h ?? 0;
  const chroma = base.c;

  let seedStep: ScaleStep = SCALE_STEPS[0];
  for (const step of SCALE_STEPS) {
    if (Math.abs(LIGHTNESS[step] - base.l) < Math.abs(LIGHTNESS[seedStep] - base.l))
      seedStep = step;
  }

  const steps = {} as Palette;
  for (const step of SCALE_STEPS) {
    if (step === seedStep) {
      steps[step] = toHex(seed);
      continue;
    }
    const l = LIGHTNESS[step];
    const range = l > base.l ? 1 - base.l : base.l;
    const distance = range > 0 ? Math.abs(l - base.l) / range : 0;
    const taper = 1 - 0.75 * distance ** 2;
    steps[step] = toHex({ mode: 'oklch', l, c: chroma * taper, h: hue });
  }
  return { steps, seedStep };
}

export function stepIndex(step: ScaleStep): number {
  return SCALE_STEPS.indexOf(step);
}

/** The step `offset` positions away (positive = darker), clamped to the scale. */
export function offsetStep(step: ScaleStep, offset: number): ScaleStep {
  const index = Math.min(SCALE_STEPS.length - 1, Math.max(0, stepIndex(step) + offset));
  return SCALE_STEPS[index] ?? step;
}
