import { vars } from '@ds/theme/contract';
import { BREAKPOINTS } from '@ds/tokens';
import { style, styleVariants, type StyleRule } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import { genericSuite } from '../../suite';
import type { HeroSplitMediaShape } from './HeroSplit.props';

/** Two columns once the content area is wide enough; the Container is the query container. */
const twoColumns = `(width >= ${BREAKPOINTS.md})`;

export const grid = style({
  '@layer': {
    [components]: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      alignItems: 'center',
      gap: vars.space.xl,
      '@container': {
        [twoColumns]: {
          gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr)',
          gap: vars.space['2xl'],
        },
      },
    },
  },
});

export const mediaStart = style({
  '@layer': {
    [components]: {
      '@container': { [twoColumns]: { gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)' } },
    },
  },
});

export const content = style({
  '@layer': { [components]: { display: 'flex', flexDirection: 'column', gap: vars.space.lg } },
});

export const contentEnd = style({
  '@layer': { [components]: { '@container': { [twoColumns]: { order: 2 } } } },
});

export const text = style({
  '@layer': {
    [components]: {
      margin: 0,
      maxInlineSize: genericSuite.leadMeasure,
      color: vars.color.textMuted,
      fontSize: vars.typography.heading6.size,
      lineHeight: vars.typography.body.lineHeight,
    },
  },
});

export const media = style({
  '@layer': { [components]: { overflow: 'hidden', justifySelf: 'center', inlineSize: '100%' } },
});

/** `arch` rounds the side that faces the text: the inline start when the image is at the end. */
export const shape = styleVariants({
  rounded: { '@layer': { [components]: { borderRadius: vars.radius.container } } },
  arch: {
    '@layer': {
      [components]: {
        borderStartStartRadius: vars.radius.pill,
        borderEndStartRadius: vars.radius.pill,
        borderStartEndRadius: vars.radius.container,
        borderEndEndRadius: vars.radius.container,
      },
    },
  },
  circle: { '@layer': { [components]: { borderRadius: '50%' } } },
} satisfies Record<HeroSplitMediaShape, StyleRule>);

export const archStart = style({
  '@layer': {
    [components]: {
      borderStartStartRadius: vars.radius.container,
      borderEndStartRadius: vars.radius.container,
      borderStartEndRadius: vars.radius.pill,
      borderEndEndRadius: vars.radius.pill,
    },
  },
});
