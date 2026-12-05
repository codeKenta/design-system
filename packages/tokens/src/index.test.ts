import { cssVarName } from './index';

describe('cssVarName', () => {
  it('prefixes and joins the token path', () => {
    expect(cssVarName(['color', 'surface'])).toBe('--ds-color-surface');
  });

  it('rejects an empty path', () => {
    expect(() => cssVarName([])).toThrow();
  });
});
