'use client';

import { useState, type InputHTMLAttributes, type Ref } from 'react';
import { cx } from '../../../internal/cx';
import { isInvalid } from '../../../internal/invalid';
import { field } from '../../../styles/field.css';
import { root, swatch, text as textClass } from './ColorField.css';
import type { ColorFieldOwnProps } from './ColorField.schema';
import { normalizeHex } from './color';

const FALLBACK = '#000000';

export type ColorFieldProps = ColorFieldOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'value' | 'defaultValue' | 'onChange' | 'size' | 'color' | 'children'
  > & {
    /** Current colour as `#rrggbb` (controlled). */
    value?: string;
    /** Called with a valid lower-case `#rrggbb` when the colour changes. */
    onValueChange?: (value: string) => void;
    ref?: Ref<HTMLInputElement>;
  };

/**
 * A colour as hex: a swatch that opens the browser's colour picker, beside a text field for
 * typing or pasting a hex value. `onValueChange` only ever gets a valid `#rrggbb`. FormField
 * labels the text field; the swatch is named by `pickerLabel`.
 */
export function ColorField({
  pickerLabel,
  value,
  defaultValue,
  onValueChange,
  invalid = false,
  'aria-invalid': ariaInvalid,
  disabled = false,
  className,
  style,
  ...rest
}: ColorFieldProps) {
  const [draft, setDraft] = useState(value ?? defaultValue ?? '');
  const [shown, setShown] = useState(normalizeHex(value ?? defaultValue ?? '') ?? FALLBACK);
  const [previous, setPrevious] = useState(value);
  // A new controlled value replaces what is typed, unless the typing already says the same.
  if (value !== previous) {
    setPrevious(value);
    const next = value === undefined ? null : normalizeHex(value);
    if (next !== null && normalizeHex(draft) !== next) {
      setDraft(next);
      setShown(next);
    }
  }
  const valid = normalizeHex(draft) !== null;

  const commit = (text: string) => {
    setDraft(text);
    const hex = normalizeHex(text);
    if (hex === null) return;
    setShown(hex);
    onValueChange?.(hex);
  };

  return (
    <span className={cx(root, className)} style={style}>
      <input
        type="color"
        aria-label={pickerLabel}
        value={shown}
        disabled={disabled}
        className={swatch}
        onChange={(event) => {
          commit(event.target.value);
        }}
      />
      <input
        {...rest}
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        value={draft}
        aria-invalid={isInvalid(invalid, ariaInvalid) || (draft !== '' && !valid) || undefined}
        className={cx(field, textClass)}
        onChange={(event) => {
          commit(event.target.value);
        }}
      />
    </span>
  );
}
