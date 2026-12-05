export const TEXT_ELEMENTS = [
  'p',
  'span',
  'div',
  'strong',
  'em',
  'small',
  'li',
  'figcaption',
] as const;
export const TEXT_VARIANTS = ['body', 'bodySm', 'label', 'caption', 'code'] as const;

export const textDefaults = { as: 'p', variant: 'body', tone: 'inherit', align: 'start' } as const;
