import {
  BRAND_ATTRIBUTE,
  cssVarName,
  themeToCss,
  validateTheme,
  type Theme,
  type ThemeCssOptions,
  type ThemeIssue,
} from '@ds/tokens';
import { LAYER_ORDER_STATEMENT, layerName } from './layers.ts';

export class InvalidThemeError extends Error {
  constructor(
    name: string,
    readonly issues: ThemeIssue[],
  ) {
    super(
      `Theme "${name}" is invalid:\n${issues.map((i) => `  ${i.path}: ${i.message}`).join('\n')}`,
    );
    this.name = 'InvalidThemeError';
  }
}

const indent = (css: string) =>
  css
    .split('\n')
    .map((line) => (line ? `  ${line}` : line))
    .join('\n');

const layered = (layer: Parameters<typeof layerName>[0], css: string) =>
  `${LAYER_ORDER_STATEMENT}\n@layer ${layerName(layer)} {\n${indent(css)}}\n`;

/**
 * The stylesheet for a theme, in the `ds.theme` layer. The theme is validated first (shape,
 * allowed values, references, WCAG contrast); an invalid theme throws InvalidThemeError, so a
 * generated theme can never reach the page unchecked. Build-time CSS files use this same function.
 */
export function themeStylesheet(theme: Theme, options: ThemeCssOptions = {}): string {
  const result = validateTheme(theme);
  if (!result.ok)
    throw new InvalidThemeError(String((theme as { name?: unknown }).name), result.issues);
  return layered('theme', themeToCss(result.theme, options));
}

const v = (...path: string[]) => `var(${cssVarName(path)})`;
const root = `:where([${BRAND_ATTRIBUTE}])`;

/**
 * Base styles for any theme root (an element with `data-ds-brand`, usually `<html>`): page
 * background, text colour and body typography, plus border-box sizing. In the `ds.reset` layer.
 */
export function baseStylesheet(): string {
  return layered(
    'reset',
    [
      `${root} {`,
      `  background-color: ${v('color', 'background')};`,
      `  color: ${v('color', 'text')};`,
      `  font-family: ${v('typography', 'body', 'family')};`,
      `  font-size: ${v('typography', 'body', 'size')};`,
      `  font-weight: ${v('typography', 'body', 'weight')};`,
      `  line-height: ${v('typography', 'body', 'lineHeight')};`,
      `  letter-spacing: ${v('typography', 'body', 'letterSpacing')};`,
      '  text-size-adjust: 100%;',
      '}',
      `${root} *, ${root} *::before, ${root} *::after {`,
      '  box-sizing: border-box;',
      '}',
      '',
    ].join('\n'),
  );
}

export interface InjectOptions {
  /** Document to inject into. Defaults to the global `document`. */
  document?: Document;
}

/**
 * Adds (or replaces) a `<style data-ds-stylesheet="<id>">` in the document head and returns a
 * function that removes it. Not for server rendering: there, render the stylesheet string.
 */
export function injectStylesheet(id: string, css: string, options: InjectOptions = {}): () => void {
  const doc = options.document ?? globalThis.document;
  let style = Array.from(
    doc.head.querySelectorAll<HTMLStyleElement>('style[data-ds-stylesheet]'),
  ).find((element) => element.dataset['dsStylesheet'] === id);
  if (!style) {
    style = doc.createElement('style');
    style.dataset['dsStylesheet'] = id;
    doc.head.append(style);
  }
  style.textContent = css;
  const element = style;
  return () => {
    element.remove();
  };
}

/** Validates a theme and injects its stylesheet, e.g. a generated theme for instant preview. */
export function injectTheme(
  theme: Theme,
  options: InjectOptions & ThemeCssOptions = {},
): () => void {
  return injectStylesheet(`theme-${theme.name}`, themeStylesheet(theme, options), options);
}
