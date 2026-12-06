import { vars } from '@ds/theme/contract';
import { style, styleVariants, type StyleRule } from '@vanilla-extract/css';
import type { Alignment } from '../../../shared/section.props';
import { components } from '../../../styles/layers.css';
import { genericSuite } from '../../suite';
import type { HeroFullHeight } from './HeroFull.props';

const { heroHeight, scrimOpacity, measure, wide } = genericSuite;

export const hero = style({
  '@layer': {
    [components]: {
      position: 'relative',
      isolation: 'isolate',
      display: 'flex',
      alignItems: 'center',
      overflow: 'hidden',
      paddingBlock: vars.space['2xl'],
      backgroundColor: vars.color.surfaceSunken,
      color: vars.color.text,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      '@media': { [wide]: { paddingBlock: vars.space['3xl'] } },
    },
  },
});

export const height = styleVariants(heroHeight, (minBlockSize) => ({
  '@layer': { [components]: { minBlockSize } },
})) satisfies Record<HeroFullHeight, string>;

export const image = style({
  '@layer': {
    [components]: {
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      inlineSize: '100%',
      blockSize: '100%',
      objectFit: 'cover',
    },
  },
});

export const inner = style({ '@layer': { [components]: { inlineSize: '100%' } } });

export const content = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.lg,
      maxInlineSize: measure,
    },
  },
});

export const align = styleVariants({
  start: { '@layer': { [components]: { alignItems: 'flex-start', textAlign: 'start' } } },
  center: {
    '@layer': {
      [components]: { alignItems: 'center', textAlign: 'center', marginInline: 'auto' },
    },
  },
} satisfies Record<Alignment, StyleRule>);

/** Panel: a raised surface over the image; every colour on it is a checked pair. */
export const panel = style({
  '@layer': {
    [components]: {
      padding: vars.space.xl,
      borderRadius: vars.radius.container,
      backgroundColor: vars.color.surfaceRaised,
      boxShadow: vars.elevation.overlay,
      color: vars.color.text,
      '@media': { [wide]: { padding: vars.space['2xl'] } },
    },
  },
});

/**
 * Scrim: the image is covered by `surfaceInverse` at `scrimOpacity`, and text uses `textInverse`.
 * The focus ring and the eyebrow switch to `textInverse` too, because `focusRing` and
 * `primaryText` are not checked against the inverse surface. The scrim is `::after`, so it paints
 * above the image (both sit at z-index -1; the later one wins).
 */
export const scrim = style({
  '@layer': {
    [components]: {
      color: vars.color.textInverse,
      vars: {
        [vars.color.focusRing]: vars.color.textInverse,
        [vars.color.primaryText]: vars.color.textInverse,
      },
      '::after': {
        content: '""',
        position: 'absolute',
        inset: 0,
        zIndex: -1,
        backgroundColor: `color-mix(in srgb, ${vars.color.surfaceInverse} ${String(scrimOpacity)}%, transparent)`,
      },
    },
  },
});

export const text = style({
  '@layer': {
    [components]: {
      margin: 0,
      fontSize: vars.typography.heading6.size,
      lineHeight: vars.typography.body.lineHeight,
    },
  },
});
