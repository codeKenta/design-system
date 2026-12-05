import { componentVars, vars } from '@ds/theme/contract';
import { SPACE_SCALE } from '@ds/tokens';
import { style } from '@vanilla-extract/css';
import { components } from './layers.css';

/**
 * Text-entry fields (Input, Textarea). The border is `borderStrong` (3:1 on every surface,
 * WCAG 1.4.11); invalid fields use `dangerText`, which also passes on every surface.
 */
export const field = style({
  '@layer': {
    [components]: {
      display: 'block',
      inlineSize: '100%',
      minBlockSize: SPACE_SCALE['10'],
      margin: 0,
      paddingInline: componentVars.input.paddingX,
      paddingBlock: componentVars.input.paddingY,
      borderRadius: componentVars.input.radius,
      border: `${componentVars.input.borderWidth} solid ${vars.color.borderStrong}`,
      backgroundColor: vars.color.surface,
      color: vars.color.text,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      transitionProperty: 'border-color',
      transitionDuration: vars.motion.fast,
      selectors: {
        '&::placeholder': { color: vars.color.textMuted, opacity: 1 },
        '&[aria-invalid="true"]': { borderColor: vars.color.dangerText },
        '&:focus-visible': {
          outline: `${vars.focus.width} solid ${vars.color.focusRing}`,
          outlineOffset: 0,
          borderColor: vars.color.focusRing,
        },
        '&:disabled': {
          backgroundColor: vars.color.disabled,
          color: vars.color.onDisabled,
          borderColor: vars.color.border,
          cursor: 'not-allowed',
        },
        // A select is never editable text, so it always matches :read-only; skip it.
        '&:read-only:not(:disabled):not(select)': { backgroundColor: vars.color.surfaceSunken },
      },
    },
  },
});
