import { applyEdits, brandInputs, brandInputSchema, resolveTheme } from '@ds/tokens';
import { FONTS, fontIndex, searchFonts } from '../server/fonts';
import {
  CDN,
  firstFamily,
  fontFaceCss,
  fontPackage,
  fontStack,
  themeFontCss,
  themeFonts,
} from './fonts';

const font = (id: string) => {
  const found = fontIndex.byId(id);
  if (!found) throw new Error(`No font ${id} in the snapshot`);
  return found;
};

describe('font list', () => {
  it('has Latin text fonts whose family fits in a font stack', () => {
    expect(FONTS.length).toBeGreaterThan(1500);
    expect(FONTS.every((f) => /^[A-Za-z0-9 _-]+$/.test(f.family))).toBe(true);
    expect(FONTS.some((f) => (f.category as string) === 'icons')).toBe(false);
  });

  it('searches by family and category', () => {
    expect(searchFonts('playfair').map((f) => f.id)).toContain('playfair-display');
    expect(searchFonts('', 'monospace').every((f) => f.category === 'monospace')).toBe(true);
  });
});

describe('font stacks', () => {
  it('quotes the family and falls back by role, or by the font kind', () => {
    expect(fontStack(font('playfair-display'), 'typography.sans')).toBe(
      '"Playfair Display", system-ui, sans-serif',
    );
    expect(
      fontStack(font('playfair-display'), 'overrides.semantic.typography.heading1.family'),
    ).toBe('"Playfair Display", Georgia, serif');
    expect(fontStack(font('jetbrains-mono'), 'typography.mono')).toBe(
      '"JetBrains Mono", ui-monospace, Menlo, monospace',
    );
  });

  it('every stack it writes is a valid brand value', () => {
    const sans = brandInputSchema.shape.typography.shape.sans;
    for (const f of FONTS)
      expect(sans.safeParse(fontStack(f, 'typography.sans')).success).toBe(true);
    const edited = applyEdits(brandInputs.fjord, [
      { path: 'typography.serif', value: fontStack(font('playfair-display'), 'typography.serif') },
      {
        path: 'overrides.semantic.typography.code.family',
        value: fontStack(font('jetbrains-mono'), 'overrides.semantic.typography.code.family'),
      },
    ]);
    expect(edited.ok).toBe(true);
  });

  it('finds the font a stack starts with, quoted or not, ignoring case', () => {
    expect(firstFamily('"Geist Mono", monospace')).toBe('Geist Mono');
    expect(fontIndex.forStack('geist, Inter, system-ui')?.id).toBe('geist');
    expect(fontIndex.forStack('Georgia, serif')).toBeUndefined();
  });
});

describe('font files', () => {
  it('loads a variable font from one file with its weight range', () => {
    const css = fontFaceCss(font('inter'));
    expect(css).toContain('font-family: "Inter";');
    expect(css).toContain('font-weight: 100 900;');
    expect(css).toContain(`${CDN}/inter:vf@latest/latin-wght-normal.woff2`);
    expect(fontPackage(font('inter'))).toBe('@fontsource-variable/inter');
  });

  it('loads a static font per weight, at the nearest weight it has', () => {
    const lobster = font('lobster'); // one weight: 400
    expect(lobster.variable).toBe(false);
    const css = fontFaceCss(lobster, new Set([400, 700]));
    expect(css.match(/@font-face/g)).toHaveLength(1);
    expect(css).toContain(`${CDN}/lobster@latest/latin-400-normal.woff2`);
    expect(fontPackage(lobster)).toBe('@fontsource/lobster');
  });

  it('collects the fonts a theme uses, with their weights', () => {
    const { theme } = resolveTheme(brandInputs.saasy);
    const used = themeFonts(theme, fontIndex);
    expect([...used.keys()].map((f) => f.id).sort()).toEqual(['geist', 'geist-mono']);
    expect([...(used.get(font('geist')) ?? [])]).toContain(600);
    expect(themeFontCss(theme, fontIndex)).toContain('font-family: "Geist Mono";');
  });
});
