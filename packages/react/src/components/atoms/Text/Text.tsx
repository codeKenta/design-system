import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { textAlign } from '../../../styles/align.css';
import { textTone } from '../../../styles/tone.css';
import { typography } from '../../../styles/typography.css';
import { textDefaults } from './Text.props';
import type { TextOwnProps } from './Text.schema';

export type TextProps = TextOwnProps &
  Omit<HTMLAttributes<HTMLElement>, 'color'> & { children?: ReactNode; ref?: Ref<HTMLElement> };

/** Body text in one of the typography roles. For headings use Heading. */
export function Text({
  as = textDefaults.as,
  variant = textDefaults.variant,
  tone = textDefaults.tone,
  align = textDefaults.align,
  className,
  children,
  ...rest
}: TextProps) {
  const Element = as as ElementType;
  return (
    <Element
      {...rest}
      className={cx(
        typography[variant],
        textTone[tone],
        align !== 'start' && textAlign[align],
        className,
      )}
    >
      {children}
    </Element>
  );
}
