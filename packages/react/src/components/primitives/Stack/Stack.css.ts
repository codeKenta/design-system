import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const stack = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      margin: 0,
      padding: 0,
      listStyle: 'none',
    },
  },
});
