import { styleVariants } from '@vanilla-extract/css';
import { components } from './layers.css';

export const textAlign = styleVariants(
  { start: 'start', center: 'center', end: 'end' } as const,
  (value) => ({
    '@layer': { [components]: { textAlign: value } },
  }),
);
