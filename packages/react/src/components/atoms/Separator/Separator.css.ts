import { vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const separator = style({
  '@layer': { [components]: { flexShrink: 0, margin: 0, border: 'none' } },
});

export const orientation = styleVariants({
  horizontal: {
    '@layer': { [components]: { inlineSize: '100%', blockSize: vars.borderWidth.default } },
  },
  vertical: {
    '@layer': { [components]: { inlineSize: vars.borderWidth.default, alignSelf: 'stretch' } },
  },
});

export const color = styleVariants({
  decorative: { '@layer': { [components]: { backgroundColor: vars.color.border } } },
  semantic: { '@layer': { [components]: { backgroundColor: vars.color.borderStrong } } },
});
