import type { HTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { color, orientation as orientationClass, separator } from './Separator.css';
import { separatorDefaults } from './Separator.props';
import type { SeparatorOwnProps } from './Separator.schema';

export type SeparatorProps = SeparatorOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'children'> & { ref?: Ref<HTMLDivElement> };

/** A line that separates content. Decorative by default. */
export function Separator({
  orientation = separatorDefaults.orientation,
  decorative = separatorDefaults.decorative,
  className,
  ...rest
}: SeparatorProps) {
  const a11y = decorative
    ? { role: 'none' }
    : {
        role: 'separator',
        ...(orientation === 'vertical' && { 'aria-orientation': 'vertical' as const }),
      };
  return (
    <div
      {...rest}
      {...a11y}
      className={cx(
        separator,
        orientationClass[orientation],
        color[decorative ? 'decorative' : 'semantic'],
        className,
      )}
    />
  );
}
