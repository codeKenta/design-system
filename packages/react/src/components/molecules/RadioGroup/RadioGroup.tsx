import { useId, type ChangeEvent, type FieldsetHTMLAttributes, type Ref } from 'react';
import { describedBy, FieldError, FieldHint } from '../../../internal/FieldMessages';
import { cx } from '../../../internal/cx';
import { Radio } from '../../atoms/Radio';
import * as s from './RadioGroup.css';
import { radioGroupDefaults } from './RadioGroup.props';
import type { RadioGroupOwnProps } from './RadioGroup.schema';

export type RadioGroupProps = RadioGroupOwnProps &
  Omit<
    FieldsetHTMLAttributes<HTMLFieldSetElement>,
    'children' | 'name' | 'defaultValue' | 'value' | 'onChange' | 'disabled'
  > & {
    /** Called with the newly chosen value. */
    onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
    ref?: Ref<HTMLFieldSetElement>;
  };

/**
 * A question with one answer from a short list: a fieldset with a legend, radios, and optional
 * hint and error. Tab enters the group, arrow keys change the choice.
 */
export function RadioGroup({
  legend,
  name,
  options,
  hint,
  error,
  defaultValue,
  value,
  orientation = radioGroupDefaults.orientation,
  required = false,
  disabled = false,
  onValueChange,
  id,
  className,
  ...rest
}: RadioGroupProps) {
  const generated = useId();
  const groupId = id ?? generated;
  const ids = { hintId: `${groupId}-hint`, errorId: `${groupId}-error` };
  const invalid = Boolean(error);

  return (
    <fieldset
      {...rest}
      id={groupId}
      // `radiogroup` lets the group itself carry aria-invalid and aria-required.
      role="radiogroup"
      aria-describedby={describedBy(ids, { hint, error }, rest['aria-describedby'])}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      disabled={disabled}
      className={cx(s.fieldset, className)}
    >
      <legend className={cx(s.legend, required && s.required)}>{legend}</legend>
      <FieldHint id={ids.hintId}>{hint}</FieldHint>
      <div className={s.options[orientation]}>
        {options.map((o) => (
          <Radio
            key={o.value}
            name={name}
            value={o.value}
            label={o.label}
            disabled={disabled || o.disabled}
            required={required}
            invalid={invalid}
            {...(value !== undefined
              ? { checked: value === o.value }
              : { defaultChecked: defaultValue === o.value })}
            onChange={(event) => {
              if (event.target.checked) onValueChange?.(o.value, event);
            }}
          />
        ))}
      </div>
      <FieldError id={ids.errorId}>{error}</FieldError>
    </fieldset>
  );
}
