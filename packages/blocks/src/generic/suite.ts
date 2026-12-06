import { vars } from '@ds/theme/contract';
import { BREAKPOINTS } from '@ds/tokens';

/**
 * The Generic suite's design constants. Every Generic block reads them, so blocks line up when
 * stacked: the same section rhythm, header style, content width and media shapes. Another suite
 * changes these, not the blocks' structure. Values are tokens, or lengths that have no token.
 */
export const genericSuite = {
  /** Viewport width from which blocks use their wide spacing and layouts. */
  wide: `screen and (min-width: ${BREAKPOINTS.md})`,
  /** Section padding per step: narrow screens, then wide. */
  sectionSpace: {
    none: { narrow: '0', wide: '0' },
    sm: { narrow: vars.space.lg, wide: vars.space.xl },
    md: { narrow: vars.space.xl, wide: vars.space['2xl'] },
    lg: { narrow: vars.space['2xl'], wide: vars.space['3xl'] },
  },
  /** Width of a text column: about 65 characters per line. */
  measure: '65ch',
  /** Width of a short lead text, e.g. under a hero heading. */
  leadMeasure: '40ch',
  /** Minimum heights of a full-bleed hero. */
  heroHeight: { md: BREAKPOINTS.sm, lg: BREAKPOINTS.md, screen: '100svh' },
  /**
   * Opacity (percent) of the `surfaceInverse` scrim behind hero text on an image. 80 keeps
   * `textInverse` at 4.5:1 or more over any image in every shipped brand (tested).
   */
  scrimOpacity: 80,
  /**
   * `sizes` hints: how wide each block shows its images, so the browser picks the right file from
   * a `srcSet`. Viewport-relative, matching the layouts at the `md` breakpoint.
   */
  imageSizes: {
    heroSplit: `(min-width: ${BREAKPOINTS.md}) 40vw, 100vw`,
    heroFull: '100vw',
    /** A grid of cards: `columns` per row on wide screens, two from `sm`, one on phones. */
    cards: (columns: number) =>
      `(min-width: ${BREAKPOINTS.md}) ${String(Math.round(100 / columns))}vw, (min-width: ${BREAKPOINTS.sm}) 50vw, 100vw`,
    /** The image beside the text of a feature: about two fifths of the content width. */
    featureSplit: `(min-width: ${BREAKPOINTS.md}) 40vw, 100vw`,
    /** A gallery row of `columns` images; `narrowColumns` per row on phones. */
    grid: (columns: number, narrowColumns: number) =>
      `(min-width: ${BREAKPOINTS.sm}) ${String(Math.round(100 / columns))}vw, ${String(Math.round(100 / narrowColumns))}vw`,
  },
} as const;
