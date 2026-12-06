import { vars } from '@ds/theme/contract';
import { BREAKPOINTS, SPACE_SCALE, Z_INDEX } from '@ds/tokens';
import { createContainer, style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

/** The header responds to its own width, so it also works in sidebars, previews and embeds. */
const container = createContainer('ds-header');
const wide = `${container} (width >= ${BREAKPOINTS.md})`;
const narrow = `${container} (width < ${BREAKPOINTS.md})`;

const focusInset = {
  outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
  outlineOffset: `calc(${vars.focus.width} * -1)`,
};

export const header = style({
  '@layer': {
    [components]: {
      position: 'relative',
      containerName: container,
      containerType: 'inline-size',
      borderBlockEnd: `${vars.borderWidth.default} solid ${vars.color.border}`,
      backgroundColor: vars.color.surface,
      color: vars.color.text,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
    },
  },
});

export const sticky = style({
  '@layer': { [components]: { position: 'sticky', insetBlockStart: 0, zIndex: Z_INDEX.sticky } },
});

export const bar = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'center',
      gap: vars.space.md,
      minBlockSize: SPACE_SCALE['16'],
      paddingInline: vars.space.md,
    },
  },
});

export const brand = style({
  '@layer': {
    [components]: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: vars.space.xs,
      flexShrink: 0,
      borderRadius: vars.radius.control,
      color: 'inherit',
      textDecoration: 'none',
      fontFamily: vars.typography.heading5.family,
      fontSize: vars.typography.heading5.size,
      fontWeight: vars.typography.heading5.weight,
      lineHeight: vars.typography.heading5.lineHeight,
      letterSpacing: vars.typography.heading5.letterSpacing,
      selectors: {
        'a&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: vars.focus.offset,
        },
      },
      '@container': { [narrow]: { marginInlineEnd: 'auto' } },
    },
  },
});

/** Narrow: holds only the menu button; the list opens in a panel under the bar. */
export const nav = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'center',
      '@container': { [wide]: { flex: 1, alignSelf: 'stretch' } },
    },
  },
});

export const toggle = style({
  '@layer': { [components]: { '@container': { [wide]: { display: 'none' } } } },
});

/** Wide: links in a row. Narrow: hidden until the menu button opens them in a panel. */
export const list = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignSelf: 'stretch',
      gap: vars.space['2xs'],
      margin: 0,
      padding: 0,
      listStyle: 'none',
      '@container': {
        [narrow]: {
          display: 'none',
          selectors: {
            '&[data-open]': {
              position: 'absolute',
              insetBlockStart: '100%',
              insetInline: 0,
              zIndex: Z_INDEX.dropdown,
              display: 'flex',
              flexDirection: 'column',
              padding: vars.space['2xs'],
              borderBlockEnd: `${vars.borderWidth.default} solid ${vars.color.border}`,
              backgroundColor: vars.color.surface,
              boxShadow: vars.elevation.overlay,
            },
          },
        },
      },
    },
  },
});

/**
 * Current page: `primaryText` marker (3:1 or more on every surface), under the link in the bar
 * and at the start edge in the panel.
 */
export const link = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'center',
      blockSize: '100%',
      minBlockSize: SPACE_SCALE['10'],
      paddingInline: vars.space.sm,
      color: vars.color.text,
      textDecoration: 'none',
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.label.lineHeight,
      letterSpacing: vars.typography.label.letterSpacing,
      selectors: {
        '&:hover': { textDecoration: 'underline' },
        '&:focus-visible': focusInset,
        '&[aria-current="page"]': {
          boxShadow: `inset 0 calc(${vars.borderWidth.strong} * -1) 0 ${vars.color.primaryText}`,
        },
      },
      '@container': {
        [narrow]: {
          borderRadius: vars.radius.control,
          selectors: {
            '&[aria-current="page"]': {
              boxShadow: `inset ${vars.borderWidth.strong} 0 0 ${vars.color.primaryText}`,
            },
          },
        },
      },
    },
  },
});

export const actions = style({
  '@layer': {
    [components]: { display: 'flex', alignItems: 'center', gap: vars.space.xs, flexShrink: 0 },
  },
});
