import { themeSelector } from './index.ts';

describe('themeSelector', () => {
  it('scopes by brand and mode attributes', () => {
    expect(themeSelector('fjord', 'dark')).toBe('[data-ds-brand="fjord"][data-ds-mode="dark"]');
  });
});
