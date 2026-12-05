import { BREAKPOINTS } from '@ds/tokens';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const container = style({
  '@layer': {
    [components]: {
      inlineSize: '100%',
      marginInline: 'auto',
      containerType: 'inline-size',
    },
  },
});

export const size = styleVariants({
  sm: { '@layer': { [components]: { maxInlineSize: BREAKPOINTS.sm } } },
  md: { '@layer': { [components]: { maxInlineSize: BREAKPOINTS.md } } },
  lg: { '@layer': { [components]: { maxInlineSize: BREAKPOINTS.lg } } },
  xl: { '@layer': { [components]: { maxInlineSize: BREAKPOINTS.xl } } },
  full: { '@layer': { [components]: { maxInlineSize: 'none' } } },
});
