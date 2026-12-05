import { componentVars, vars } from '@ds/theme/contract';
import { style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

export const wrapper = style({
  '@layer': { [components]: { position: 'relative', display: 'block', inlineSize: '100%' } },
});

/** Hides the native arrow and makes room for ours (which also shows in forced-colours mode). */
export const select = style({
  '@layer': {
    [components]: {
      appearance: 'none',
      cursor: 'pointer',
      paddingInlineEnd: `calc(${vars.space.sm} * 2 + ${componentVars.icon.sizeSm})`,
      textOverflow: 'ellipsis',
      selectors: {
        '&:disabled': { cursor: 'not-allowed' },
        // Placeholder shown: muted, like an input's placeholder.
        '&:not(:disabled):has(option[data-placeholder]:checked)': { color: vars.color.textMuted },
      },
    },
  },
});

/** Options inherit page colours in the open list (Chrome, Firefox); the placeholder stays muted. */
export const option = style({
  '@layer': { [components]: { color: vars.color.text, backgroundColor: vars.color.surface } },
});

export const chevron = style({
  '@layer': {
    [components]: {
      position: 'absolute',
      insetInlineEnd: vars.space.sm,
      insetBlockStart: '50%',
      transform: 'translateY(-50%)',
      inlineSize: componentVars.icon.sizeSm,
      blockSize: componentVars.icon.sizeSm,
      pointerEvents: 'none',
      color: vars.color.text,
      selectors: {
        [`${select}:disabled + &`]: { color: vars.color.onDisabled },
      },
    },
  },
});
