import type { ElementType, ReactNode } from 'react';
import type { LayoutElementProps } from '../../../elements';
import { cx } from '../../../internal/cx';
import { sprinkles } from '../../../styles/sprinkles.css';
import { boxDefaults } from './Box.props';
import type { BoxOwnProps } from './Box.schema';

export type BoxProps = BoxOwnProps & LayoutElementProps & { children?: ReactNode };

/** The base layout element: padding, surface, corners, border and shadow, all from tokens. */
export function Box({
  as = boxDefaults.as,
  padding,
  paddingInline,
  paddingBlock,
  background = boxDefaults.background,
  radius = boxDefaults.radius,
  border = boxDefaults.border,
  shadow = boxDefaults.shadow,
  className,
  children,
  ...rest
}: BoxProps) {
  const Element = as as ElementType;
  const classes = sprinkles({
    ...(padding !== undefined && { padding }),
    ...(paddingInline !== undefined && { paddingInline }),
    ...(paddingBlock !== undefined && { paddingBlock }),
    ...(background !== 'none' && { background }),
    ...(radius !== 'none' && { borderRadius: radius }),
    ...(border !== 'none' && { border }),
    ...(shadow !== 'none' && { boxShadow: shadow }),
  });
  return (
    <Element {...rest} className={cx(classes, className)}>
      {children}
    </Element>
  );
}
