import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type AriaAttributes,
  type HTMLAttributes,
  type ReactElement,
  type Ref,
} from 'react';
import { describedBy, FieldError, FieldHint } from '../../../internal/FieldMessages';
import { cx } from '../../../internal/cx';
import { Label } from '../../atoms/Label';
import { label as labelClass, root } from './FormField.css';
import type { FormFieldOwnProps } from './FormField.schema';

/** Props FormField sets on its control. Input, Textarea, Select and native controls accept them. */
export interface FormFieldControlProps extends AriaAttributes {
  id?: string;
  required?: boolean;
  disabled?: boolean;
}

export type FormFieldProps = FormFieldOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'id'> & {
    /** Exactly one control: Input, Textarea, Select or a native form element. */
    children: ReactElement<FormFieldControlProps>;
    ref?: Ref<HTMLDivElement>;
  };

/**
 * Label, hint and error for one control. Wires `id`, `aria-describedby`, `aria-invalid`,
 * `required` and `disabled` onto the control, so it is always named and described.
 */
export function FormField({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  id,
  className,
  children,
  ...rest
}: FormFieldProps) {
  const control = Children.only(children);
  if (!isValidElement(control)) throw new Error('FormField needs exactly one control element.');
  const generated = useId();
  const controlId = id ?? control.props.id ?? generated;
  const ids = { hintId: `${controlId}-hint`, errorId: `${controlId}-error` };

  return (
    <div {...rest} className={cx(root, className)}>
      <Label htmlFor={controlId} required={required} className={labelClass}>
        {label}
      </Label>
      <FieldHint id={ids.hintId}>{hint}</FieldHint>
      {cloneElement(control, {
        id: controlId,
        'aria-describedby': describedBy(ids, { hint, error }, control.props['aria-describedby']),
        ...(error && { 'aria-invalid': true }),
        ...(required && { required: true }),
        ...(disabled && { disabled: true }),
      })}
      <FieldError id={ids.errorId}>{error}</FieldError>
    </div>
  );
}
