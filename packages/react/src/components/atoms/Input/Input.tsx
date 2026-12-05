import type { InputHTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { isInvalid } from '../../../internal/invalid';
import { field } from '../../../styles/field.css';
import { inputDefaults } from './Input.props';
import type { InputOwnProps } from './Input.schema';

export type InputProps = InputOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color'> & {
    ref?: Ref<HTMLInputElement>;
  };

/** A single-line text field. Needs a label: wrap it in FormField or point a Label at it. */
export function Input({
  type = inputDefaults.type,
  invalid = false,
  'aria-invalid': ariaInvalid,
  className,
  ...rest
}: InputProps) {
  return (
    <input
      {...rest}
      type={type}
      aria-invalid={isInvalid(invalid, ariaInvalid) || undefined}
      className={cx(field, className)}
    />
  );
}
