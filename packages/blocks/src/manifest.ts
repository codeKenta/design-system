import { z } from 'zod';
import { MAX_PAGE_BLOCKS } from './page/types';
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

/** How blocks are put together into a page, for a model writing one. */
export interface PageFormat {
  description: string;
  example: { blocks: { block: BlockName; props: Record<string, unknown> }[] };
  maxBlocks: number;
}

export interface BlockManifest {
  manifestVersion: 1;
  package: '@ds/blocks';
  page: PageFormat;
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
  page: {
    description:
      'A page is { "blocks": [ { "block": <name>, "props": { … }, "key"?: <string> } ] }, stacked top to bottom. Props follow each block\'s schema below; unknown props are errors. Use one h1 per page (usually the first hero); set "headingAs": "h2" on later heroes. Use spaceBefore/spaceAfter "none" to join a SectionHeading to the block after it, and alternate FeatureSplit mediaPosition.',
    example: {
      blocks: [
        {
          block: 'HeroSplit',
          props: {
            heading: 'Furniture made to last',
            image: { src: '/hero.jpg', alt: 'An oak chair' },
          },
        },
        {
          block: 'FeatureCards',
          props: {
            heading: 'Why choose us',
            cards: [{ heading: 'Solid wood' }, { heading: 'Repairs for life' }],
          },
        },
      ],
    },
    maxBlocks: MAX_PAGE_BLOCKS,
  },
  blocks: Object.fromEntries(
    (Object.keys(blockSchemas) as BlockName[]).map((name) => [name, entry(name)]),
  ) as Record<BlockName, BlockManifestEntry>,
};
