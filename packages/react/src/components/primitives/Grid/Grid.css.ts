import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const grid = style({
  '@layer': { [components]: { display: 'grid', margin: 0, padding: 0, listStyle: 'none' } },
});
