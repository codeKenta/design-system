import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { visuallyHidden } from './VisuallyHidden.css';

export type VisuallyHiddenProps = {
  /** Content announced by screen readers but not shown on screen. */
  children: ReactNode;
  /** Element to render. Use `div` when wrapping block content. */
  as?: 'span' | 'div';
} & Omit<ComponentPropsWithoutRef<'span'>, 'children'>;

/** Hides content visually while keeping it available to assistive technology. */
export function VisuallyHidden({ as = 'span', className, children, ...rest }: VisuallyHiddenProps) {
  const Element: ElementType = as;
  return (
    <Element {...rest} className={className ? `${visuallyHidden} ${className}` : visuallyHidden}>
      {children}
    </Element>
  );
}
