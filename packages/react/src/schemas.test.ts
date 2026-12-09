import { z } from 'zod';
import { componentSchemas, type ComponentName } from './schemas';

type JsonProperty = { description?: string; enum?: unknown[]; anyOf?: JsonProperty[] };

/** Smallest valid props for components with required props. Others accept `{}`. */
const MINIMAL_PROPS: Partial<Record<ComponentName, Record<string, unknown>>> = {
  Avatar: { alt: 'Ada Lovelace', fallback: 'AL' },
  Breadcrumb: { label: 'Breadcrumb', items: [{ label: 'Home' }] },
  Checkbox: { label: 'Accept terms' },
  FormField: { label: 'Email' },
  RadioGroup: {
    legend: 'Delivery',
    name: 'delivery',
    options: [{ value: 'standard', label: 'Standard' }],
  },
  Select: { options: [{ value: 'se', label: 'Sweden' }] },
  Combobox: { options: [{ value: 'se', label: 'Sweden' }], emptyMessage: 'No matches' },
  ColorField: { pickerLabel: 'Pick a colour' },
  IconButton: { label: 'Close' },
  Radio: { label: 'Standard delivery' },
  Switch: { label: 'Notifications' },
  Heading: { as: 'h2' },
  Link: { href: '/' },
  Spinner: { label: 'Loading' },
  Tooltip: { content: 'Copy link' },
  Dialog: { title: 'Delete project?', closeLabel: 'Close' },
  DropdownMenu: { items: [{ value: 'edit', label: 'Edit' }, { type: 'separator' }] },
  Toast: { title: 'Changes saved' },
  Accordion: { headingAs: 'h3' },
  Header: { title: 'Northwind', navLabel: 'Main', items: [], menuLabel: 'Menu' },
  Table: { caption: 'Invoices', columns: [{ key: 'id', header: 'Invoice' }], rows: [] },
};

describe.each(Object.entries(componentSchemas))('%s schema', (name, { schema }) => {
  const json = z.toJSONSchema(schema, { io: 'input' }) as {
    description?: string;
    properties: Record<string, JsonProperty>;
  };
  const minimal = MINIMAL_PROPS[name as ComponentName] ?? {};

  it('converts to JSON Schema with a component description', () => {
    expect(json.description).toBeTruthy();
  });

  it('describes every prop', () => {
    for (const [prop, definition] of Object.entries(json.properties)) {
      expect(definition.description, prop).toBeTruthy();
    }
  });

  it('accepts its minimal props; every other prop has a default or is optional', () => {
    expect(schema.safeParse(minimal).success).toBe(true);
  });

  it('rejects values outside the allowed set', () => {
    const enumProp = Object.entries(json.properties).find(
      ([, p]) => p.enum ?? p.anyOf?.some((v) => v.enum),
    )?.[0];
    if (!enumProp) return;
    expect(schema.safeParse({ ...minimal, [enumProp]: '__not-allowed__' }).success).toBe(false);
  });
});

describe('Link schema refinements', () => {
  const { schema } = componentSchemas.Link;
  it('requires newTabHint with openInNewTab and href without asChild', () => {
    expect(schema.safeParse({ href: '/', openInNewTab: true }).success).toBe(false);
    expect(
      schema.safeParse({ href: '/', openInNewTab: true, newTabHint: 'opens in a new tab' }).success,
    ).toBe(true);
    expect(schema.safeParse({}).success).toBe(false);
    expect(schema.safeParse({ asChild: true }).success).toBe(true);
  });
});

describe('Card schema refinements', () => {
  it('requires headingAs with a title', () => {
    const { schema } = componentSchemas.Card;
    expect(schema.safeParse({ title: 'Plan' }).success).toBe(false);
    expect(schema.safeParse({ title: 'Plan', headingAs: 'h3' }).success).toBe(true);
  });
});

describe('Button schema refinements', () => {
  it('requires loadingLabel while loading', () => {
    const { schema } = componentSchemas.Button;
    expect(schema.safeParse({ loading: true }).success).toBe(false);
    expect(schema.safeParse({ loading: true, loadingLabel: 'Saving' }).success).toBe(true);
  });
});
