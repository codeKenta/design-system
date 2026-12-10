import { brandInputs, DEFAULT_STATUS_SEEDS, EDITABLE_FIELDS, editableField } from '@ds/tokens';
import {
  createDraft,
  draftValue,
  effectiveValue,
  groupFields,
  issuesByField,
  revertField,
  searchFields,
  setField,
  stepIndex,
  toEdits,
  toNumber,
} from './draft';

const saved = { ...brandInputs.fjord, name: 'acme' };

describe('draft', () => {
  it('applies an edit and previews the edited theme', () => {
    const draft = setField(createDraft(saved), 'overrides.semantic.radius.control', '0.75rem');
    expect(toEdits(draft.edits)).toEqual([
      { path: 'overrides.semantic.radius.control', value: '0.75rem' },
    ]);
    expect(draft.brand.overrides).toEqual({ semantic: { radius: { control: '0.75rem' } } });
    expect(draft.theme.light.semantic.radius.control).toBe('0.75rem');
    expect(draftValue(draft, 'overrides.semantic.radius.control')).toBe('0.75rem');
    expect(draft.issues).toEqual([]);
  });

  it('drops an edit that sets the saved value again', () => {
    const first = setField(createDraft(saved), 'shape', 'sharp');
    const back = setField(first, 'shape', saved.shape);
    expect(back.edits.size).toBe(0);
    expect(back.brand).toBe(saved);
  });

  it('keeps the last good theme while an edit does not resolve, and shows its issue', () => {
    const good = setField(createDraft(saved), 'shape', 'sharp');
    const bad = setField(good, 'overrides.semantic.space.md', '13px');
    expect(bad.issues.map((issue) => issue.path)).toEqual(['overrides.semantic.space.md']);
    expect(bad.theme).toBe(good.theme);
    expect(draftValue(bad, 'overrides.semantic.space.md')).toBe('13px');
    const { byPath, other } = issuesByField(bad.issues, EDITABLE_FIELDS);
    expect(byPath.get('overrides.semantic.space.md')).toHaveLength(1);
    expect(other).toEqual([]);
    expect(revertField(bad, 'overrides.semantic.space.md').issues).toEqual([]);
  });

  it('clears an optional field with null', () => {
    const withSeed = { ...saved, seeds: { ...saved.seeds, info: '#2255cc' } };
    const draft = setField(createDraft(withSeed), 'seeds.info', null);
    expect(draft.brand.seeds.info).toBeUndefined();
    expect(draftValue(draft, 'seeds.info')).toBeUndefined();
  });
});

describe('effective values', () => {
  it('shows the default colour of an unset status seed, and the token of an unset override', () => {
    const draft = createDraft(saved);
    expect(saved.seeds.success).toBeUndefined();
    expect(effectiveValue(draft, 'seeds.success')).toEqual({
      value: DEFAULT_STATUS_SEEDS.success,
      source: 'default',
    });
    expect(effectiveValue(draft, 'seeds.primary')).toEqual({
      value: saved.seeds.primary,
      source: 'brand',
    });
    expect(effectiveValue(draft, 'overrides.semantic.radius.control')).toMatchObject({
      value: draft.theme.light.semantic.radius.control,
      source: 'default',
    });
  });
});

describe('sliders', () => {
  const steps = [{ value: '0' }, { value: '0.25rem' }, { value: '0.5rem' }, { value: '9999px' }];

  it('reads CSS lengths, durations and numbers on one axis', () => {
    expect(toNumber('0.5rem')).toBe(8);
    expect(toNumber('12px')).toBe(12);
    expect(toNumber('0.2s')).toBe(200);
    expect(toNumber('600')).toBe(600);
    expect(toNumber('ease')).toBeUndefined();
  });

  it('places a value on its step, or the nearest one', () => {
    expect(stepIndex(steps, '0.5rem')).toEqual({ index: 2, exact: true });
    expect(stepIndex(steps, '5px')).toEqual({ index: 1, exact: false });
    expect(stepIndex(steps, undefined)).toEqual({ index: 0, exact: false });
  });
});

describe('field list', () => {
  it('finds fields by every word of the query', () => {
    const found = searchFields(EDITABLE_FIELDS, 'button radius');
    expect(found.map((field) => field.path)).toContain('overrides.component.button.radius');
    expect(found.map((field) => field.path)).not.toContain('overrides.component.card.radius');
    expect(searchFields(EDITABLE_FIELDS, '  ')).toBe(EDITABLE_FIELDS);
  });

  it('groups fields in list order', () => {
    const groups = groupFields(EDITABLE_FIELDS).map(([group]) => group);
    expect(groups[0]).toBe('Colours');
    expect(new Set(groups).size).toBe(groups.length);
    expect(editableField('seeds.primary')?.group).toBe('Colours');
  });
});
