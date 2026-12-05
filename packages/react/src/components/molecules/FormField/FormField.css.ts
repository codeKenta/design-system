import { vars } from '@ds/theme/contract';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const root = style({
  '@layer': {
    [components]: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: vars.space['2xs'],
      minInlineSize: 0,
    },
  },
});

/** Labels size to their text, so clicking empty space beside them does nothing. */
export const label = style({ '@layer': { [components]: { alignSelf: 'flex-start' } } });
