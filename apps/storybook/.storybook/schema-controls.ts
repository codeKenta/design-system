import type { ArgTypes } from '@storybook/react-vite';
import { z } from 'zod';

interface JsonSchema {
  type?: string;
  enum?: (string | number | boolean)[];
  anyOf?: JsonSchema[];
  default?: unknown;
  description?: string;
  minimum?: number;
  maximum?: number;
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: string[];
}

/** `{ value: string; label: string; disabled?: boolean }`, from an object schema. */
function objectSummary(schema: JsonSchema): string {
  const fields = Object.entries(schema.properties ?? {}).map(
    ([key, field]) =>
      `${key}${schema.required?.includes(key) ? '' : '?'}: ${field.type ?? 'unknown'}`,
  );
  return `{ ${fields.join('; ')} }`;
}

const quote = (value: unknown) => (typeof value === 'string' ? `'${value}'` : String(value));

/**
 * Storybook `args` (schema defaults) and `argTypes` (control, options, description, type and
 * default) for every prop in a component's props schema. Stories add only the props a schema
 * cannot describe, such as `children` and event handlers.
 */
export function controlsFromSchema(schema: z.ZodObject): {
  args: Record<string, unknown>;
  argTypes: ArgTypes;
} {
  const json = z.toJSONSchema(schema, { io: 'input' }) as {
    properties?: Record<string, JsonSchema>;
  };
  const args: Record<string, unknown> = {};
  const argTypes: ArgTypes = {};

  for (const [name, prop] of Object.entries(json.properties ?? {})) {
    const variants = prop.anyOf ?? [prop];
    const value = variants.find((v) => v.type !== 'object') ?? prop;
    const responsive = variants.some((v) => v.type === 'object');

    let summary: string;
    let control: ArgTypes[string]['control'];
    let options: (string | number | boolean)[] | undefined;
    if (value.enum) {
      options = value.enum;
      summary = value.enum.map(quote).join(' | ');
      control = { type: value.enum.length <= 4 ? 'radio' : 'select' };
    } else if (value.type === 'array') {
      summary = value.items?.type === 'object' ? `${objectSummary(value.items)}[]` : 'array';
      control = { type: 'object' };
    } else if (value.type === 'object' && !responsive) {
      summary = objectSummary(value);
      control = { type: 'object' };
    } else if (value.type === 'boolean') {
      summary = 'boolean';
      control = { type: 'boolean' };
    } else if (value.type === 'integer' || value.type === 'number') {
      summary =
        value.minimum !== undefined && value.maximum !== undefined
          ? `${String(value.minimum)}–${String(value.maximum)}`
          : 'number';
      control = {
        type: 'number',
        ...(value.minimum !== undefined && { min: value.minimum }),
        ...(value.maximum !== undefined && { max: value.maximum }),
        step: 1,
      };
    } else {
      summary = 'string';
      control = { type: 'text' };
    }

    argTypes[name] = {
      control,
      ...(options && { options }),
      ...(prop.description !== undefined && { description: prop.description }),
      table: {
        type: { summary: responsive ? `Responsive<${summary}>` : summary },
        ...(prop.default !== undefined && {
          defaultValue: { summary: JSON.stringify(prop.default) },
        }),
      },
    };
    if (prop.default !== undefined) args[name] = prop.default;
  }
  return { args, argTypes };
}
