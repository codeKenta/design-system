import type { BrandInput } from './brand.ts';
import { BRANDS, brandInputs, fjord } from './brands/index.ts';
import { resolveTheme, ThemeResolutionError } from './resolve.ts';
import { validateTheme } from './validate.ts';

/** Deterministic PRNG so the generated-seed test is reproducible. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('resolveTheme', () => {
  it.each(BRANDS)('resolves %s to a valid theme that passes every contrast pair', (brand) => {
    const { theme } = resolveTheme(brandInputs[brand]);
    const result = validateTheme(theme);
    expect(result.ok ? [] : result.issues).toEqual([]);
  });

  it('uses the brand seed as the light-mode primary fill', () => {
    expect(resolveTheme(fjord).theme.light.semantic.color.primary).toBe('#1f5fbf');
  });

  it('applies component overrides and keeps references elsewhere', () => {
    const { theme } = resolveTheme(brandInputs.ember);
    expect(theme.light.component.button.fontWeight).toBe('700');
    expect(theme.light.component.button.radius).toBe('{semantic.radius.control}');
    expect(theme.dark.component.card.borderWidth).toBe('{semantic.borderWidth.strong}');
  });

  it('maps brand choices to semantic tokens', () => {
    const fjordTheme = resolveTheme(brandInputs.fjord).theme.light.semantic;
    const emberTheme = resolveTheme(brandInputs.ember).theme.light.semantic;
    expect(fjordTheme.radius.control).not.toBe(emberTheme.radius.control);
    expect(fjordTheme.space.md).not.toBe(emberTheme.space.md);
    expect(emberTheme.typography.heading1.family).toBe(brandInputs.ember.typography.serif);
    expect(emberTheme.typography.body.family).toBe(brandInputs.ember.typography.sans);
  });

  // The guarantee that makes instant theme generation safe: any seed colours give an accessible theme.
  it('produces an accessible theme for 300 random brand seeds and extreme colours', () => {
    const random = mulberry32(2026);
    const hex = () =>
      `#${Math.floor(random() * 0xffffff)
        .toString(16)
        .padStart(6, '0')}`;
    const extremes = [
      '#ffffff',
      '#000000',
      '#ffff00',
      '#00ff00',
      '#00ffff',
      '#ff00ff',
      '#808080',
      '#0000ff',
    ];
    const seedSets = [
      ...extremes.map((c) => ({
        primary: c,
        neutral: c,
        accent: c,
        success: c,
        warning: c,
        danger: c,
        info: c,
      })),
      ...Array.from({ length: 300 }, () => ({
        primary: hex(),
        neutral: hex(),
        accent: hex(),
        success: hex(),
        warning: hex(),
        danger: hex(),
        info: hex(),
      })),
    ];
    for (const seeds of seedSets) {
      const { theme } = resolveTheme({ ...fjord, name: 'generated', seeds });
      const result = validateTheme(theme);
      expect(result.ok ? [] : result.issues, JSON.stringify(seeds)).toEqual([]);
    }
    // ~0.2 s locally, but CI runs it beside the Storybook browser tests on a 2-core runner.
  }, 30_000);

  it('rejects invalid brand input with readable issues', () => {
    const bad = { ...fjord, seeds: { ...fjord.seeds, primary: 'blue' } } as BrandInput;
    expect(() => resolveTheme(bad)).toThrow(ThemeResolutionError);
    expect(() => resolveTheme(bad)).toThrow(/seeds\.primary/);
  });

  it('rejects font stacks that could break out of a CSS declaration', () => {
    const injected = {
      ...fjord,
      typography: { ...fjord.typography, sans: 'Inter; } body { display: none' },
    };
    expect(() => resolveTheme(injected)).toThrow(ThemeResolutionError);
  });

  it('rejects overrides with values outside the allowed set', () => {
    const offScale = {
      ...fjord,
      overrides: { semantic: { space: { md: '13px' } } },
    } as unknown as BrandInput;
    expect(() => resolveTheme(offScale)).toThrow(/semantic\.space\.md/);
  });
});
