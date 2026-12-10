import {
  applyEdits,
  DEFAULT_STATUS_SEEDS,
  fieldValue,
  getFieldValue,
  resolveTheme,
  type BrandInput,
  type ContrastAdjustment,
  type EditableField,
  type FieldEdit,
  type FieldValue,
  type Theme,
  type ThemeIssue,
} from '@ds/tokens';

/**
 * The editor's unsaved changes, as edits on top of the saved brand. Each change is applied and
 * resolved straight away, so the preview and the field errors always match what Save would send.
 * The preview keeps the last theme that resolved, so a half-typed value never blanks it.
 */
export interface Draft {
  /** The brand as last saved: what the edits apply to. */
  saved: BrandInput;
  /** Path → new value, or `null` to clear an optional field. Only paths that differ from `saved`. */
  edits: ReadonlyMap<string, string | null>;
  /** The brand with the edits, when they resolve. */
  brand: BrandInput;
  /** The theme to preview: the edited one, or the last one that resolved. */
  theme: Theme;
  adjustments: readonly ContrastAdjustment[];
  /** Why the current edits do not resolve. Empty when they do. */
  issues: readonly ThemeIssue[];
}

export function createDraft(saved: BrandInput): Draft {
  const resolved = resolveTheme(saved);
  return {
    saved,
    edits: new Map(),
    brand: saved,
    theme: resolved.theme,
    adjustments: resolved.adjustments,
    issues: [],
  };
}

function withEdits(draft: Draft, edits: ReadonlyMap<string, string | null>): Draft {
  if (edits.size === 0) return createDraft(draft.saved);
  const result = applyEdits(draft.saved, toEdits(edits));
  if (!result.ok) return { ...draft, edits, issues: result.issues };
  return {
    ...draft,
    edits,
    brand: result.brand,
    theme: result.resolved.theme,
    adjustments: result.resolved.adjustments,
    issues: [],
  };
}

/** Sets a field. A value equal to the saved one drops the edit instead. */
export function setField(draft: Draft, path: string, value: string | null): Draft {
  const edits = new Map(draft.edits);
  const saved = getFieldValue(draft.saved, path);
  if ((value ?? undefined) === saved) edits.delete(path);
  else edits.set(path, value);
  return withEdits(draft, edits);
}

/** Drops the edit of one field, back to its saved value. */
export function revertField(draft: Draft, path: string): Draft {
  if (!draft.edits.has(path)) return draft;
  const edits = new Map(draft.edits);
  edits.delete(path);
  return withEdits(draft, edits);
}

export const toEdits = (edits: ReadonlyMap<string, string | null>): FieldEdit[] =>
  [...edits].map(([path, value]) => ({ path, value }));

/** The value a field shows: the edit when there is one, else the saved value. */
export function draftValue(draft: Draft, path: string): string | undefined {
  if (draft.edits.has(path)) return draft.edits.get(path) ?? undefined;
  return getFieldValue(draft.saved, path);
}

/**
 * The value in effect for a field in the previewed theme: overrides read the theme's token, and
 * an unset status seed shows the default colour the theme uses for it.
 */
export function effectiveValue(draft: Draft, path: string): FieldValue {
  const effective = fieldValue(draft.brand, draft.theme, path);
  const status = path.startsWith('seeds.') ? path.slice('seeds.'.length) : '';
  if (effective.value === undefined && status in DEFAULT_STATUS_SEEDS)
    return {
      value: DEFAULT_STATUS_SEEDS[status as keyof typeof DEFAULT_STATUS_SEEDS],
      source: 'default',
    };
  return effective;
}

/** Issues for one field, and those that belong to no field (shown above Save). */
export function issuesByField(
  issues: readonly ThemeIssue[],
  fields: readonly EditableField[],
): { byPath: Map<string, string[]>; other: ThemeIssue[] } {
  const known = new Set(fields.map((field) => field.path));
  const byPath = new Map<string, string[]>();
  const other: ThemeIssue[] = [];
  for (const issue of issues) {
    if (!known.has(issue.path)) {
      other.push(issue);
      continue;
    }
    byPath.set(issue.path, [...(byPath.get(issue.path) ?? []), issue.message]);
  }
  return { byPath, other };
}

/** CSS lengths, durations and plain numbers on one axis, to find the nearest slider step. */
export function toNumber(value: string): number | undefined {
  const match = /^(-?\d*\.?\d+)(rem|em|px|ms|s)?$/.exec(value.trim());
  if (!match) return undefined;
  const number = Number(match[1]);
  switch (match[2]) {
    case 'rem':
    case 'em':
      return number * 16;
    case 's':
      return number * 1000;
    default:
      return number;
  }
}

/**
 * The slider position for a value: its step, or the nearest step when the value is off the
 * scale (a brand's choices can produce one). `exact` says whether it sits on a step.
 */
export function stepIndex(
  steps: readonly { value: string }[],
  value: string | undefined,
): { index: number; exact: boolean } {
  if (value === undefined) return { index: 0, exact: false };
  const exact = steps.findIndex((step) => step.value === value);
  if (exact !== -1) return { index: exact, exact: true };
  const target = toNumber(value);
  if (target === undefined) return { index: 0, exact: false };
  let best = 0;
  let distance = Infinity;
  steps.forEach((step, index) => {
    const number = toNumber(step.value);
    if (number !== undefined && Math.abs(number - target) < distance) {
      distance = Math.abs(number - target);
      best = index;
    }
  });
  return { index: best, exact: false };
}

/** Fields whose label, group, path or description has every word of the query. */
export function searchFields(
  fields: readonly EditableField[],
  query: string,
): readonly EditableField[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fields;
  return fields.filter((field) => {
    const text = `${field.label} ${field.group} ${field.path} ${field.description}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/** Fields by editor group, in list order. */
export function groupFields(fields: readonly EditableField[]): [string, EditableField[]][] {
  const groups = new Map<string, EditableField[]>();
  for (const field of fields) groups.set(field.group, [...(groups.get(field.group) ?? []), field]);
  return [...groups];
}

/** Descriptions use Markdown code spans for the API's readers; the editor shows plain text. */
export const plainText = (text: string): string => text.replaceAll('`', '');
