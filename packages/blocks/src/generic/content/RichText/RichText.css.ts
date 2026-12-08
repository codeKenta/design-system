import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import { genericSuite } from '../../suite';

export const width = styleVariants({
  narrow: { '@layer': { [components]: { maxInlineSize: genericSuite.measure } } },
  wide: { '@layer': { [components]: { maxInlineSize: 'none' } } },
});

export const centered = style({ '@layer': { [components]: { marginInline: 'auto' } } });
