import type { AriaAttributes } from 'react';

/**
 * A control is invalid when its own `invalid` prop says so or when a wrapper (FormField) set
 * `aria-invalid` on it. Wrappers pass the ARIA attribute, which is valid on any element, rather
 * than `invalid`, which is not an HTML attribute.
 */
export function isInvalid(invalid: boolean, ariaInvalid: AriaAttributes['aria-invalid']): boolean {
  return invalid || ariaInvalid === true || ariaInvalid === 'true';
}
