import { vars } from '@ds/theme/contract';
import { SPACE_SCALE, Z_INDEX } from '@ds/tokens';
import { keyframes, style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });
const fadeOut = keyframes({ from: { opacity: 1 }, to: { opacity: 0 } });
const popIn = keyframes({
  from: { opacity: 0, transform: 'scale(0.96)' },
  to: { opacity: 1, transform: 'scale(1)' },
});

/** Scrim over the page; it also centres the dialog and scrolls it on very short screens. */
export const overlay = style({
  '@layer': {
    [components]: {
      position: 'fixed',
      inset: 0,
      zIndex: Z_INDEX.modal,
      display: 'grid',
      placeItems: 'center',
      padding: vars.space.md,
      overflowY: 'auto',
      backgroundColor: vars.color.overlay,
      animationName: fadeIn,
      animationDuration: vars.motion.base,
      animationTimingFunction: vars.motion.easeStandard,
      selectors: { '&[data-state="closed"]': { animationName: fadeOut } },
    },
  },
});

export const content = style({
  '@layer': {
    [components]: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.md,
      inlineSize: '100%',
      maxBlockSize: `calc(100dvh - ${vars.space.md} * 2)`,
      padding: vars.space.lg,
      borderRadius: vars.radius.container,
      backgroundColor: vars.color.surfaceRaised,
      color: vars.color.text,
      boxShadow: vars.elevation.modal,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      animationName: popIn,
      animationDuration: vars.motion.base,
      animationTimingFunction: vars.motion.easeEmphasized,
      selectors: {
        '&[data-state="closed"]': { animationName: fadeOut },
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: vars.focus.offset,
        },
      },
    },
  },
});

export const size = styleVariants({
  sm: { '@layer': { [components]: { maxInlineSize: `calc(${SPACE_SCALE['24']} * 4)` } } },
  md: { '@layer': { [components]: { maxInlineSize: `calc(${SPACE_SCALE['16']} * 8)` } } },
  lg: { '@layer': { [components]: { maxInlineSize: `calc(${SPACE_SCALE['24']} * 8)` } } },
});

/** Leaves room for the close button, which sits in the corner. */
export const header = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space['2xs'],
      paddingInlineEnd: SPACE_SCALE['8'],
    },
  },
});

export const description = style({
  '@layer': {
    [components]: {
      margin: 0,
      color: vars.color.textMuted,
      fontFamily: vars.typography.bodySm.family,
      fontSize: vars.typography.bodySm.size,
      fontWeight: vars.typography.bodySm.weight,
      lineHeight: vars.typography.bodySm.lineHeight,
      letterSpacing: vars.typography.bodySm.letterSpacing,
    },
  },
});

/** Scrolls when the content is taller than the screen; header and footer stay in view. */
export const body = style({
  '@layer': { [components]: { flex: 1, minBlockSize: 0, overflowY: 'auto' } },
});

export const footer = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: vars.space.sm,
    },
  },
});

export const close = style({
  '@layer': {
    [components]: {
      position: 'absolute',
      insetBlockStart: vars.space.sm,
      insetInlineEnd: vars.space.sm,
    },
  },
});
