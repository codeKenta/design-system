import { z } from 'zod';
import { blockSchemas, type BlockGroup, type BlockName, type Suite } from './schemas';

export type JsonSchema = Record<string, unknown>;

export interface BlockManifestEntry {
  name: BlockName;
  suite: Suite;
  group: BlockGroup;
  description: string;
  /** Props as JSON Schema (input side: defaults are optional). Blocks take no children. */
  props: JsonSchema;
}

export interface BlockManifest {
  manifestVersion: 1;
  package: '@ds/blocks';
  blocks: Record<BlockName, BlockManifestEntry>;
}

function entry(name: BlockName): BlockManifestEntry {
  const { suite, group, schema } = blockSchemas[name];
  const props: JsonSchema = { ...z.toJSONSchema(schema, { io: 'input' }) };
  delete props['$schema'];
  delete props['description'];
  return { name, suite, group, description: schema.description ?? '', props };
}

/**
 * Every block as data: suite, group, description and props as JSON Schema. A page is a list of
 * blocks, each `{ block, props }`; a generative tool picks blocks from here. Also shipped as
 * `@ds/blocks/manifest.json`.
 */
export const blockManifest: BlockManifest = {
  manifestVersion: 1,
  package: '@ds/blocks',
  blocks: Object.fromEntries(
    (Object.keys(blockSchemas) as BlockName[]).map((name) => [name, entry(name)]),
  ) as Record<BlockName, BlockManifestEntry>,
};
