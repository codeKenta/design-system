import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { textAlign } from '../../../styles/align.css';
import { textTone } from '../../../styles/tone.css';
import { typography } from '../../../styles/typography.css';
import { headingDefaults, LEVEL_SIZE } from './Heading.props';
import type { HeadingOwnProps } from './Heading.schema';

export type HeadingProps = HeadingOwnProps &
  Omit<HTMLAttributes<HTMLHeadingElement>, 'color'> & {
    children?: ReactNode;
    ref?: Ref<HTMLHeadingElement>;
  };

/** A section heading. Level (`as`) and visual size (`size`) are set separately. */
export function Heading({
  as: Level,
  size,
  tone = headingDefaults.tone,
  align = headingDefaults.align,
  className,
  children,
  ...rest
}: HeadingProps) {
  return (
    <Level
      {...rest}
      className={cx(
        typography[size ?? LEVEL_SIZE[Level]],
        textTone[tone],
        align !== 'start' && textAlign[align],
        className,
      )}
    >
      {children}
    </Level>
  );
}
