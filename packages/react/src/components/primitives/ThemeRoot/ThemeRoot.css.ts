import { style } from '@vanilla-extract/css';
import { reset } from '../../../styles/layers.css';

/** Background, text colour and body typography come from base.css (`:where([data-ds-brand])`). */
export const themeRoot = style({
  '@layer': {
    [reset]: {
      // A nested theme region needs its own stacking context so its portals sit above it.
      isolation: 'isolate',
    },
  },
});
