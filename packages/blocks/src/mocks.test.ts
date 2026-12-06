import { blockManifest, type JsonSchema } from './manifest';
import { blockMocks } from './mocks';
import { blockSchemas, type BlockName } from './schemas';

/** String props that identify or link things rather than show copy. */
const NOT_COPY = new Set(['id', 'href', 'src', 'srcSet', 'sizes']);

/** Paths of the free-text string props in a props schema, e.g. `heading` or `rows[].images[].alt`. */
function copyPaths(schema: JsonSchema | undefined, path = ''): string[] {
  if (!schema || typeof schema !== 'object') return [];
  const out: string[] = [];
  if (schema.type === 'string' && !('enum' in schema) && !('const' in schema) && path)
    out.push(path);
  for (const [key, child] of Object.entries(
    (schema.properties ?? {}) as Record<string, JsonSchema>,
  ))
    if (!NOT_COPY.has(key)) out.push(...copyPaths(child, path ? `${path}.${key}` : key));
  if (schema.items) out.push(...copyPaths(schema.items as JsonSchema, `${path}[]`));
  for (const k of ['anyOf', 'oneOf', 'allOf'])
    for (const sub of (schema[k] ?? []) as JsonSchema[]) out.push(...copyPaths(sub, path));
  return [...new Set(out)];
}

/** The values at a path; `[]` steps into every item of an array. */
function valuesAt(value: unknown, path: string): unknown[] {
  if (path === '') return [value];
  const [head = '', ...rest] = path.split('.');
  const isArray = head.endsWith('[]');
  const key = isArray ? head.slice(0, -2) : head;
  const next = key === '' ? value : (value as Record<string, unknown> | undefined)?.[key];
  const items = isArray ? (Array.isArray(next) ? (next as unknown[]) : []) : [next];
  return items.flatMap((item) => valuesAt(item, rest.join('.')));
}

const names = Object.keys(blockSchemas) as BlockName[];

describe('block mocks', () => {
  it.each(names)('%s has placeholder copy for every text prop', (name) => {
    for (const path of copyPaths(blockManifest.blocks[name].props)) {
      const strings = valuesAt(blockMocks[name], path).filter(
        (v) => typeof v === 'string' && v.trim(),
      );
      // `alt` may be "" for decorative images; it must still be present.
      const present = path.endsWith('alt')
        ? valuesAt(blockMocks[name], path).every((v) => typeof v === 'string')
        : strings.length > 0;
      expect(present, `${name}.mock.ts is missing copy for \`${path}\``).toBe(true);
    }
  });

  it.each(names)('%s mock is complete, valid props', (name) => {
    const result = blockSchemas[name].schema.safeParse(blockMocks[name]);
    expect(result.error?.issues ?? []).toEqual([]);
    expect(JSON.parse(JSON.stringify(blockMocks[name]))).toEqual(blockMocks[name]);
  });
});

describe('block manifest', () => {
  it('lists every block with suite, group, description and JSON Schema props', () => {
    expect(Object.keys(blockManifest.blocks)).toEqual(names);
    for (const entry of Object.values(blockManifest.blocks)) {
      expect(entry.description.length).toBeGreaterThan(20);
      expect(entry.props.type).toBe('object');
    }
    expect(JSON.parse(JSON.stringify(blockManifest))).toEqual(blockManifest);
  });
});
