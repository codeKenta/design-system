import { vars } from '@ds/theme/contract';
import { BREAKPOINTS } from '@ds/tokens';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const twoColumns = `(width >= ${BREAKPOINTS.sm})`;
const allColumns = `(width >= ${BREAKPOINTS.md})`;

export const header = style({ '@layer': { [components]: { marginBlockEnd: vars.space.xl } } });

export const grid = style({
  '@layer': {
    [components]: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: vars.space.xl,
      margin: 0,
      padding: 0,
      listStyle: 'none',
      '@container': {
        [twoColumns]: {
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          columnGap: vars.space.lg,
        },
      },
    },
  },
});

export const columns = styleVariants({ 2: 2, 3: 3, 4: 4 }, (count) => ({
  '@layer': {
    [components]: {
      '@container': {
        [allColumns]: { gridTemplateColumns: `repeat(${String(count)}, minmax(0, 1fr))` },
      },
    },
  },
}));

/** The title leads in the DOM; the image is moved above it visually. */
export const card = style({
  '@layer': {
    [components]: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.xs,
    },
  },
});

export const media = style({
  '@layer': {
    [components]: {
      order: -1,
      marginBlockEnd: vars.space.sm,
      borderRadius: vars.radius.container,
      overflow: 'hidden',
    },
  },
});

export const image = style({
  '@layer': {
    [components]: {
      transitionProperty: 'transform',
      transitionDuration: vars.motion.slow,
      transitionTimingFunction: vars.motion.easeStandard,
    },
  },
});

/** Marks a card whose title links; hover and focus underline the title and zoom the image. */
export const linkedCard = style({});

/** The title link covers the whole card, so the card is one target with one link name. */
export const link = style({
  '@layer': {
    [components]: {
      color: 'inherit',
      textDecoration: 'none',
      outline: 'none',
      '::after': {
        content: '""',
        position: 'absolute',
        inset: 0,
        borderRadius: vars.radius.container,
      },
      selectors: {
        [`${linkedCard}:hover &, ${linkedCard}:focus-within &`]: { textDecoration: 'underline' },
        '&:focus-visible::after': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: vars.focus.offset,
        },
      },
    },
  },
});

export const zoom = style({
  '@layer': {
    [components]: {
      selectors: {
        [`${linkedCard}:hover &, ${linkedCard}:focus-within &`]: { transform: 'scale(1.03)' },
      },
    },
  },
});

export const text = style({
  '@layer': { [components]: { margin: 0, color: vars.color.textMuted } },
});

export const actions = style({ '@layer': { [components]: { marginBlockStart: vars.space.xl } } });
