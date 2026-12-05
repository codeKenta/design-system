import type { LabelHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { label, required as requiredClass } from './Label.css';
import type { LabelOwnProps } from './Label.schema';

export type LabelProps = LabelOwnProps &
  LabelHTMLAttributes<HTMLLabelElement> & { children: ReactNode; ref?: Ref<HTMLLabelElement> };

/** Names a form control. Clicking it focuses or toggles the control. */
export function Label({ required = false, className, children, ...rest }: LabelProps) {
  return (
    <label {...rest} className={cx(label, required && requiredClass, className)}>
      {children}
    </label>
  );
}
