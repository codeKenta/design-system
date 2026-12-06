import { vars } from '@ds/theme/contract';
import { style, styleVariants, type StyleRule } from '@vanilla-extract/css';
import type { Alignment } from '../../shared/section.props';
import { components } from '../../styles/layers.css';
import { genericSuite } from '../suite';

export const header = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.sm,
      maxInlineSize: genericSuite.measure,
    },
  },
});

export const align = styleVariants({
  start: { '@layer': { [components]: { textAlign: 'start', alignItems: 'flex-start' } } },
  center: {
    '@layer': {
      [components]: { textAlign: 'center', alignItems: 'center', marginInline: 'auto' },
    },
  },
} satisfies Record<Alignment, StyleRule>);

/** The eyebrow sits above the heading visually, but after it in the DOM, so the heading leads. */
export const eyebrow = style({
  '@layer': {
    [components]: {
      order: -1,
      margin: 0,
      color: vars.color.primaryText,
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.label.lineHeight,
      letterSpacing: vars.typography.label.letterSpacing,
      textTransform: 'uppercase',
    },
  },
});

export const intro = style({
  '@layer': {
    [components]: {
      margin: 0,
      color: vars.color.textMuted,
      fontSize: vars.typography.heading6.size,
      lineHeight: vars.typography.body.lineHeight,
    },
  },
});
