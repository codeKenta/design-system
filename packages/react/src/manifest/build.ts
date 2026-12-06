import { z } from 'zod';
import { tabListSchema, tabPanelSchema, tabSchema } from '../components/molecules/Tabs/Tabs.schema';
import { accordionItemSchema } from '../components/organisms/Accordion/Accordion.schema';
import { dialogCloseSchema } from '../components/organisms/Dialog/Dialog.schema';
import { componentSchemas, type AtomicLayer } from '../schemas';
import { COMPOSITION, PART_PARENTS, type ManifestName, type PartName } from './composition';
import type { ComponentManifest, JsonSchema, ManifestEntry } from './types';

const PART_SCHEMAS = {
  TabList: tabListSchema,
  Tab: tabSchema,
  TabPanel: tabPanelSchema,
  AccordionItem: accordionItemSchema,
  DialogClose: dialogCloseSchema,
} as const satisfies Record<PartName, z.ZodObject>;

export const isPart = (name: string): name is PartName => Object.hasOwn(PART_PARENTS, name);
export const isKnown = (name: string): name is ManifestName => Object.hasOwn(COMPOSITION, name);

/** The props schema of a component or part. */
export function schemaOf(name: ManifestName): z.ZodObject {
  return isPart(name) ? PART_SCHEMAS[name] : componentSchemas[name].schema;
}

function layerOf(name: ManifestName): AtomicLayer {
  return isPart(name) ? componentSchemas[PART_PARENTS[name]].layer : componentSchemas[name].layer;
}

function propsJsonSchema(schema: z.ZodObject): JsonSchema {
  // The description is the entry's own; `$schema` would repeat on every entry.
  const json: JsonSchema = { ...z.toJSONSchema(schema, { io: 'input' }) };
  delete json['$schema'];
  delete json['description'];
  return json;
}

function entry(name: ManifestName): ManifestEntry {
  const spec = COMPOSITION[name];
  const schema = schemaOf(name);
  return {
    name,
    layer: layerOf(name),
    ...(isPart(name) && { partOf: PART_PARENTS[name] }),
    description: schema.description ?? '',
    props: propsJsonSchema(schema),
    children: spec.children,
    slots: 'slots' in spec ? spec.slots : {},
    icons: 'icons' in spec ? spec.icons : {},
    events: 'events' in spec ? spec.events : {},
    inTree: !('inTree' in spec),
    ...('requires' in spec && { requires: spec.requires }),
  };
}

/** Builds the manifest from the schema registry and the composition table. */
export function buildManifest(): ComponentManifest {
  const names = Object.keys(COMPOSITION) as ManifestName[];
  return {
    manifestVersion: 1,
    package: '@ds/react',
    components: Object.fromEntries(names.map((name) => [name, entry(name)])),
  };
}
