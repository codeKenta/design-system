export const GRID_MAX_COLUMNS = 12;
export type GridColumnCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export const gridDefaults = { as: 'div', columns: 1, gap: 'md' } as const;
