import { vars } from '@ds/theme/contract';
import { BREAKPOINTS } from '@ds/tokens';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import { genericSuite } from '../../suite';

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
          gap: vars.space['3xl'],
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
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.lg,
      maxInlineSize: genericSuite.measure,
    },
  },
});

export const contentEnd = style({
  '@layer': { [components]: { '@container': { [twoColumns]: { order: 2 } } } },
});

export const media = style({
  '@layer': { [components]: { borderRadius: vars.radius.container, overflow: 'hidden' } },
});
