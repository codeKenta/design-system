import { ChevronDown } from 'lucide-react';
import type { Ref, SelectHTMLAttributes } from 'react';
import { cx } from '../../../internal/cx';
import { isInvalid } from '../../../internal/invalid';
import { field } from '../../../styles/field.css';
import { chevron, option as optionClass, select, wrapper } from './Select.css';
import type { SelectOwnProps } from './Select.schema';

export type SelectProps = SelectOwnProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'multiple' | 'size' | 'color'> & {
    ref?: Ref<HTMLSelectElement>;
  };

/**
 * Pick one value from a list. A native `<select>`: the browser's own list works with keyboard,
 * screen readers, touch and forms. Needs a label: wrap it in FormField or point a Label at it.
 */
export function Select({
  options,
  placeholder,
  invalid = false,
  'aria-invalid': ariaInvalid,
  defaultValue,
  value,
  className,
  style,
  ...rest
}: SelectProps) {
  // Without a value, the placeholder (value "") is what the browser shows first.
  const initial =
    value === undefined && placeholder !== undefined ? (defaultValue ?? '') : defaultValue;
  return (
    <span className={wrapper} style={style}>
      <select
        {...rest}
        value={value}
        defaultValue={initial}
        aria-invalid={isInvalid(invalid, ariaInvalid) || undefined}
        className={cx(field, select, className)}
      >
        {placeholder !== undefined && (
          <option value="" disabled data-placeholder="" className={optionClass}>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled} className={optionClass}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className={chevron} aria-hidden="true" focusable={false} />
    </span>
  );
}
