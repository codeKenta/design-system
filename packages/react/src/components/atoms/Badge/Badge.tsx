import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { badge, tones } from './Badge.css';
import { badgeDefaults } from './Badge.props';
import type { BadgeOwnProps } from './Badge.schema';

export type BadgeProps = BadgeOwnProps &
  Omit<HTMLAttributes<HTMLSpanElement>, 'color'> & {
    /** Label text. It must state the meaning; colour alone is not enough. */
    children: ReactNode;
    ref?: Ref<HTMLSpanElement>;
  };

/** A short status or category label. Not interactive. */
export function Badge({
  tone = badgeDefaults.tone,
  variant = badgeDefaults.variant,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span {...rest} className={cx(badge, tones[`${tone}-${variant}`], className)}>
      {children}
    </span>
  );
}
