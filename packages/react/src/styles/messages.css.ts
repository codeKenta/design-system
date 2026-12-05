import { vars } from '@ds/theme/contract';
import { style } from '@vanilla-extract/css';
import { components } from './layers.css';

const text = {
  fontFamily: vars.typography.bodySm.family,
  fontSize: vars.typography.bodySm.size,
  fontWeight: vars.typography.bodySm.weight,
  lineHeight: vars.typography.bodySm.lineHeight,
  letterSpacing: vars.typography.bodySm.letterSpacing,
  margin: 0,
};

export const hint = style({
  '@layer': { [components]: { ...text, color: vars.color.textMuted } },
});

/** The icon keeps colour from being the only sign of an error (WCAG 1.4.1). */
export const error = style({
  '@layer': {
    [components]: {
      ...text,
      display: 'flex',
      alignItems: 'flex-start',
      gap: vars.space['2xs'],
      color: vars.color.dangerText,
    },
  },
});

/** Centres the icon on the first line of text. */
export const errorIcon = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      inlineSize: vars.typography.bodySm.size,
      blockSize: `calc(${vars.typography.bodySm.size} * ${vars.typography.bodySm.lineHeight})`,
    },
  },
});
