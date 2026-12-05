export const ICON_SIZES = ['inherit', 'sm', 'md', 'lg'] as const;
export type IconSize = (typeof ICON_SIZES)[number];

export const iconDefaults = { size: 'inherit', tone: 'inherit' } as const;
