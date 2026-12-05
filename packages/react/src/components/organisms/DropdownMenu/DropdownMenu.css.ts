import { vars } from '@ds/theme/contract';
import { SPACE_SCALE, Z_INDEX } from '@ds/tokens';
import { keyframes, style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

export const content = style({
  '@layer': {
    [components]: {
      zIndex: Z_INDEX.dropdown,
      minInlineSize: `max(var(--radix-dropdown-menu-trigger-width), calc(${SPACE_SCALE['16']} * 3))`,
      maxBlockSize: 'var(--radix-dropdown-menu-content-available-height)',
      overflowY: 'auto',
      padding: vars.space['2xs'],
      borderRadius: vars.radius.container,
      border: `${vars.borderWidth.default} solid ${vars.color.border}`,
      backgroundColor: vars.color.surfaceRaised,
      color: vars.color.text,
      boxShadow: vars.elevation.overlay,
      animationName: fadeIn,
      animationDuration: vars.motion.fast,
      animationTimingFunction: vars.motion.easeStandard,
    },
  },
});

/**
 * Highlighted (pointer or arrow keys): `text` on `neutralSubtle`, and the focus ring when the
 * keyboard moved there. Danger items use `dangerText`, on `dangerSubtle` when highlighted.
 */
export const item = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'center',
      minBlockSize: SPACE_SCALE['8'],
      paddingInline: vars.space.sm,
      paddingBlock: vars.space['2xs'],
      borderRadius: vars.radius.control,
      color: vars.color.text,
      textDecoration: 'none',
      cursor: 'pointer',
      userSelect: 'none',
      outline: 'none',
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      selectors: {
        '&[data-highlighted]': { backgroundColor: vars.color.neutralSubtle },
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: `calc(${vars.focus.width} * -1)`,
        },
        '&[data-disabled]': { color: vars.color.onDisabled, cursor: 'not-allowed' },
      },
    },
  },
});

export const danger = style({
  '@layer': {
    [components]: {
      color: vars.color.dangerText,
      selectors: { '&[data-highlighted]': { backgroundColor: vars.color.dangerSubtle } },
    },
  },
});

export const separator = style({
  '@layer': {
    [components]: {
      blockSize: vars.borderWidth.default,
      marginBlock: vars.space['2xs'],
      marginInline: `calc(${vars.space['2xs']} * -1)`,
      backgroundColor: vars.color.border,
    },
  },
});
