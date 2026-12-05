import { vars } from '@ds/theme/contract';
import { style } from '@vanilla-extract/css';
import { components } from './layers.css';

/**
 * Visible keyboard focus (WCAG 2.4.7 / 2.4.11): a ring in the focus colour, which passes 3:1
 * against every surface. Only on :focus-visible, so mouse clicks do not show it.
 */
export const focusRing = style({
  '@layer': {
    [components]: {
      selectors: {
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: vars.focus.offset,
        },
      },
    },
  },
});
