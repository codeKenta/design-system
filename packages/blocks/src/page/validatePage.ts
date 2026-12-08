import { z } from 'zod';
import { blockSchemas, type BlockName } from '../schemas';
import { MAX_PAGE_BLOCKS, type PageIssue, type PageValidation } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isBlockName = (name: unknown): name is BlockName =>
  typeof name === 'string' && Object.hasOwn(blockSchemas, name);

const BLOCK_NAMES = Object.keys(blockSchemas).join(', ');
const NODE_KEYS = new Set(['block', 'props', 'key']);

const strictSchemas = new Map<BlockName, z.ZodObject>();
function strictSchemaOf(name: BlockName): z.ZodObject {
  let schema = strictSchemas.get(name);
  if (!schema) {
    schema = z.strictObject(blockSchemas[name].schema.shape);
    strictSchemas.set(name, schema);
  }
  return schema;
}

/**
 * Checks a page (`{ blocks: [{ block, props, key? }] }`) against the block manifest: known block
 * names, props that match each block's schema (unknown props are errors), unique keys and at most
 * one `h1`. Issue messages are written to be sent back to a model so it can correct its output.
 */
export function validatePage(page: unknown): PageValidation {
  const issues: PageIssue[] = [];
  const report = (path: string, message: string) => issues.push({ path, message });

  if (!isRecord(page) || !Array.isArray(page.blocks)) {
    report(
      '$',
      'A page must be an object with a `blocks` array: { "blocks": [{ "block": …, "props": … }] }.',
    );
    return { valid: false, issues };
  }
  for (const key of Object.keys(page))
    if (key !== 'blocks') report(`$.${key}`, `Unknown key "${key}". A page has only \`blocks\`.`);
  if (page.blocks.length === 0) report('$.blocks', 'A page needs at least one block.');
  if (page.blocks.length > MAX_PAGE_BLOCKS)
    report('$.blocks', `A page has at most ${String(MAX_PAGE_BLOCKS)} blocks.`);

  const keys = new Set<string>();
  const h1s: string[] = [];
  page.blocks.forEach((node: unknown, index) => {
    const path = `$.blocks[${String(index)}]`;
    if (!isRecord(node)) {
      report(path, 'A block must be an object: { "block": "HeroSplit", "props": { … } }.');
      return;
    }
    for (const key of Object.keys(node))
      if (!NODE_KEYS.has(key))
        report(
          `${path}.${key}`,
          `Unknown key "${key}". A block has \`block\`, \`props\` and \`key\`.`,
        );
    if (node.key !== undefined) {
      if (typeof node.key !== 'string' || node.key === '')
        report(`${path}.key`, 'A key must be a non-empty string.');
      else if (keys.has(node.key)) report(`${path}.key`, `Duplicate key "${node.key}".`);
      else keys.add(node.key);
    }
    if (!isBlockName(node.block)) {
      report(
        `${path}.block`,
        `Unknown block ${JSON.stringify(node.block)}. Use one of: ${BLOCK_NAMES}.`,
      );
      return;
    }
    const props = node.props ?? {};
    if (!isRecord(props)) {
      report(`${path}.props`, 'Props must be an object.');
      return;
    }
    // Count h1s even when other props are invalid, so all issues come back in one pass.
    const shape: Record<string, z.ZodType | undefined> = blockSchemas[node.block].schema.shape;
    const headingAs = shape.headingAs?.safeParse(props.headingAs);
    if (headingAs?.success && headingAs.data === 'h1') h1s.push(path);
    const result = strictSchemaOf(node.block).safeParse(props);
    if (!result.success) {
      for (const issue of result.error.issues)
        report([`${path}.props`, ...issue.path.map(String)].join('.'), issue.message);
    }
  });

  for (const path of h1s.slice(1))
    report(
      `${path}.props.headingAs`,
      'A page has one h1, and an earlier block already uses it. Set "headingAs": "h2".',
    );

  return { valid: issues.length === 0, issues };
}
