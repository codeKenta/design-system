import {
  brandInputSchema,
  DENSITIES,
  ELEVATIONS,
  SHAPES,
  TYPE_SCALES,
  type BrandInput,
} from './brand.ts';
import { OVERRIDE_FIELDS, TOKEN_CONTROLS, type FieldControl } from './overrides.ts';
import { resolveTheme, ThemeResolutionError, type ResolvedTheme } from './resolve.ts';
import type { Mode, Theme, TokenType } from './schema.ts';
import type { ThemeIssue } from './validate.ts';
import { REF_PATTERN } from './validate.ts';

/**
 * Everything a person or an agent can edit in a brand, as one flat list of fields: the brand's
 * seeds and choices first, then every overridable token. Each field says how to edit it (colour
 * picker, slider snapping to the core scale, searchable dropdown, font picker or text), so the
 * theme editor builds its controls from this list and an agent can read the same list.
 */
export interface EditableField {
  /** Dot path inside the brand input, e.g. `seeds.primary` or `overrides.component.button.radius`. */
  path: string;
  label: string;
  description: string;
  /** Section of the editor, e.g. `Colours`, `Typography` or `Components / Button`. */
  group: string;
  control: FieldControl;
  /** Required fields can be changed but not cleared. Overrides and status seeds are optional. */
  required: boolean;
  /** The token type, for override fields. */
  type?: TokenType;
  /** Component tokens: `{semantic.…}` references it may follow instead of a literal value. */
  references: readonly string[];
}

const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
const select = (values: readonly string[]): FieldControl => ({
  kind: 'select',
  options: values.map((value) => ({ value, label: label(value) })),
  searchable: true,
});

const shape = brandInputSchema.shape;
const seeds = shape.seeds.shape;
const typography = shape.typography.shape;
const describe = (schema: { description?: string | undefined }) => schema.description ?? '';

const brandField = (
  path: string,
  fieldLabel: string,
  group: string,
  control: FieldControl,
  schema: { description?: string | undefined },
  required = true,
): EditableField => ({
  path,
  label: fieldLabel,
  description: describe(schema),
  group,
  control,
  required,
  references: [],
});

const color: FieldControl = { kind: 'color' };

/** The brand's seeds and design choices. The name is the brand's identity, not a field. */
export const BRAND_FIELDS: readonly EditableField[] = [
  brandField('seeds.primary', 'Primary', 'Colours', color, seeds.primary),
  brandField('seeds.neutral', 'Neutral', 'Colours', color, seeds.neutral),
  brandField('seeds.accent', 'Accent', 'Colours', color, seeds.accent),
  brandField('seeds.success', 'Success', 'Colours', color, seeds.success, false),
  brandField('seeds.warning', 'Warning', 'Colours', color, seeds.warning, false),
  brandField('seeds.danger', 'Danger', 'Colours', color, seeds.danger, false),
  brandField('seeds.info', 'Info', 'Colours', color, seeds.info, false),
  brandField('typography.sans', 'Sans-serif font', 'Typography', { kind: 'font' }, typography.sans),
  brandField('typography.serif', 'Serif font', 'Typography', { kind: 'font' }, typography.serif),
  brandField('typography.mono', 'Monospace font', 'Typography', { kind: 'font' }, typography.mono),
  brandField(
    'typography.headings',
    'Heading font',
    'Typography',
    select(['sans', 'serif']),
    typography.headings,
  ),
  brandField(
    'typography.headingWeight',
    'Heading weight',
    'Typography',
    TOKEN_CONTROLS.fontWeight,
    typography.headingWeight,
  ),
  brandField('typography.scale', 'Type scale', 'Typography', select(TYPE_SCALES), typography.scale),
  brandField('density', 'Density', 'Spacing', select(DENSITIES), shape.density),
  brandField('shape', 'Shape', 'Shape', select(SHAPES), shape.shape),
  brandField('elevation', 'Elevation', 'Elevation', select(ELEVATIONS), shape.elevation),
];

/** Every editable field: brand fields, then override fields in token schema order. */
export const EDITABLE_FIELDS: readonly EditableField[] = [
  ...BRAND_FIELDS,
  ...OVERRIDE_FIELDS.map(
    ({
      path,
      label: fieldLabel,
      description,
      group,
      control,
      type,
      references,
    }): EditableField => ({
      path,
      label: fieldLabel,
      description,
      group,
      control,
      required: false,
      type,
      references,
    }),
  ),
];

const fieldsByPath = new Map(EDITABLE_FIELDS.map((field) => [field.path, field]));

/** The field at a brand input path, if it is editable. */
export const editableField = (path: string): EditableField | undefined => fieldsByPath.get(path);

type Tree = Record<string, unknown>;
const isTree = (value: unknown): value is Tree =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function getAt(root: unknown, path: string): unknown {
  let node = root;
  for (const key of path.split('.')) {
    if (!isTree(node)) return undefined;
    node = node[key];
  }
  return node;
}

/** Sets or (with `undefined`) deletes a value, removing objects left empty. */
function setAt(root: Tree, path: string, value: string | undefined): void {
  const keys = path.split('.');
  const parents: Tree[] = [];
  let node = root;
  for (const key of keys.slice(0, -1)) {
    if (!isTree(node[key])) {
      if (value === undefined) return;
      node[key] = {};
    }
    parents.push(node);
    node = node[key] as Tree;
  }
  const last = keys.at(-1) ?? '';
  if (value === undefined) Reflect.deleteProperty(node, last);
  else node[last] = value;
  for (let i = parents.length - 1; i >= 0 && value === undefined; i--) {
    const parent = parents[i];
    const key = keys[i] ?? '';
    if (parent && isTree(parent[key]) && Object.keys(parent[key]).length === 0)
      Reflect.deleteProperty(parent, key);
  }
}

/** The value a brand sets at a field's path, or `undefined` when it sets none. */
export const getFieldValue = (brand: BrandInput, path: string): string | undefined => {
  const value = getAt(brand, path);
  return typeof value === 'string' ? value : undefined;
};

/** One change: a new value, or `null` to clear an optional field (an override, a status seed). */
export interface FieldEdit {
  path: string;
  value: string | null;
}

export type EditResult =
  { ok: true; brand: BrandInput; resolved: ResolvedTheme } | { ok: false; issues: ThemeIssue[] };

/**
 * Applies edits to a brand and resolves the result, so a change is accepted only when the brand
 * is still valid and resolves to an accessible theme. The input brand is not changed. Issues use
 * brand input paths, e.g. `overrides.component.button.radius`, and are written so a person or a
 * model can act on them.
 */
export function applyEdits(brand: BrandInput, edits: readonly FieldEdit[]): EditResult {
  const issues: ThemeIssue[] = [];
  const next = structuredClone(brand) as unknown as Tree;
  for (const { path, value } of edits) {
    const field = editableField(path);
    if (!field) {
      issues.push({ path, message: 'Not an editable field. EDITABLE_FIELDS lists them.' });
      continue;
    }
    if (value === null && field.required) {
      issues.push({ path, message: 'Required: it can be changed but not cleared.' });
      continue;
    }
    setAt(next, path, value ?? undefined);
  }
  if (issues.length > 0) return { ok: false, issues };
  const candidate = next as unknown as BrandInput;
  try {
    return { ok: true, brand: candidate, resolved: resolveTheme(candidate) };
  } catch (error) {
    if (error instanceof ThemeResolutionError) return { ok: false, issues: error.issues };
    throw error;
  }
}

/** Where a field's current value comes from. */
export interface FieldValue {
  /** The CSS value in effect, e.g. `0.5rem`, after following references. */
  value: string | undefined;
  /** `brand`: a brand field. `override`: set by hand. `default`: what the brand's choices produce. */
  source: 'brand' | 'override' | 'default';
  /** Component tokens that follow a semantic token: the reference, e.g. `{semantic.radius.control}`. */
  reference?: string;
}

/**
 * The value in effect for a field in a resolved theme, for placing a slider or showing a
 * default. Override fields read the theme's token (shadows differ per mode, hence `mode`).
 */
export function fieldValue(
  brand: BrandInput,
  theme: Theme,
  path: string,
  mode: Mode = 'light',
): FieldValue {
  const own = getFieldValue(brand, path);
  if (!path.startsWith('overrides.')) return { value: own, source: 'brand' };
  const tokenPath = path.slice('overrides.'.length);
  const raw = getAt(theme[mode], tokenPath);
  const source = own === undefined ? 'default' : 'override';
  if (typeof raw !== 'string') return { value: undefined, source };
  const ref = REF_PATTERN.exec(raw);
  if (!ref) return { value: raw, source };
  const target = getAt(theme[mode].semantic, ref[1] ?? '');
  return { value: typeof target === 'string' ? target : undefined, source, reference: raw };
}
