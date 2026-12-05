import type { LucideIcon } from 'lucide-react';
import { Slot } from 'radix-ui';
import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { focusRing } from '../../../styles/focus.css';
import { Icon } from '../Icon';
import { Spinner } from '../Spinner';
import { appearance, base, fullWidth as fullWidthClass, size as sizeClass } from './Button.css';
import { buttonDefaults } from './Button.props';
import type { ButtonOwnProps } from './Button.schema';

type Loading =
  | { loading?: false; loadingLabel?: string }
  | { loading: true; /** Announced while loading, e.g. "Saving". */ loadingLabel: string };

export type ButtonProps = Omit<ButtonOwnProps, 'loading' | 'loadingLabel'> &
  Loading &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'color'> & {
    /** Icon before the text, from lucide-react. Decorative. */
    iconStart?: LucideIcon;
    /** Icon after the text, from lucide-react. Decorative. */
    iconEnd?: LucideIcon;
    children: ReactNode;
    ref?: Ref<HTMLButtonElement>;
  };

/** Triggers an action. For navigation use Link, or Button with `asChild` around a link. */
export function Button({
  variant = buttonDefaults.variant,
  tone = buttonDefaults.tone,
  size = buttonDefaults.size,
  type = buttonDefaults.type,
  disabled = buttonDefaults.disabled,
  loading = buttonDefaults.loading,
  loadingLabel,
  fullWidth = buttonDefaults.fullWidth,
  asChild = buttonDefaults.asChild,
  iconStart,
  iconEnd,
  className,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const classes = cx(
    base,
    sizeClass[size],
    appearance[`${variant}-${tone}`],
    focusRing,
    fullWidth && fullWidthClass,
    className,
  );

  // Loading keeps focus on the button (a disabled button would drop it) but ignores clicks.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const startSlot = loading ? (
    <Spinner label={loadingLabel ?? ''} size="sm" tone="inherit" />
  ) : (
    iconStart && <Icon icon={iconStart} />
  );
  const endSlot = iconEnd && <Icon icon={iconEnd} />;

  if (asChild) {
    return (
      // Slot looks for Slottable among its direct children, so no fragment here.
      <Slot.Root {...rest} className={classes}>
        {startSlot}
        <Slot.Slottable>{children}</Slot.Slottable>
        {endSlot}
      </Slot.Root>
    );
  }
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={classes}
    >
      {startSlot}
      {children}
      {endSlot}
    </button>
  );
}
