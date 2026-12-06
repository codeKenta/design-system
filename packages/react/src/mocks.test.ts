import { componentManifest } from './manifest';
import type { JsonSchema } from './manifest';
import { componentMocks } from './mocks';

/** String props that identify or wire things rather than show copy. */
const NOT_COPY = new Set([
  'id',
  'name',
  'value',
  'defaultValue',
  'href',
  'homeHref',
  'htmlFor',
  'autoComplete',
  'rowKey',
  'key',
  'defaultSortKey',
  'src',
]);

/** Paths of the free-text string props in a props schema, e.g. `label` or `options[].label`. */
function copyPaths(schema: JsonSchema | undefined, path = ''): string[] {
  if (!schema || typeof schema !== 'object') return [];
  const s = schema as Record<string, unknown>;
  const out: string[] = [];
  if (s.type === 'string' && !('enum' in s) && !('const' in s) && path) out.push(path);
  for (const [key, child] of Object.entries((s.properties ?? {}) as Record<string, JsonSchema>)) {
    if (!NOT_COPY.has(key)) out.push(...copyPaths(child, path ? `${path}.${key}` : key));
  }
  if (s.items) out.push(...copyPaths(s.items as JsonSchema, `${path}[]`));
  for (const k of ['anyOf', 'oneOf', 'allOf'])
    for (const sub of (s[k] ?? []) as JsonSchema[]) out.push(...copyPaths(sub, path));
  return [...new Set(out)];
}

/** Every text prop a component shows: string props, plus `children` when it takes text. */
function textProps(name: string): string[] {
  const entry = componentManifest.components[name];
  if (!entry) return [];
  const paths = copyPaths(entry.props);
  const { children } = entry;
  const textChildren =
    children.kind === 'text' ||
    (children.kind === 'nodes' && children.text && entry.layer !== 'primitives');
  return textChildren ? [...paths, 'children'] : paths;
}

/** The strings at a path; `[]` steps into every item of an array. */
function valuesAt(value: unknown, path: string): unknown[] {
  const [head = '', ...rest] = path.split('.');
  const isArray = head.endsWith('[]');
  const key = isArray ? head.slice(0, -2) : head;
  const next = (value as Record<string, unknown> | undefined)?.[key];
  const items = isArray ? (Array.isArray(next) ? next : []) : [next];
  return rest.length === 0 ? items : items.flatMap((item) => valuesAt(item, rest.join('.')));
}

const names = Object.keys(componentManifest.components);
const mocks = componentMocks as Record<string, Record<string, unknown> | undefined>;

describe('component mocks', () => {
  it.each(names.filter((n) => textProps(n).length > 0))(
    '%s has placeholder copy for every text prop',
    (name) => {
      const mock = mocks[name];
      expect(mock, `${name} has text props but no ${name}.mock.ts entry`).toBeDefined();
      for (const path of textProps(name)) {
        const strings = valuesAt(mock, path).filter((v) => typeof v === 'string' && v.trim());
        expect(strings.length, `${name}.mock.ts is missing copy for \`${path}\``).toBeGreaterThan(
          0,
        );
      }
    },
  );

  it.each(names.filter((n) => mocks[n]))('%s mock is valid props for its schema', (name) => {
    const mock = mocks[name] ?? {};
    // Children are not in the schema; the other keys must be known props.
    const known = Object.keys(
      (componentManifest.components[name]?.props as { properties?: object }).properties ?? {},
    );
    for (const key of Object.keys(mock).filter((k) => k !== 'children'))
      expect(known).toContain(key);
    expect(JSON.parse(JSON.stringify(mock))).toEqual(mock);
  });

  it('has no mocks for unknown components', () => {
    for (const name of Object.keys(componentMocks)) expect(names).toContain(name);
  });
});
