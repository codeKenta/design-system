import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { visuallyHidden } from './VisuallyHidden.css';
import { visuallyHiddenDefaults } from './VisuallyHidden.props';
import type { VisuallyHiddenOwnProps } from './VisuallyHidden.schema';

export type VisuallyHiddenProps = VisuallyHiddenOwnProps & {
  /** Content announced by screen readers but not shown on screen. */
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children'>;

/** Hides content visually while keeping it available to assistive technology. */
export function VisuallyHidden({
  as = visuallyHiddenDefaults.as,
  className,
  children,
  ...rest
}: VisuallyHiddenProps) {
  const Element = as as ElementType;
  return (
    <Element {...rest} className={className ? `${visuallyHidden} ${className}` : visuallyHidden}>
      {children}
    </Element>
  );
}
