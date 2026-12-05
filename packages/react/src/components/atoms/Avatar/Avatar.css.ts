import { componentVars, vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import type { AvatarSize } from './Avatar.props';

export const avatar = style({
  '@layer': {
    [components]: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      overflow: 'hidden',
      verticalAlign: 'middle',
      borderRadius: componentVars.avatar.radius,
      border: `${vars.borderWidth.default} solid transparent`,
      backgroundColor: vars.color.neutralSubtle,
      color: vars.color.neutralText,
      userSelect: 'none',
    },
  },
});

const sizes: Record<AvatarSize, string> = {
  sm: componentVars.avatar.sizeSm,
  md: componentVars.avatar.sizeMd,
  lg: componentVars.avatar.sizeLg,
};
export const size = styleVariants(sizes, (value) => ({
  '@layer': { [components]: { inlineSize: value, blockSize: value } },
}));

export const image = style({
  '@layer': { [components]: { inlineSize: '100%', blockSize: '100%', objectFit: 'cover' } },
});

export const fallback = style({
  '@layer': {
    [components]: {
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: 1,
      textTransform: 'uppercase',
    },
  },
});
