import { vars } from '@ds/theme/contract';
import { SPACE_SCALE } from '@ds/tokens';
import { createVar, style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

/** How far the value is along the track, as a percentage: the filled part. */
export const fill = createVar();

const THUMB = SPACE_SCALE['5'];
const TRACK = SPACE_SCALE['1.5'];

export const root = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'center',
      gap: vars.space.sm,
      inlineSize: '100%',
    },
  },
});

const track = {
  blockSize: TRACK,
  borderRadius: vars.radius.pill,
  // The filled part in `primary`, the rest in `borderStrong`: both reach 3:1 on surfaces.
  background: `linear-gradient(to right, ${vars.color.primary} 0 ${fill}, ${vars.color.borderStrong} ${fill} 100%)`,
};

const thumb = {
  boxSizing: 'border-box',
  inlineSize: THUMB,
  blockSize: THUMB,
  borderRadius: vars.radius.pill,
  border: `${vars.borderWidth.strong} solid ${vars.color.surface}`,
  backgroundColor: vars.color.primary,
  boxShadow: vars.elevation.raised,
  cursor: 'grab',
} as const;

export const range = style({
  '@layer': {
    [components]: {
      vars: { [fill]: '0%' },
      flex: '1 1 auto',
      minInlineSize: 0,
      blockSize: THUMB,
      margin: 0,
      appearance: 'none',
      background: 'transparent',
      cursor: 'pointer',
      selectors: {
        '&::-webkit-slider-runnable-track': track,
        '&::-moz-range-track': track,
        '&::-webkit-slider-thumb': {
          ...thumb,
          appearance: 'none',
          marginBlockStart: `calc((${TRACK} - ${THUMB}) / 2)`,
        },
        '&::-moz-range-thumb': thumb,
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: vars.focus.offset,
          borderRadius: vars.radius.control,
        },
        '&[aria-invalid="true"]::-webkit-slider-thumb': { backgroundColor: vars.color.dangerText },
        '&[aria-invalid="true"]::-moz-range-thumb': { backgroundColor: vars.color.dangerText },
        '&:disabled': { cursor: 'not-allowed' },
        '&:disabled::-webkit-slider-runnable-track': { background: vars.color.disabled },
        '&:disabled::-moz-range-track': { background: vars.color.disabled },
        '&:disabled::-webkit-slider-thumb': {
          backgroundColor: vars.color.onDisabled,
          boxShadow: 'none',
          cursor: 'not-allowed',
        },
        '&:disabled::-moz-range-thumb': {
          backgroundColor: vars.color.onDisabled,
          boxShadow: 'none',
          cursor: 'not-allowed',
        },
      },
    },
  },
});

export const value = style({
  '@layer': {
    [components]: {
      flex: '0 0 auto',
      minInlineSize: SPACE_SCALE['12'],
      textAlign: 'end',
      color: vars.color.text,
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.label.lineHeight,
      fontVariantNumeric: 'tabular-nums',
      // The value sits on the page, not on a disabled fill: `textMuted` keeps 4.5:1 there.
      selectors: { [`${range}:disabled + &`]: { color: vars.color.textMuted } },
    },
  },
});
