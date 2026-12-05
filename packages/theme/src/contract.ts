import { componentSchema, cssVarName, semanticSchema } from '@ds/tokens';
import { createGlobalThemeContract } from '@vanilla-extract/css';

/**
 * Typed references to the semantic tokens, for vanilla-extract `.css.ts` files:
 * `vars.color.surface` is `var(--ds-color-surface)`. Generated from the token schema, so a token
 * that does not exist is a type error.
 */
export const vars = createGlobalThemeContract(semanticSchema, (_value, path) => cssVarName(path));

/**
 * Typed references to component tokens: `componentVars.button.radius` is `var(--ds-button-radius)`.
 * A component reads only its own entry.
 */
export const componentVars = createGlobalThemeContract(componentSchema, (_value, path) =>
  cssVarName(path),
);
