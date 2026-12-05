import type { ElementType, ReactNode } from 'react';
import type { LayoutElementProps } from '../../../elements';
import { cx } from '../../../internal/cx';
import { sprinkles } from '../../../styles/sprinkles.css';
import { container, size as sizeClass } from './Container.css';
import { containerDefaults } from './Container.props';
import type { ContainerOwnProps } from './Container.schema';

export type ContainerProps = ContainerOwnProps & LayoutElementProps & { children?: ReactNode };

/**
 * Centres content with a maximum width and side gutters. It is also a size container, so children
 * can adapt with container queries.
 */
export function Container({
  as = containerDefaults.as,
  size = containerDefaults.size,
  gutter = containerDefaults.gutter,
  className,
  children,
  ...rest
}: ContainerProps) {
  const Element = as as ElementType;
  return (
    <Element
      {...rest}
      className={cx(container, sizeClass[size], sprinkles({ paddingInline: gutter }), className)}
    >
      {children}
    </Element>
  );
}
