import { componentVars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import type { IconSize } from './Icon.props';

export const icon = style({
  '@layer': { [components]: { display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' } },
});

const sizes: Record<IconSize, string> = {
  // eslint-disable-next-line ds/no-raw-css-values -- 1em: the icon matches the surrounding text size
  inherit: '1em',
  sm: componentVars.icon.sizeSm,
  md: componentVars.icon.sizeMd,
  lg: componentVars.icon.sizeLg,
};

export const size = styleVariants(sizes, (value) => ({
  '@layer': { [components]: { inlineSize: value, blockSize: value } },
}));
