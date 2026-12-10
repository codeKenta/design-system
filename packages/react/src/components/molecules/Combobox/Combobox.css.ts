import { componentVars, vars } from '@ds/theme/contract';
import { SPACE_SCALE, Z_INDEX } from '@ds/tokens';
import { keyframes, style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

export const wrapper = style({
  '@layer': { [components]: { position: 'relative', display: 'block', inlineSize: '100%' } },
});

export const input = style({
  '@layer': {
    [components]: {
      paddingInlineEnd: `calc(${vars.space.sm} * 2 + ${componentVars.icon.sizeSm})`,
      textOverflow: 'ellipsis',
    },
  },
});

export const chevron = style({
  '@layer': {
    [components]: {
      position: 'absolute',
      insetInlineEnd: vars.space.sm,
      insetBlockStart: '50%',
      transform: 'translateY(-50%)',
      inlineSize: componentVars.icon.sizeSm,
      blockSize: componentVars.icon.sizeSm,
      pointerEvents: 'none',
      color: vars.color.text,
      selectors: { [`${input}:disabled + &`]: { color: vars.color.onDisabled } },
    },
  },
});

/** The list popup: the anchor's width, scrolling past about eight options. */
export const listbox = style({
  '@layer': {
    [components]: {
      zIndex: Z_INDEX.dropdown,
      boxSizing: 'border-box',
      inlineSize: 'var(--radix-popover-trigger-width)',
      maxBlockSize: `min(var(--radix-popover-content-available-height), calc(${SPACE_SCALE['20']} * 4))`,
      overflowY: 'auto',
      margin: 0,
      padding: vars.space['2xs'],
      borderRadius: vars.radius.container,
      border: `${vars.borderWidth.default} solid ${vars.color.border}`,
      backgroundColor: vars.color.surfaceRaised,
      color: vars.color.text,
      boxShadow: vars.elevation.overlay,
      outline: 'none',
      animationName: fadeIn,
      animationDuration: vars.motion.fast,
      animationTimingFunction: vars.motion.easeStandard,
    },
  },
});

/** Active (arrow keys or pointer): `neutralSubtle` and an outline that shows in forced colours. */
export const option = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'center',
      gap: vars.space.xs,
      minBlockSize: SPACE_SCALE['8'],
      paddingInline: vars.space.sm,
      paddingBlock: vars.space['2xs'],
      borderRadius: vars.radius.control,
      color: vars.color.text,
      cursor: 'pointer',
      userSelect: 'none',
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      outline: `${vars.focus.width} solid transparent`,
      outlineOffset: `calc(${vars.focus.width} * -1)`,
      selectors: {
        '&[data-active]': {
          backgroundColor: vars.color.neutralSubtle,
          outlineColor: vars.color.focusRing,
        },
        '&[aria-disabled="true"]': { color: vars.color.onDisabled, cursor: 'not-allowed' },
      },
    },
  },
});

export const optionText = style({
  '@layer': {
    [components]: { display: 'flex', flexDirection: 'column', flex: '1 1 auto', minInlineSize: 0 },
  },
});

export const description = style({
  '@layer': {
    [components]: {
      color: vars.color.textMuted,
      fontFamily: vars.typography.bodySm.family,
      fontSize: vars.typography.bodySm.size,
      lineHeight: vars.typography.bodySm.lineHeight,
    },
  },
});

export const check = style({
  '@layer': {
    [components]: {
      flex: '0 0 auto',
      inlineSize: componentVars.icon.sizeSm,
      blockSize: componentVars.icon.sizeSm,
      color: vars.color.primaryText,
    },
  },
});

export const empty = style({
  '@layer': {
    [components]: {
      paddingInline: vars.space.sm,
      paddingBlock: vars.space.xs,
      color: vars.color.textMuted,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      cursor: 'default',
    },
  },
});
