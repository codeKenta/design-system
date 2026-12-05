import { vars } from '@ds/theme/contract';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const label = style({
  '@layer': {
    [components]: {
      display: 'inline-block',
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.label.lineHeight,
      letterSpacing: vars.typography.label.letterSpacing,
      color: vars.color.text,
    },
  },
});

/** The marker is CSS content with empty alt text, so screen readers skip it (the control says "required"). */
export const required = style({
  '@layer': {
    [components]: {
      '::after': {
        content: '"*" / ""',
        marginInlineStart: vars.space['3xs'],
        color: vars.color.dangerText,
      },
    },
  },
});
