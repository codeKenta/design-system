import type { ElementType, ReactNode } from 'react';
import type { LayoutElementProps } from '../../../elements';
import { cx } from '../../../internal/cx';
import { sprinkles } from '../../../styles/sprinkles.css';
import { stack } from './Stack.css';
import { stackDefaults } from './Stack.props';
import type { StackOwnProps } from './Stack.schema';

export type StackProps = StackOwnProps & LayoutElementProps & { children?: ReactNode };

/** Arranges items vertically with consistent space between them. */
export function Stack({
  as = stackDefaults.as,
  gap = stackDefaults.gap,
  align = stackDefaults.align,
  justify = stackDefaults.justify,
  className,
  children,
  ...rest
}: StackProps) {
  const Element = as as ElementType;
  return (
    <Element
      {...rest}
      className={cx(
        stack,
        sprinkles({ gap, alignItems: align, justifyContent: justify }),
        className,
      )}
    >
      {children}
    </Element>
  );
}
