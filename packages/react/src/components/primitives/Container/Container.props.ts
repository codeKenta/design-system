export const CONTAINER_ELEMENTS = ['div', 'main', 'section', 'article'] as const;
export const CONTAINER_SIZES = ['sm', 'md', 'lg', 'xl', 'full'] as const;

export const containerDefaults = {
  as: 'div',
  size: 'lg',
  gutter: { base: 'md', md: 'lg' },
} as const;
