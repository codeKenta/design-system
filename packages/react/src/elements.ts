import type { HTMLAttributes, Ref } from 'react';

/** Element choices for layout components. Pick the one that matches the content's meaning. */
export const LAYOUT_ELEMENTS = [
  'div',
  'section',
  'article',
  'aside',
  'header',
  'footer',
  'main',
  'nav',
  'ul',
  'ol',
  'li',
  'span',
  'form',
] as const;
export type LayoutElement = (typeof LAYOUT_ELEMENTS)[number];

/** Native attributes for layout components (`color` is excluded: colour comes from tokens). */
export type LayoutElementProps = Omit<HTMLAttributes<HTMLElement>, 'color'> & {
  ref?: Ref<HTMLElement>;
};
