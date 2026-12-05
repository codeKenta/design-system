import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { focusRing } from '../../../styles/focus.css';
import { appearance, base, squareSize } from '../Button/Button.css';
import { buttonDefaults } from '../Button/Button.props';
import { Icon } from '../Icon';
import { iconButtonDefaults } from './IconButton.props';
import type { IconButtonOwnProps } from './IconButton.schema';

export type IconButtonProps = IconButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'color' | 'children' | 'aria-label'> & {
    /** The icon, from lucide-react. */
    icon: LucideIcon;
    ref?: Ref<HTMLButtonElement>;
  };

/** A square button with only an icon. Its accessible name comes from `label`. */
export function IconButton({
  label,
  icon,
  variant = iconButtonDefaults.variant,
  tone = iconButtonDefaults.tone,
  size = buttonDefaults.size,
  type = buttonDefaults.type,
  disabled = buttonDefaults.disabled,
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-label={label}
      className={cx(base, squareSize[size], appearance[`${variant}-${tone}`], focusRing, className)}
    >
      <Icon icon={icon} size={size === 'lg' ? 'md' : 'sm'} />
    </button>
  );
}
