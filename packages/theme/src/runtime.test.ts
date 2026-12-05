// @vitest-environment jsdom
import { getTheme, themeSelector, type Theme } from '@ds/tokens';
import { LAYER_ORDER_STATEMENT } from './layers.ts';
import {
  baseStylesheet,
  injectStylesheet,
  injectTheme,
  InvalidThemeError,
  themeStylesheet,
} from './runtime.ts';

const lowContrast = (): Theme => {
  const theme = structuredClone(getTheme('fjord'));
  theme.dark.semantic.color.text = theme.dark.semantic.color.background;
  return theme;
};

describe('themeStylesheet', () => {
  it('puts the theme in the ds.theme layer after the layer order statement', () => {
    const css = themeStylesheet(getTheme('ember'));
    expect(css.startsWith(`${LAYER_ORDER_STATEMENT}\n@layer ds.theme {`)).toBe(true);
    expect(css).toContain(`${themeSelector('ember', 'dark')} {`);
  });

  it('refuses an invalid theme, so it never reaches the page', () => {
    expect(() => themeStylesheet(lowContrast())).toThrow(InvalidThemeError);
    expect(() => themeStylesheet(lowContrast())).toThrow(/dark\.semantic\.color\.text/);
  });
});

describe('baseStylesheet', () => {
  it('styles theme roots in the ds.reset layer from tokens', () => {
    const css = baseStylesheet();
    expect(css).toContain('@layer ds.reset {');
    expect(css).toContain(':where([data-ds-brand]) {');
    expect(css).toContain('background-color: var(--ds-color-background);');
  });
});

describe('injectStylesheet / injectTheme', () => {
  afterEach(() => {
    document.head.innerHTML = '';
  });

  it('adds one style element per id, replaces it on re-inject and removes it on dispose', () => {
    injectStylesheet('demo', 'a {}');
    const dispose = injectStylesheet('demo', 'b {}');
    const styles = document.head.querySelectorAll('style[data-ds-stylesheet="demo"]');
    expect(styles).toHaveLength(1);
    expect(styles[0]?.textContent).toBe('b {}');
    dispose();
    expect(document.head.querySelector('style')).toBeNull();
  });

  it('injects a validated theme and rejects an invalid one without touching the page', () => {
    injectTheme(getTheme('fjord'));
    expect(document.head.querySelector('style[data-ds-stylesheet="theme-fjord"]')).not.toBeNull();
    expect(() => injectTheme({ ...lowContrast(), name: 'broken' })).toThrow(InvalidThemeError);
    expect(document.head.querySelector('style[data-ds-stylesheet="theme-broken"]')).toBeNull();
  });
});
