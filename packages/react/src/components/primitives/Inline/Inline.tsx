import type { ElementType, ReactNode } from 'react';
import type { LayoutElementProps } from '../../../elements';
import { cx } from '../../../internal/cx';
import { sprinkles } from '../../../styles/sprinkles.css';
import { inline, wrap as wrapClass } from './Inline.css';
import { inlineDefaults } from './Inline.props';
import type { InlineOwnProps } from './Inline.schema';

export type InlineProps = InlineOwnProps & LayoutElementProps & { children?: ReactNode };

/** Arranges items in a row with consistent space, wrapping when there is no room. */
export function Inline({
  as = inlineDefaults.as,
  gap = inlineDefaults.gap,
  align = inlineDefaults.align,
  justify = inlineDefaults.justify,
  wrap = inlineDefaults.wrap,
  className,
  children,
  ...rest
}: InlineProps) {
  const Element = as as ElementType;
  return (
    <Element
      {...rest}
      className={cx(
        inline,
        wrapClass[wrap ? 'true' : 'false'],
        sprinkles({ gap, alignItems: align, justifyContent: justify }),
        className,
      )}
    >
      {children}
    </Element>
  );
}
