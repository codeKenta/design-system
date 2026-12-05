import { fjord } from './brands/index.ts';
import { resolveTheme } from './resolve.ts';
import type { Theme } from './schema.ts';
import { validateTheme } from './validate.ts';

const valid = (): Theme => structuredClone(resolveTheme(fjord).theme);
const issues = (theme: unknown) => {
  const result = validateTheme(theme);
  return result.ok ? [] : result.issues;
};

describe('validateTheme', () => {
  it('accepts a resolved theme', () => {
    expect(issues(valid())).toEqual([]);
  });

  it('rejects range values outside the predefined set', () => {
    const theme = valid() as unknown as { light: { semantic: { space: { md: string } } } };
    theme.light.semantic.space.md = '15px';
    expect(issues(theme)).toEqual([expect.objectContaining({ path: 'light.semantic.space.md' })]);
  });

  it('rejects unknown and missing tokens', () => {
    const extra = valid() as unknown as { dark: { semantic: Record<string, unknown> } };
    extra.dark.semantic['made-up'] = {};
    expect(issues(extra)).not.toEqual([]);

    const missing = valid() as unknown as {
      dark: { semantic: { color: Record<string, unknown> } };
    };
    delete missing.dark.semantic.color['text'];
    expect(issues(missing)).toEqual([
      expect.objectContaining({ path: 'dark.semantic.color.text' }),
    ]);
  });

  it('rejects non-hex colours, unsafe free-form values and unsafe names', () => {
    const color = valid() as unknown as { light: { semantic: { color: { text: string } } } };
    color.light.semantic.color.text = 'red';
    expect(issues(color)).not.toEqual([]);

    const shadow = valid() as unknown as { light: { semantic: { elevation: { modal: string } } } };
    shadow.light.semantic.elevation.modal = '0 0 1px red; } * { display: none';
    expect(issues(shadow)).not.toEqual([]);

    expect(issues({ ...valid(), name: 'Fjord"] body' })).not.toEqual([]);
  });

  it('checks component references exist and have the right type', () => {
    const wrongType = valid() as unknown as {
      light: { component: { button: { radius: string } } };
    };
    wrongType.light.component.button.radius = '{semantic.space.md}';
    expect(issues(wrongType).map((i) => i.message)).toEqual([
      'Reference {semantic.space.md} is a space token, expected radius',
    ]);

    const unknown = valid() as unknown as { light: { component: { button: { radius: string } } } };
    unknown.light.component.button.radius = '{semantic.radius.huge}';
    expect(issues(unknown).map((i) => i.message)).toEqual([
      'Unknown semantic token in reference {semantic.radius.huge}',
    ]);
  });

  it('rejects a theme whose colours fail WCAG contrast', () => {
    const theme = valid();
    theme.light.semantic.color.textMuted = '#cccccc';
    const result = validateTheme(theme);
    expect(result.ok).toBe(false);
    expect(result.contrast).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          mode: 'light',
          foreground: 'textMuted',
          background: 'background',
        }),
      ]),
    );
  });
});
