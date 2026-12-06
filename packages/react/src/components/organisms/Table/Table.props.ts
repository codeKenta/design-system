export const TABLE_ALIGNS = ['start', 'end'] as const;
export const TABLE_DENSITIES = ['comfortable', 'compact'] as const;
export const SORT_DIRECTIONS = ['ascending', 'descending'] as const;
export type SortDirection = (typeof SORT_DIRECTIONS)[number];
export const tableDefaults = {
  density: 'comfortable',
  striped: false,
  captionVisible: true,
  defaultSortDirection: 'ascending',
} as const;
