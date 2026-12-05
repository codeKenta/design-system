import type { Condition, Responsive } from '../responsive';

const isPerCondition = <T>(value: Responsive<T>): value is Partial<Record<Condition, T>> =>
  typeof value === 'object' && value !== null;

/** Maps a responsive value (single or per condition) through `fn`. */
export function mapResponsive<T, U>(
  value: Responsive<T> | undefined,
  fn: (v: T) => U,
): Responsive<U> | undefined {
  if (value === undefined) return undefined;
  if (!isPerCondition(value)) return fn(value);
  const out: Partial<Record<Condition, U>> = {};
  for (const [condition, v] of Object.entries(value) as [Condition, T][]) out[condition] = fn(v);
  return out;
}
