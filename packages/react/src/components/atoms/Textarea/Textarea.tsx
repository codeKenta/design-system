import type { Ref, TextareaHTMLAttributes } from 'react';
import { cx } from '../../../internal/cx';
import { isInvalid } from '../../../internal/invalid';
import { field } from '../../../styles/field.css';
import { resize as resizeClass } from './Textarea.css';
import { textareaDefaults } from './Textarea.props';
import type { TextareaOwnProps } from './Textarea.schema';

export type TextareaProps = TextareaOwnProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'color'> & { ref?: Ref<HTMLTextAreaElement> };

/** A multi-line text field. Needs a label: wrap it in FormField or point a Label at it. */
export function Textarea({
  rows = textareaDefaults.rows,
  resize = textareaDefaults.resize,
  invalid = false,
  'aria-invalid': ariaInvalid,
  className,
  ...rest
}: TextareaProps) {
  return (
    <textarea
      {...rest}
      rows={rows}
      aria-invalid={isInvalid(invalid, ariaInvalid) || undefined}
      className={cx(field, resizeClass[resize], className)}
    />
  );
}
