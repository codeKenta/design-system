import { brandInputJsonSchema, brandInputSchema, type BrandInput } from './brand.ts';
import { brandInputs as BRAND_INPUTS } from './brands/index.ts';
import { resolveTheme } from './resolve.ts';
import { applyEdits, EDITABLE_FIELDS, editableField, fieldValue, getFieldValue } from './fields.ts';
import { OVERRIDE_FIELDS } from './overrides.ts';
import { componentSchema, semanticSchema, semanticTypes, walkSchema } from './schema.ts';
import { valueSchemas } from './validate.ts';

const fjord = BRAND_INPUTS.fjord;

describe('editable fields', () => {
  it('cover every token except colours and font stacks, once each', () => {
    const expected: string[] = [];
    walkSchema(semanticSchema, (path) => {
      if (path[0] !== 'color' && path[0] !== 'font')
        expected.push(`overrides.semantic.${path.join('.')}`);
    });
    walkSchema(componentSchema, (path) => expected.push(`overrides.component.${path.join('.')}`));
    expect(OVERRIDE_FIELDS.map((field) => field.path)).toEqual(expected);
    const paths = EDITABLE_FIELDS.map((field) => field.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('give every field a label, description, group and control', () => {
    for (const field of EDITABLE_FIELDS) {
      expect(field.label, field.path).not.toBe('');
      expect(field.description, field.path).toMatch(/\.$|`$/);
      expect(field.group, field.path).not.toBe('');
      expect(field.label, field.path).not.toContain('.');
    }
  });

  it('only offer values the token accepts: slider steps, dropdown options and references', () => {
    for (const field of OVERRIDE_FIELDS) {
      const schema = valueSchemas[field.type];
      if (field.control.kind === 'slider')
        for (const step of field.control.steps)
          expect(schema.safeParse(step.value).success).toBe(true);
      if (field.control.kind === 'select')
        for (const option of field.control.options)
          expect(schema.safeParse(option.value).success).toBe(true);
      for (const ref of field.references) {
        const target = semanticTypes.get(ref.slice('{semantic.'.length, -1));
        expect(target, `${field.path} → ${ref}`).toBe(field.type);
      }
      expect(field.references.length > 0).toBe(field.tier === 'component');
    }
  });

  it('snap sliders to the core scale, in order', () => {
    const radius = editableField('overrides.semantic.radius.control');
    expect(radius?.control).toEqual({
      kind: 'slider',
      steps: [
        { name: 'none', value: '0' },
        { name: 'xs', value: '0.125rem' },
        { name: 'sm', value: '0.25rem' },
        { name: 'md', value: '0.375rem' },
        { name: 'lg', value: '0.5rem' },
        { name: 'xl', value: '0.75rem' },
        { name: '2xl', value: '1rem' },
        { name: 'full', value: '9999px' },
      ],
    });
    expect(editableField('seeds.primary')?.control).toEqual({ kind: 'color' });
    expect(editableField('typography.sans')?.control).toEqual({ kind: 'font' });
    expect(editableField('shape')?.control.kind).toBe('select');
  });
});

describe('brand input schema with typed overrides', () => {
  it('accepts the shipped brands', () => {
    for (const brand of Object.values(BRAND_INPUTS))
      expect(brandInputSchema.safeParse(brand).success, brand.name).toBe(true);
  });

  it('rejects off-scale values, wrong references, colours and unknown tokens with their paths', () => {
    const issues = (overrides: unknown) => {
      const result = brandInputSchema.safeParse({ ...fjord, overrides });
      return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
    };
    expect(issues({ component: { button: { radius: '7px' } } })).toEqual([
      'overrides.component.button.radius',
    ]);
    expect(issues({ component: { button: { radius: '{semantic.space.md}' } } })).toEqual([
      'overrides.component.button.radius',
    ]);
    expect(issues({ semantic: { color: { primary: '#ff0000' } } })).toEqual(['overrides.semantic']);
    expect(issues({ component: { button: { shadow: 'none' } } })).toEqual([
      'overrides.component.button',
    ]);
  });

  it('lists every override value for a generator, with enums for scale tokens', () => {
    const json = brandInputJsonSchema() as {
      properties: {
        overrides: { properties: { semantic: { properties: Record<string, unknown> } } };
      };
    };
    const radius = json.properties.overrides.properties.semantic.properties['radius'] as {
      properties: { control: { enum?: string[] } };
    };
    expect(radius.properties.control.enum).toContain('0.5rem');
  });
});

describe('applyEdits', () => {
  it('sets an override and resolves the theme with it', () => {
    const result = applyEdits(fjord, [
      { path: 'overrides.semantic.radius.control', value: '1rem' },
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.resolved.theme.light.semantic.radius.control).toBe('1rem');
    expect(getFieldValue(result.brand, 'overrides.semantic.radius.control')).toBe('1rem');
    expect(fjord.overrides).toBeUndefined();
  });

  it('clears an override and removes what is left empty', () => {
    const saasy = BRAND_INPUTS.saasy;
    const result = applyEdits(saasy, [
      { path: 'overrides.component.input.radius', value: null },
      { path: 'overrides.component.button.radius', value: null },
      { path: 'overrides.component.button.fontWeight', value: null },
    ]);
    expect(result.ok).toBe(true);
    expect(result.ok && result.brand.overrides).toBeUndefined();
  });

  it('changes seeds and choices', () => {
    const result = applyEdits(fjord, [
      { path: 'seeds.primary', value: '#7c3aed' },
      { path: 'shape', value: 'rounded' },
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brand.seeds.primary).toBe('#7c3aed');
    expect(result.resolved.theme.light.semantic.radius.container).toBe('1rem');
  });

  it('refuses unknown paths, clearing required fields and invalid values, with actionable issues', () => {
    expect(
      applyEdits(fjord, [{ path: 'overrides.semantic.color.primary', value: '#000000' }]),
    ).toEqual({
      ok: false,
      issues: [
        {
          path: 'overrides.semantic.color.primary',
          message: 'Not an editable field. EDITABLE_FIELDS lists them.',
        },
      ],
    });
    const cleared = applyEdits(fjord, [{ path: 'seeds.primary', value: null }]);
    expect(cleared.ok || cleared.issues[0]?.message).toMatch(/Required/);
    const invalid = applyEdits(fjord, [{ path: 'overrides.semantic.space.md', value: '13px' }]);
    expect(invalid.ok || invalid.issues[0]?.path).toBe('overrides.semantic.space.md');
    const badSeed = applyEdits(fjord, [{ path: 'seeds.accent', value: 'teal' }]);
    expect(badSeed.ok || badSeed.issues[0]?.path).toBe('seeds.accent');
  });
});

describe('fieldValue', () => {
  const saasy: BrandInput = BRAND_INPUTS.saasy;
  const { theme } = resolveTheme(saasy);

  it('reports brand fields, overrides with their references, and defaults', () => {
    expect(fieldValue(saasy, theme, 'seeds.primary')).toEqual({
      value: '#6d4aff',
      source: 'brand',
    });
    expect(fieldValue(saasy, theme, 'overrides.component.button.radius')).toEqual({
      value: '9999px',
      source: 'override',
      reference: '{semantic.radius.pill}',
    });
    expect(fieldValue(saasy, theme, 'overrides.component.card.radius')).toEqual({
      value: '1rem',
      source: 'default',
      reference: '{semantic.radius.container}',
    });
    expect(fieldValue(saasy, theme, 'overrides.semantic.space.md').source).toBe('default');
  });
});
