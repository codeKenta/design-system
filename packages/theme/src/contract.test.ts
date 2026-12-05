import { getTheme, themeVars } from '@ds/tokens';
import { componentVars, vars } from './contract.ts';

const leaves = (node: unknown): string[] =>
  typeof node === 'string' ? [node] : Object.values(node as object).flatMap(leaves);

describe('contract', () => {
  it('maps tokens to the design-system variable names', () => {
    expect(vars.color.surfaceRaised).toBe('var(--ds-color-surface-raised)');
    expect(vars.typography.heading1.lineHeight).toBe('var(--ds-typography-heading1-line-height)');
    expect(componentVars.button.radius).toBe('var(--ds-button-radius)');
  });

  it('references only variables that every theme defines', () => {
    const defined = new Set(Object.keys(themeVars(getTheme('fjord').light)));
    for (const ref of [...leaves(vars), ...leaves(componentVars)]) {
      expect(defined).toContain(/^var\((--[a-z0-9-]+)\)$/.exec(ref)?.[1]);
    }
  });
});
