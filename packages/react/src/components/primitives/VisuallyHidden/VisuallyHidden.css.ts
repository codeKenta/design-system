import { style } from '@vanilla-extract/css';
import { utilities } from '../../../styles/layers.css';

/** Hides content visually while keeping it in the accessibility tree. */
export const visuallyHidden = style({
  '@layer': {
    [utilities]: {
      position: 'absolute',
      width: 1,
      height: 1,
      padding: 0,
      margin: -1,
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
      border: 0,
    },
  },
});
