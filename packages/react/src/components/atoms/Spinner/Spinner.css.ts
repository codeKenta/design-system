import { componentVars, vars } from '@ds/theme/contract';
import { keyframes, style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const spin = keyframes({ to: { transform: 'rotate(360deg)' } });

export const spinner = style({
  '@layer': { [components]: { display: 'inline-flex', flexShrink: 0, verticalAlign: 'middle' } },
});

export const svg = style({
  '@layer': {
    [components]: {
      inlineSize: '100%',
      blockSize: '100%',
      // Motion durations are 0ms under prefers-reduced-motion, which stops the rotation.
      animation: `${spin} calc(${vars.motion.slow} * 3) linear infinite`,
    },
  },
});

export const track = style({ '@layer': { [components]: { stroke: vars.color.border } } });
export const arc = style({ '@layer': { [components]: { stroke: 'currentColor' } } });

export const size = styleVariants(
  { sm: componentVars.icon.sizeSm, md: componentVars.icon.sizeMd, lg: componentVars.icon.sizeLg },
  (value) => ({ '@layer': { [components]: { inlineSize: value, blockSize: value } } }),
);
