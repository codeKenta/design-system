import { brandInputJsonSchema, brandInputSchema } from './brand.ts';
import { ember, fjord } from './brands/index.ts';

interface Node {
  description?: string;
  properties?: Record<string, Node>;
}

/** Paths of properties without a description, at every depth. */
function undescribed(node: Node, path: string[] = []): string[] {
  return Object.entries(node.properties ?? {}).flatMap(([key, child]) => [
    ...(child.description ? [] : [[...path, key].join('.')]),
    ...undescribed(child, [...path, key]),
  ]);
}

describe('brand input JSON Schema', () => {
  const json = brandInputJsonSchema() as Node;

  it('describes the brand input and every field, for a generator to read', () => {
    expect(json.description).toBeTruthy();
    expect(undescribed(json)).toEqual([]);
  });

  it('accepts the shipped brands and rejects unknown keys', () => {
    expect(brandInputSchema.safeParse(fjord).success).toBe(true);
    expect(brandInputSchema.safeParse(ember).success).toBe(true);
    expect(brandInputSchema.safeParse({ ...fjord, css: 'body{}' }).success).toBe(false);
  });
});
