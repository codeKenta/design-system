import { vars } from '@ds/theme/contract';
import { SPACE_SCALE } from '@ds/tokens';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const root = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.md,
      selectors: { '&[data-orientation="vertical"]': { flexDirection: 'row' } },
    },
  },
});

/** The line under (or beside) the tabs; the selected tab draws its indicator over it. */
export const list = style({
  '@layer': {
    [components]: {
      display: 'flex',
      gap: vars.space['2xs'],
      overflowX: 'auto',
      boxShadow: `inset 0 calc(${vars.borderWidth.default} * -1) 0 ${vars.color.border}`,
      selectors: {
        '&[data-orientation="vertical"]': {
          flexDirection: 'column',
          flexShrink: 0,
          overflowX: 'visible',
          boxShadow: `inset calc(${vars.borderWidth.default} * -1) 0 0 ${vars.color.border}`,
        },
      },
    },
  },
});

/** Selected: full text colour and a `primaryText` indicator (3:1 or more on every surface). */
export const tab = style({
  '@layer': {
    [components]: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      minBlockSize: SPACE_SCALE['10'],
      margin: 0,
      paddingInline: vars.space.sm,
      paddingBlock: vars.space.xs,
      border: 0,
      borderRadius: 0,
      background: 'none',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      color: vars.color.textMuted,
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.label.lineHeight,
      letterSpacing: vars.typography.label.letterSpacing,
      transitionProperty: 'color, box-shadow',
      transitionDuration: vars.motion.fast,
      selectors: {
        '&:hover:not(:disabled)': { color: vars.color.text },
        '&[data-state="active"]': {
          color: vars.color.text,
          boxShadow: `inset 0 calc(${vars.borderWidth.strong} * -1) 0 ${vars.color.primaryText}`,
        },
        '&[data-orientation="vertical"]': { justifyContent: 'flex-start' },
        '&[data-orientation="vertical"][data-state="active"]': {
          boxShadow: `inset calc(${vars.borderWidth.strong} * -1) 0 0 ${vars.color.primaryText}`,
        },
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: `calc(${vars.focus.width} * -1)`,
        },
        '&:disabled': { color: vars.color.onDisabled, cursor: 'not-allowed' },
      },
    },
  },
});

export const panel = style({
  '@layer': {
    [components]: {
      flex: 1,
      minInlineSize: 0,
      selectors: {
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: vars.focus.offset,
          borderRadius: vars.radius.control,
        },
      },
    },
  },
});
