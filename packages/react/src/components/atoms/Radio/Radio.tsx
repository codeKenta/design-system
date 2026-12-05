import type { InputHTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import * as s from '../../../styles/choice.css';
import type { RadioOwnProps } from './Radio.schema';

export type RadioProps = RadioOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color' | 'children'> & {
    ref?: Ref<HTMLInputElement>;
  };

/** One option of a set; radios with the same `name` form a group. */
export function Radio({
  label,
  invalid = false,
  disabled = false,
  className,
  style,
  ...rest
}: RadioProps) {
  return (
    <label className={cx(s.root, className)} style={style} data-disabled={disabled || undefined}>
      <span className={s.control}>
        <input
          {...rest}
          type="radio"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={s.input}
        />
        <span className={cx(s.indicator, s.circle)} aria-hidden="true">
          <span className={s.dot} />
        </span>
      </span>
      <span className={s.labelText}>{label}</span>
    </label>
  );
}
