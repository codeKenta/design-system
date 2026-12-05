import type { Breakpoint } from '@ds/tokens';

/** Responsive conditions, mobile first: `base` applies everywhere, the others from a breakpoint up. */
export const CONDITIONS = ['base', 'sm', 'md', 'lg', 'xl'] as const satisfies readonly (
  'base' | Breakpoint
)[];
export type Condition = (typeof CONDITIONS)[number];

/** A single value, or values per condition: `gap={{ base: 'sm', md: 'lg' }}`. */
export type Responsive<T> = T | Partial<Record<Condition, T>>;
