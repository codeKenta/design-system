import { componentVars, vars } from '@ds/theme/contract';
import { SPACE_SCALE } from '@ds/tokens';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const root = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'stretch',
      gap: vars.space.xs,
      inlineSize: '100%',
    },
  },
});

/** The native colour input, drawn as a square swatch the height of the text field. */
export const swatch = style({
  '@layer': {
    [components]: {
      flex: '0 0 auto',
      boxSizing: 'border-box',
      inlineSize: SPACE_SCALE['10'],
      blockSize: 'auto',
      minBlockSize: SPACE_SCALE['10'],
      margin: 0,
      padding: vars.space['3xs'],
      borderRadius: componentVars.input.radius,
      border: `${componentVars.input.borderWidth} solid ${vars.color.borderStrong}`,
      backgroundColor: vars.color.surface,
      cursor: 'pointer',
      appearance: 'none',
      selectors: {
        '&::-webkit-color-swatch-wrapper': { padding: 0 },
        '&::-webkit-color-swatch': {
          border: 'none',
          borderRadius: `calc(${componentVars.input.radius} - ${vars.space['3xs']})`,
        },
        '&::-moz-color-swatch': {
          border: 'none',
          borderRadius: `calc(${componentVars.input.radius} - ${vars.space['3xs']})`,
        },
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: 0,
          borderColor: vars.color.focusRing,
        },
        '&:disabled': { cursor: 'not-allowed', borderColor: vars.color.border, opacity: 0.6 },
      },
    },
  },
});

export const text = style({
  '@layer': {
    [components]: {
      flex: '1 1 auto',
      minInlineSize: 0,
      fontFamily: vars.typography.code.family,
      fontSize: vars.typography.body.size,
    },
  },
});
