import { blockMocks } from '../mocks';
import type { Page, PageBlock } from './types';
import { isBlockName } from './validatePage';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** For an array item, prefer mock items of the same `type` (e.g. a rich-text heading). */
function mockItemFor(item: unknown, mock: readonly unknown[], index: number): unknown {
  const type = isRecord(item) ? item.type : undefined;
  const sameType = type === undefined ? [] : mock.filter((m) => isRecord(m) && m.type === type);
  const pool = sameType.length > 0 ? sameType : mock;
  return pool[index % pool.length];
}

/**
 * Fills what `value` leaves out from `mock`: missing keys, and the fields of each array item from
 * the mock's items in turn. Given values always win.
 */
export function fillFromMock(value: unknown, mock: unknown): unknown {
  if (value === undefined) return structuredClone(mock);
  if (isRecord(value) && isRecord(mock)) {
    const out: Record<string, unknown> = { ...value };
    for (const [key, mockValue] of Object.entries(mock))
      out[key] = fillFromMock(value[key], mockValue);
    return out;
  }
  if (Array.isArray(value) && Array.isArray(mock) && mock.length > 0)
    return value.map((item, index) => fillFromMock(item, mockItemFor(item, mock, index)));
  return value;
}

/**
 * A page with every block's missing copy and images taken from its mock: preview a generated
 * layout before it has copy. A block given as `{ "block": "FeatureCards" }` shows the mock as is;
 * `{ "block": "FeatureCards", "props": { "cards": [{}, {}, {}, {}] } }` shows four mock cards.
 */
export function withPlaceholders(page: Page): Page {
  return {
    ...page,
    blocks: page.blocks.map((node: PageBlock) =>
      isBlockName(node.block)
        ? {
            ...node,
            props: fillFromMock(node.props ?? {}, blockMocks[node.block]) as Record<
              string,
              unknown
            >,
          }
        : node,
    ),
  };
}
