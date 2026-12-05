import { vars } from '@ds/theme/contract';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const list = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: vars.space['2xs'],
      margin: 0,
      padding: 0,
      listStyle: 'none',
      fontFamily: vars.typography.bodySm.family,
      fontSize: vars.typography.bodySm.size,
      lineHeight: vars.typography.bodySm.lineHeight,
      letterSpacing: vars.typography.bodySm.letterSpacing,
      color: vars.color.textMuted,
    },
  },
});

export const item = style({
  '@layer': {
    [components]: { display: 'inline-flex', alignItems: 'center', gap: vars.space['2xs'] },
  },
});

export const current = style({
  '@layer': { [components]: { color: vars.color.text, fontWeight: vars.typography.label.weight } },
});

/** Points along the reading direction, so it flips in right-to-left pages. */
export const separator = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      inlineSize: vars.typography.bodySm.size,
      blockSize: vars.typography.bodySm.size,
      color: vars.color.textMuted,
      selectors: { '&:dir(rtl)': { transform: 'scaleX(-1)' } },
    },
  },
});
