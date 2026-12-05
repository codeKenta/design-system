import { componentVars, vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const card = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space.md,
      minInlineSize: 0,
      margin: 0,
      padding: componentVars.card.padding,
      borderRadius: componentVars.card.radius,
      border: `${componentVars.card.borderWidth} solid ${vars.color.border}`,
      color: vars.color.text,
    },
  },
});

export const variant = styleVariants({
  raised: {
    '@layer': {
      [components]: {
        backgroundColor: vars.color.surfaceRaised,
        boxShadow: componentVars.card.shadow,
      },
    },
  },
  outlined: { '@layer': { [components]: { backgroundColor: vars.color.surface } } },
  sunken: { '@layer': { [components]: { backgroundColor: vars.color.surfaceSunken } } },
});

export const header = style({
  '@layer': { [components]: { display: 'flex', flexDirection: 'column', gap: vars.space['2xs'] } },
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

export const body = style({ '@layer': { [components]: { minInlineSize: 0 } } });

/** Footer actions sit at the bottom, so cards in a grid row line up. */
export const footer = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: vars.space.xs,
      marginBlockStart: 'auto',
    },
  },
});
