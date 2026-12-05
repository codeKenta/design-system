import { vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const fieldset = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space['2xs'],
      minInlineSize: 0,
      margin: 0,
      padding: 0,
      border: 0,
    },
  },
});

/**
 * A floated legend is laid out as an ordinary flex item (not in the fieldset border), so the
 * fieldset's gap spaces it like FormField's label.
 */
export const legend = style({
  '@layer': {
    [components]: {
      float: 'inline-start',
      inlineSize: '100%',
      padding: 0,
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.label.lineHeight,
      letterSpacing: vars.typography.label.letterSpacing,
      color: vars.color.text,
    },
  },
});

export const required = style({
  '@layer': {
    [components]: {
      '::after': {
        content: '"*" / ""',
        marginInlineStart: vars.space['3xs'],
        color: vars.color.dangerText,
      },
    },
  },
});

export const options = styleVariants({
  vertical: {
    '@layer': { [components]: { display: 'flex', flexDirection: 'column', gap: vars.space.xs } },
  },
  horizontal: {
    '@layer': {
      [components]: {
        display: 'flex',
        flexWrap: 'wrap',
        columnGap: vars.space.lg,
        rowGap: vars.space.xs,
      },
    },
  },
});
