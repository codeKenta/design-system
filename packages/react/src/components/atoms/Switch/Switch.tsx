import type { InputHTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import * as s from '../../../styles/choice.css';
import type { SwitchOwnProps } from './Switch.schema';

export type SwitchProps = SwitchOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color' | 'children' | 'role'> & {
    ref?: Ref<HTMLInputElement>;
  };

/** Turns a setting on or off with immediate effect. A native checkbox with the switch role. */
export function Switch({ label, disabled = false, className, style, ...rest }: SwitchProps) {
  return (
    <label className={cx(s.root, className)} style={style} data-disabled={disabled || undefined}>
      <span className={cx(s.control, s.switchControl)}>
        <input {...rest} type="checkbox" role="switch" disabled={disabled} className={s.input} />
        <span className={cx(s.indicator, s.track)} aria-hidden="true">
          <span className={s.thumb} />
        </span>
      </span>
      <span className={s.labelText}>{label}</span>
    </label>
  );
}
