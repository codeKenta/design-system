import { BRANDS, getTheme } from './brands/index.ts';
import { cssVarName, themeSelector, themeToCss, themeVars } from './css.ts';
import { componentSchema, semanticSchema, walkSchema } from './schema.ts';

describe('cssVarName', () => {
  it('prefixes and kebab-cases the token path', () => {
    expect(cssVarName(['color', 'surfaceRaised'])).toBe('--ds-color-surface-raised');
    expect(cssVarName(['typography', 'heading1', 'lineHeight'])).toBe(
      '--ds-typography-heading1-line-height',
    );
    expect(cssVarName(['space', '2xl'])).toBe('--ds-space-2xl');
  });

  it('rejects an empty path', () => {
    expect(() => cssVarName([])).toThrow();
  });

  it('gives every semantic and component token a unique name', () => {
    const names: string[] = [];
    walkSchema(semanticSchema, (path) => names.push(cssVarName(path)));
    walkSchema(componentSchema, (path) => names.push(cssVarName(path)));
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('themeVars', () => {
  it('turns component references into live var() references that exist', () => {
    const vars = themeVars(getTheme('fjord').light);
    expect(vars['--ds-button-radius']).toBe('var(--ds-radius-control)');
    for (const value of Object.values(vars)) {
      const referenced = /^var\((--ds-[a-z0-9-]+)\)$/.exec(value)?.[1];
      if (referenced) expect(Object.keys(vars)).toContain(referenced);
    }
  });
});

describe('themeToCss', () => {
  it.each(BRANDS)('emits one rule per mode for %s with color-scheme set', (brand) => {
    const css = themeToCss(getTheme(brand));
    expect(css).toContain(`${themeSelector(brand, 'light')} {\n  color-scheme: light;`);
    expect(css).toContain(`${themeSelector(brand, 'dark')} {\n  color-scheme: dark;`);
    expect(css).toContain('--ds-color-primary: ');
  });

  it('accepts a custom selector, e.g. for a runtime preview root', () => {
    const css = themeToCss(getTheme('ember'), {
      selector: (mode) => `#preview[data-mode="${mode}"]`,
    });
    expect(css).toContain('#preview[data-mode="dark"] {');
  });
});

describe('reduced motion', () => {
  it('sets every motion duration to 0ms for users who prefer reduced motion', () => {
    const css = themeToCss(getTheme('fjord'));
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    for (const name of ['--ds-motion-fast', '--ds-motion-base', '--ds-motion-slow']) {
      expect(block).toContain(`${name}: 0ms;`);
    }
    expect(block).toContain(themeSelector('fjord', 'dark'));
  });
});
