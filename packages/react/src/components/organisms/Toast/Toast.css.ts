import { vars } from '@ds/theme/contract';
import { SPACE_SCALE, Z_INDEX } from '@ds/tokens';
import { keyframes, style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import { TOAST_TONES } from './Toast.props';

const slideIn = keyframes({
  from: { opacity: 0, transform: `translateY(${SPACE_SCALE['4']})` },
  to: { opacity: 1, transform: 'translateY(0)' },
});
const fadeOut = keyframes({ from: { opacity: 1 }, to: { opacity: 0 } });
const swipeOut = keyframes({
  from: { transform: 'translateX(var(--radix-toast-swipe-end-x))' },
  to: { transform: 'translateX(100%)', opacity: 0 },
});

const focusVisible = {
  outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
  outlineOffset: vars.focus.offset,
};

/** Bottom end corner; full width less a margin on narrow screens. Newest toast at the bottom. */
export const viewport = style({
  '@layer': {
    [components]: {
      position: 'fixed',
      insetBlockEnd: 0,
      insetInlineEnd: 0,
      zIndex: Z_INDEX.toast,
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.sm,
      inlineSize: '100%',
      maxInlineSize: `calc(${SPACE_SCALE['24']} * 4)`,
      margin: 0,
      padding: vars.space.md,
      listStyle: 'none',
      outline: 'none',
      // F8 focuses the region. Its ring is drawn inside (it touches the screen edge), and only
      // while it holds toasts: after the last one closes, Radix keeps focus here.
      selectors: {
        '&:focus-visible:has(li)': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: `calc(${vars.focus.width} * -1)`,
        },
      },
    },
  },
});

export const toast = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: vars.space.sm,
      padding: vars.space.md,
      borderRadius: vars.radius.container,
      border: `${vars.borderWidth.default} solid ${vars.color.border}`,
      backgroundColor: vars.color.surfaceRaised,
      color: vars.color.text,
      boxShadow: vars.elevation.overlay,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      animationName: slideIn,
      animationDuration: vars.motion.base,
      animationTimingFunction: vars.motion.easeEmphasized,
      selectors: {
        '&:focus-visible': focusVisible,
        '&[data-state="closed"]': { animationName: fadeOut, animationDuration: vars.motion.fast },
        '&[data-swipe="move"]': { transform: 'translateX(var(--radix-toast-swipe-move-x))' },
        '&[data-swipe="cancel"]': {
          transform: 'translateX(0)',
          transitionProperty: 'transform',
          transitionDuration: vars.motion.fast,
        },
        '&[data-swipe="end"]': { animationName: swipeOut, animationDuration: vars.motion.fast },
      },
    },
  },
});

/** Icon in the tone's text colour: contrast-checked on `surfaceRaised`. */
export const iconTone = styleVariants(
  Object.fromEntries(TOAST_TONES.map((t) => [t, t])) as Record<
    (typeof TOAST_TONES)[number],
    (typeof TOAST_TONES)[number]
  >,
  (t) => ({ '@layer': { [components]: { color: vars.color[`${t}Text`] } } }),
);

/** Centres the icon on the first line of text. */
export const icon = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      inlineSize: vars.typography.body.size,
      blockSize: `calc(${vars.typography.body.size} * ${vars.typography.body.lineHeight})`,
    },
  },
});

export const content = style({
  '@layer': {
    [components]: {
      flex: 1,
      minInlineSize: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: vars.space['3xs'],
    },
  },
});

export const title = style({
  '@layer': { [components]: { fontWeight: vars.typography.label.weight } },
});

export const description = style({
  '@layer': {
    [components]: {
      color: vars.color.textMuted,
      fontFamily: vars.typography.bodySm.family,
      fontSize: vars.typography.bodySm.size,
      fontWeight: vars.typography.bodySm.weight,
      lineHeight: vars.typography.bodySm.lineHeight,
      letterSpacing: vars.typography.bodySm.letterSpacing,
    },
  },
});

export const action = style({ '@layer': { [components]: { marginBlockStart: vars.space.xs } } });

/** Pulls the close button into the padding so it lines up with the first line. */
export const close = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      marginBlock: `calc(${vars.space.xs} * -1)`,
      marginInlineEnd: `calc(${vars.space.xs} * -1)`,
    },
  },
});
