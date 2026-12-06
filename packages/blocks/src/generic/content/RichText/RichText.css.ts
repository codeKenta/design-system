import { vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import { genericSuite } from '../../suite';

export const body = style({
  '@layer': {
    [components]: { display: 'flex', flexDirection: 'column', gap: vars.space.md },
  },
});

export const width = styleVariants({
  narrow: { '@layer': { [components]: { maxInlineSize: genericSuite.measure } } },
  wide: { '@layer': { [components]: { maxInlineSize: 'none' } } },
});

export const centered = style({ '@layer': { [components]: { marginInline: 'auto' } } });

export const paragraph = style({ '@layer': { [components]: { margin: 0 } } });

export const subheading = style({
  '@layer': { [components]: { marginBlockStart: vars.space.md } },
});

export const list = style({
  '@layer': {
    [components]: {
      margin: 0,
      paddingInlineStart: vars.space.lg,
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.xs,
    },
  },
});

export const quote = style({
  '@layer': {
    [components]: {
      margin: 0,
      paddingInlineStart: vars.space.lg,
      borderInlineStart: `${vars.borderWidth.strong} solid ${vars.color.primary}`,
      fontFamily: vars.typography.heading4.family,
      fontSize: vars.typography.heading4.size,
      lineHeight: vars.typography.heading4.lineHeight,
    },
  },
});

export const quoteText = style({ '@layer': { [components]: { margin: 0 } } });

export const cite = style({
  '@layer': {
    [components]: {
      display: 'block',
      marginBlockStart: vars.space.xs,
      color: vars.color.textMuted,
      fontFamily: vars.typography.bodySm.family,
      fontSize: vars.typography.bodySm.size,
      fontStyle: 'normal',
    },
  },
});
