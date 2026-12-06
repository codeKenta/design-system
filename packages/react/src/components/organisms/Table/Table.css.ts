import { vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const focusVisible = {
  outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
  outlineOffset: vars.focus.offset,
};

export const root = style({ '@layer': { [components]: { minInlineSize: 0 } } });

export const caption = style({
  '@layer': {
    [components]: {
      color: vars.color.text,
      textAlign: 'start',
      paddingBlockEnd: vars.space.xs,
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.label.lineHeight,
      letterSpacing: vars.typography.label.letterSpacing,
    },
  },
});

/** Scrolls sideways when the table is wider than its container; focusable for keyboard scrolling. */
export const scroll = style({
  '@layer': {
    [components]: {
      overflowX: 'auto',
      borderRadius: vars.radius.control,
      selectors: { '&:focus-visible': focusVisible },
    },
  },
});

export const table = style({
  '@layer': {
    [components]: {
      inlineSize: '100%',
      borderCollapse: 'collapse',
      color: vars.color.text,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.bodySm.size,
      lineHeight: vars.typography.bodySm.lineHeight,
      letterSpacing: vars.typography.bodySm.letterSpacing,
      fontVariantNumeric: 'tabular-nums',
    },
  },
});

export const headerCell = style({
  '@layer': {
    [components]: {
      backgroundColor: vars.color.surfaceSunken,
      fontWeight: vars.typography.label.weight,
      whiteSpace: 'nowrap',
      borderBlockEnd: `${vars.borderWidth.default} solid ${vars.color.borderStrong}`,
    },
  },
});

export const cell = style({
  '@layer': {
    [components]: {
      textAlign: 'start',
      verticalAlign: 'top',
      selectors: {
        'tbody tr:not(:last-child) > &': {
          borderBlockEnd: `${vars.borderWidth.default} solid ${vars.color.border}`,
        },
      },
    },
  },
});

export const rowHeaderCell = style({
  '@layer': { [components]: { fontWeight: vars.typography.label.weight } },
});

export const density = styleVariants({
  comfortable: {
    '@layer': { [components]: { paddingBlock: vars.space.sm, paddingInline: vars.space.md } },
  },
  compact: {
    '@layer': { [components]: { paddingBlock: vars.space['2xs'], paddingInline: vars.space.sm } },
  },
});

export const alignEnd = style({ '@layer': { [components]: { textAlign: 'end' } } });

/** `text` on `surfaceSunken` is a checked pair. */
export const striped = style({
  '@layer': {
    [components]: {
      selectors: { '&:nth-child(even)': { backgroundColor: vars.color.surfaceSunken } },
    },
  },
});

/** Fills the header cell, so the whole heading is the click target. */
export const sortButton = style({
  '@layer': {
    [components]: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: vars.space['2xs'],
      margin: `calc(${vars.space['2xs']} * -1)`,
      padding: vars.space['2xs'],
      border: 0,
      borderRadius: vars.radius.control,
      background: 'none',
      color: 'inherit',
      font: 'inherit',
      cursor: 'pointer',
      selectors: {
        '&:hover': { textDecoration: 'underline' },
        '&:focus-visible': focusVisible,
      },
    },
  },
});

export const sortIcon = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      inlineSize: vars.typography.bodySm.size,
      blockSize: vars.typography.bodySm.size,
    },
  },
});

export const sortIconIdle = style({ '@layer': { [components]: { color: vars.color.textMuted } } });

export const empty = style({
  '@layer': { [components]: { color: vars.color.textMuted, textAlign: 'center' } },
});
