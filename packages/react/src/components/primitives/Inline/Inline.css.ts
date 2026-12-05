import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const inline = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'row',
      margin: 0,
      padding: 0,
      listStyle: 'none',
    },
  },
});

export const wrap = styleVariants({
  true: { '@layer': { [components]: { flexWrap: 'wrap' } } },
  false: { '@layer': { [components]: { flexWrap: 'nowrap' } } },
});
