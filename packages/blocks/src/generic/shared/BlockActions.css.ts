import { vars } from '@ds/theme/contract';
import { style, styleVariants, type StyleRule } from '@vanilla-extract/css';
import type { Alignment } from '../../shared/section.props';
import { components } from '../../styles/layers.css';

export const actions = style({
  '@layer': {
    [components]: { display: 'flex', flexWrap: 'wrap', gap: vars.space.sm, margin: 0, padding: 0 },
  },
});

export const align = styleVariants({
  start: { '@layer': { [components]: { justifyContent: 'flex-start' } } },
  center: { '@layer': { [components]: { justifyContent: 'center' } } },
} satisfies Record<Alignment, StyleRule>);
