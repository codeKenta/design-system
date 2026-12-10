'use client';

import { useState, type InputHTMLAttributes, type Ref } from 'react';
import { cx } from '../../../internal/cx';
import { isInvalid } from '../../../internal/invalid';
import { fill, range, root, value as valueClass } from './Slider.css';
import { sliderDefaults } from './Slider.props';
import type { SliderOwnProps } from './Slider.schema';

/** `var(--name)` → `--name`, to set a vanilla-extract variable inline. */
const cssVarProperty = (variable: string) => variable.slice(4, -1);

export type SliderProps = SliderOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'size' | 'children'
  > & {
    /** Current value (controlled). */
    value?: number;
    /** Called with the new value while the slider moves. */
    onValueChange?: (value: number) => void;
    /** The value in words, shown and read out (`aria-valuetext`), e.g. `(v) => \`${v} px\``. */
    valueText?: (value: number) => string;
    ref?: Ref<HTMLInputElement>;
  };

/**
 * Choose a number from a range by dragging, clicking or with the arrow keys. A native range
 * input, so keyboard, touch, screen readers and forms work as the browser makes them. Needs a
 * label: wrap it in FormField or point a Label at it.
 */
export function Slider({
  min = sliderDefaults.min,
  max = sliderDefaults.max,
  step = sliderDefaults.step,
  value,
  defaultValue,
  onValueChange,
  valueText,
  showValue = sliderDefaults.showValue,
  invalid = false,
  'aria-invalid': ariaInvalid,
  className,
  style,
  ...rest
}: SliderProps) {
  const [own, setOwn] = useState(defaultValue ?? min);
  const current = Math.min(max, Math.max(min, value ?? own));
  const text = valueText ? valueText(current) : String(current);
  const percent = max > min ? ((current - min) / (max - min)) * 100 : 0;
  return (
    <span className={root} style={style}>
      <input
        {...rest}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        aria-valuetext={valueText ? text : undefined}
        aria-invalid={isInvalid(invalid, ariaInvalid) || undefined}
        className={cx(range, className)}
        style={{ [cssVarProperty(fill)]: `${String(percent)}%` }}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (value === undefined) setOwn(next);
          onValueChange?.(next);
        }}
      />
      {showValue && (
        <output className={valueClass} aria-hidden="true">
          {text}
        </output>
      )}
    </span>
  );
}
