import { vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { ASPECT_RATIOS } from '../../shared/section.props';
import { components } from '../../styles/layers.css';

/** The `<picture>` wrapper takes no box: the `<img>` is what layouts place and style. */
export const picture = style({ '@layer': { [components]: { display: 'contents' } } });

export const image = style({
  '@layer': {
    [components]: {
      display: 'block',
      inlineSize: '100%',
      blockSize: 'auto',
      objectFit: 'cover',
      backgroundColor: vars.color.surfaceSunken,
    },
  },
});

export const ratio = styleVariants(ASPECT_RATIOS, (aspectRatio) => ({
  '@layer': { [components]: { aspectRatio } },
}));
