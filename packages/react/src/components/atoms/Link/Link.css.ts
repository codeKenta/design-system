import { vars } from '@ds/theme/contract';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const link = style({
  '@layer': {
    [components]: {
      // Always underlined: links must not be identified by colour alone (WCAG 1.4.1).
      textDecorationLine: 'underline',
      textDecorationThickness: vars.borderWidth.default,
      textUnderlineOffset: 'auto',
      borderRadius: vars.radius.control,
      cursor: 'pointer',
      selectors: {
        '&:hover': { textDecorationThickness: vars.borderWidth.strong },
      },
    },
  },
});

export const newTabIcon = style({
  '@layer': { [components]: { marginInlineStart: vars.space['3xs'] } },
});
