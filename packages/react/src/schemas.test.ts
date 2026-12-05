import { z } from 'zod';
import { componentSchemas } from './schemas';

type JsonProperty = { description?: string };

describe.each(Object.entries(componentSchemas))('%s schema', (_name, { schema }) => {
  const json = z.toJSONSchema(schema, { io: 'input' }) as {
    description?: string;
    properties: Record<string, JsonProperty>;
  };

  it('converts to JSON Schema with a component description', () => {
    expect(json.description).toBeTruthy();
  });

  it('describes every prop', () => {
    for (const [prop, definition] of Object.entries(json.properties)) {
      expect(definition.description, prop).toBeTruthy();
    }
  });

  it('accepts no props (every prop has a default or is optional)', () => {
    expect(schema.safeParse({}).success).toBe(true);
  });

  it('rejects unknown values', () => {
    const [prop] = Object.keys(json.properties);
    expect(schema.safeParse({ [prop ?? '']: '__not-allowed__' }).success).toBe(false);
  });
});
