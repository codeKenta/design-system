import { vars } from '@ds/theme/contract';
import { BREAKPOINTS } from '@ds/tokens';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const wideGrid = `(width >= ${BREAKPOINTS.sm})`;

export const grid = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.sm,
      '@container': { [wideGrid]: { gap: vars.space.md } },
    },
  },
});

export const heading = style({ '@layer': { [components]: { marginBlockEnd: vars.space.lg } } });

export const row = style({
  '@layer': {
    [components]: {
      display: 'grid',
      gap: vars.space.sm,
      margin: 0,
      padding: 0,
      listStyle: 'none',
      '@container': {
        [wideGrid]: {
          gridAutoFlow: 'column',
          gridAutoColumns: 'minmax(0, 1fr)',
          gap: vars.space.md,
        },
      },
    },
  },
});

/** Narrow screens: portrait and square images pair up; landscape and wide ones stack. */
export const narrowColumns = styleVariants({
  two: { '@layer': { [components]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } } },
  one: { '@layer': { [components]: { gridTemplateColumns: 'minmax(0, 1fr)' } } },
});

export const figure = style({
  '@layer': {
    [components]: { margin: 0, display: 'flex', flexDirection: 'column', gap: vars.space.xs },
  },
});

export const media = style({
  '@layer': { [components]: { borderRadius: vars.radius.container, overflow: 'hidden' } },
});

export const caption = style({
  '@layer': {
    [components]: {
      color: vars.color.textMuted,
      fontFamily: vars.typography.caption.family,
      fontSize: vars.typography.caption.size,
      lineHeight: vars.typography.caption.lineHeight,
    },
  },
});
