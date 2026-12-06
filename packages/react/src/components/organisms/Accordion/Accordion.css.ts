import { vars } from '@ds/theme/contract';
import { SPACE_SCALE } from '@ds/tokens';
import { keyframes, style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const open = keyframes({
  from: { blockSize: 0 },
  to: { blockSize: 'var(--radix-accordion-content-height)' },
});
const close = keyframes({
  from: { blockSize: 'var(--radix-accordion-content-height)' },
  to: { blockSize: 0 },
});

export const root = style({
  '@layer': {
    [components]: {
      borderBlockStart: `${vars.borderWidth.default} solid ${vars.color.border}`,
      color: vars.color.text,
    },
  },
});

export const item = style({
  '@layer': {
    [components]: { borderBlockEnd: `${vars.borderWidth.default} solid ${vars.color.border}` },
  },
});

export const heading = style({ '@layer': { [components]: { margin: 0 } } });

export const trigger = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: vars.space.sm,
      inlineSize: '100%',
      minBlockSize: SPACE_SCALE['12'],
      margin: 0,
      paddingBlock: vars.space.sm,
      paddingInline: vars.space['2xs'],
      border: 0,
      background: 'none',
      color: 'inherit',
      cursor: 'pointer',
      textAlign: 'start',
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      selectors: {
        '&:hover:not(:disabled)': { textDecoration: 'underline' },
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: `calc(${vars.focus.width} * -1)`,
          borderRadius: vars.radius.control,
        },
        '&:disabled': { color: vars.color.onDisabled, cursor: 'not-allowed' },
      },
    },
  },
});

/** Points down when closed and up when open. */
export const chevron = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      inlineSize: vars.typography.body.size,
      blockSize: vars.typography.body.size,
      color: vars.color.textMuted,
      transitionProperty: 'transform',
      transitionDuration: vars.motion.base,
      transitionTimingFunction: vars.motion.easeStandard,
      selectors: { [`${trigger}[data-state="open"] &`]: { transform: 'rotate(180deg)' } },
    },
  },
});

export const content = style({
  '@layer': {
    [components]: {
      overflow: 'hidden',
      selectors: {
        '&[data-state="open"]': {
          animationName: open,
          animationDuration: vars.motion.base,
          animationTimingFunction: vars.motion.easeStandard,
        },
        '&[data-state="closed"]': {
          animationName: close,
          animationDuration: vars.motion.base,
          animationTimingFunction: vars.motion.easeStandard,
        },
      },
    },
  },
});

export const panel = style({
  '@layer': {
    [components]: {
      paddingInline: vars.space['2xs'],
      paddingBlockEnd: vars.space.md,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
    },
  },
});
