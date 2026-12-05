import { styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const resize = styleVariants({ vertical: 'vertical', none: 'none' } as const, (value) => ({
  '@layer': { [components]: { resize: value } },
}));
