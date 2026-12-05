export const INLINE_ALIGN = ['center', 'start', 'end', 'baseline', 'stretch'] as const;
export const INLINE_JUSTIFY = ['start', 'center', 'end', 'between'] as const;

export const inlineDefaults = {
  as: 'div',
  gap: 'sm',
  align: 'center',
  justify: 'start',
  wrap: true,
} as const;
