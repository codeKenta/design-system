'use client';

import { Check, Minus } from 'lucide-react';
import type { InputHTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { mergeRefs } from '../../../internal/mergeRefs';
import * as s from '../../../styles/choice.css';
import type { CheckboxOwnProps } from './Checkbox.schema';

export type CheckboxProps = CheckboxOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color' | 'children'> & {
    ref?: Ref<HTMLInputElement>;
  };

/** A checkbox with its label. A native input, so it works in forms without JavaScript. */
export function Checkbox({
  label,
  indeterminate = false,
  invalid = false,
  disabled = false,
  className,
  style,
  ref,
  ...rest
}: CheckboxProps) {
  // `indeterminate` exists only as a DOM property, not as an attribute.
  const setIndeterminate = (element: HTMLInputElement | null) => {
    if (element) element.indeterminate = indeterminate;
  };
  return (
    <label className={cx(s.root, className)} style={style} data-disabled={disabled || undefined}>
      <span className={s.control}>
        <input
          {...rest}
          ref={mergeRefs(ref, setIndeterminate)}
          type="checkbox"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={s.input}
        />
        <span className={cx(s.indicator, s.box)} aria-hidden="true">
          <Check className={cx(s.mark, s.checkMark)} strokeWidth={3} />
          <Minus className={cx(s.mark, s.dashMark)} strokeWidth={3} />
        </span>
      </span>
      <span className={s.labelText}>{label}</span>
    </label>
  );
}
