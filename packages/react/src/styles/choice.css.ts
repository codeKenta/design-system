import { componentVars, vars } from '@ds/theme/contract';
import { SPACE_SCALE } from '@ds/tokens';
import { style } from '@vanilla-extract/css';
import { components } from './layers.css';

/**
 * Checkbox, Radio and Switch: a native <input> (keyboard, forms and screen readers work without
 * JavaScript), made invisible and laid exactly over a sibling `indicator` that draws the control.
 * State styles use `input:checked + indicator` etc. `:indeterminate` is limited to checkboxes:
 * radios also match it whenever no radio in their group is selected.
 *
 * Contrast: unchecked boundary `borderStrong` (3:1 on every surface); checked fill `primary` with
 * a `primaryText` border (4.5:1 on every surface) and `onPrimary` marks (4.5:1 on the fill).
 */

const layer = <T extends object>(rule: T) => ({ '@layer': { [components]: rule } });

export const root = style(
  layer({
    display: 'inline-flex',
    alignItems: 'flex-start',
    gap: vars.space.xs,
    // The whole row is the click target; at least 24px high (WCAG 2.5.8).
    minBlockSize: SPACE_SCALE['6'],
    paddingBlock: vars.space['3xs'],
    color: vars.color.text,
    fontFamily: vars.typography.body.family,
    fontSize: vars.typography.body.size,
    lineHeight: vars.typography.body.lineHeight,
    cursor: 'pointer',
    selectors: { '&[data-disabled]': { cursor: 'not-allowed', color: vars.color.textMuted } },
  }),
);

/** Holds the input and the indicator; vertically centred on the first line of the label. */
export const control = style(
  layer({
    position: 'relative',
    display: 'inline-flex',
    flexShrink: 0,
    // Centre on the first text line: (line height - control height) / 2.
    marginBlockStart: `calc((${vars.typography.body.size} * ${vars.typography.body.lineHeight} - ${componentVars.checkbox.size}) / 2)`,
  }),
);

export const input = style(
  layer({
    position: 'absolute',
    inset: 0,
    inlineSize: '100%',
    blockSize: '100%',
    margin: 0,
    opacity: 0,
    cursor: 'inherit',
  }),
);

export const indicator = style(
  layer({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    border: `${vars.borderWidth.strong} solid ${vars.color.borderStrong}`,
    backgroundColor: vars.color.surface,
    color: vars.color.onPrimary,
    transitionProperty: 'background-color, border-color',
    transitionDuration: vars.motion.fast,
    pointerEvents: 'none',
    selectors: {
      [`${input}:checked + &, ${input}[type="checkbox"]:indeterminate + &`]: {
        backgroundColor: vars.color.primary,
        borderColor: vars.color.primaryText,
      },
      [`${input}[aria-invalid="true"] + &`]: { borderColor: vars.color.dangerText },
      [`${input}:focus-visible + &`]: {
        outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
        outlineOffset: vars.focus.offset,
      },
      [`${input}:disabled + &`]: {
        backgroundColor: vars.color.disabled,
        borderColor: vars.color.border,
        color: vars.color.onDisabled,
      },
    },
  }),
);

export const box = style(
  layer({
    inlineSize: componentVars.checkbox.size,
    blockSize: componentVars.checkbox.size,
    borderRadius: componentVars.checkbox.radius,
  }),
);

export const circle = style(
  layer({
    inlineSize: componentVars.checkbox.size,
    blockSize: componentVars.checkbox.size,
    borderRadius: vars.radius.pill,
  }),
);

/** Marks inside the indicator (check, dash, dot) are hidden until their state applies. */
export const mark = style(layer({ display: 'none', inlineSize: '75%', blockSize: '75%' }));
export const checkMark = style(
  layer({
    selectors: { [`${input}:checked:not(:indeterminate) + ${indicator} &`]: { display: 'block' } },
  }),
);
export const dashMark = style(
  layer({
    selectors: {
      [`${input}[type="checkbox"]:indeterminate + ${indicator} &`]: { display: 'block' },
    },
  }),
);
export const dot = style(
  layer({
    display: 'none',
    inlineSize: '40%',
    blockSize: '40%',
    borderRadius: vars.radius.pill,
    backgroundColor: 'currentColor',
    selectors: { [`${input}:checked + ${indicator} &`]: { display: 'block' } },
  }),
);

/** Switch: a pill track with a thumb that slides when on. 40 x 24px. */
export const track = style(
  layer({
    justifyContent: 'flex-start',
    inlineSize: SPACE_SCALE['10'],
    blockSize: SPACE_SCALE['6'],
    padding: SPACE_SCALE['0.5'],
    borderRadius: vars.radius.pill,
  }),
);

export const switchControl = style(
  layer({
    marginBlockStart: `calc((${vars.typography.body.size} * ${vars.typography.body.lineHeight} - ${SPACE_SCALE['6']}) / 2)`,
  }),
);

export const thumb = style(
  layer({
    blockSize: '100%',
    aspectRatio: '1',
    borderRadius: vars.radius.pill,
    backgroundColor: vars.color.borderStrong,
    transitionProperty: 'transform, background-color',
    transitionDuration: vars.motion.base,
    transitionTimingFunction: vars.motion.easeStandard,
    selectors: {
      [`${input}:checked + ${indicator} &`]: {
        // Track inner width (40 - 2*2 - 2*2 border) minus thumb height (24 - 2*2 - 2*2) = 16px = 1rem.
        transform: `translateX(${SPACE_SCALE['4']})`,
        backgroundColor: vars.color.onPrimary,
      },
      [`${input}:disabled + ${indicator} &`]: { backgroundColor: vars.color.onDisabled },
      // Right-to-left layouts slide the other way.
      [`[dir="rtl"] ${input}:checked + ${indicator} &`]: {
        transform: `translateX(-${SPACE_SCALE['4']})`,
      },
    },
  }),
);

export const labelText = style(layer({ minInlineSize: 0 }));
