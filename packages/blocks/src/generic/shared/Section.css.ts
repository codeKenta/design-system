import { componentVars, vars } from '@ds/theme/contract';
import { style, styleVariants, type StyleRule } from '@vanilla-extract/css';
import type { SectionBackground, SectionSpace } from '../../shared/section.props';
import { components } from '../../styles/layers.css';
import { genericSuite } from '../suite';

const { wide, sectionSpace } = genericSuite;

export const section = style({
  '@layer': {
    [components]: {
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      // Zero in most brands; the wireframe theme draws a rule between stacked sections.
      borderBlockEnd: `${componentVars.section.borderWidth} solid ${vars.color.border}`,
    },
  },
});

export const background = styleVariants({
  default: {
    '@layer': { [components]: { backgroundColor: vars.color.background, color: vars.color.text } },
  },
  subtle: {
    '@layer': {
      [components]: { backgroundColor: vars.color.surfaceSunken, color: vars.color.text },
    },
  },
} satisfies Record<SectionBackground, StyleRule>);

const space = (property: 'paddingBlockStart' | 'paddingBlockEnd') =>
  styleVariants(sectionSpace, ({ narrow, wide: wideValue }) => ({
    '@layer': {
      [components]: { [property]: narrow, '@media': { [wide]: { [property]: wideValue } } },
    },
  })) satisfies Record<SectionSpace, string>;

export const spaceBefore = space('paddingBlockStart');
export const spaceAfter = space('paddingBlockEnd');
