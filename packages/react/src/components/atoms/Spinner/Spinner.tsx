import type { HTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { textTone } from '../../../styles/tone.css';
import { VisuallyHidden } from '../../primitives/VisuallyHidden';
import { arc, size as sizeClass, spinner, svg, track } from './Spinner.css';
import { spinnerDefaults } from './Spinner.props';
import type { SpinnerOwnProps } from './Spinner.schema';

export type SpinnerProps = SpinnerOwnProps &
  Omit<HTMLAttributes<HTMLSpanElement>, 'color' | 'children'> & { ref?: Ref<HTMLSpanElement> };

/** Shows that something is loading. Stops spinning when the user prefers reduced motion. */
export function Spinner({
  label,
  size = spinnerDefaults.size,
  tone = spinnerDefaults.tone,
  className,
  ...rest
}: SpinnerProps) {
  return (
    <span
      {...rest}
      role="status"
      className={cx(spinner, sizeClass[size], textTone[tone], className)}
    >
      <svg className={svg} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <circle className={track} cx="12" cy="12" r="9" strokeWidth="3" />
        <path className={arc} d="M21 12a9 9 0 0 0-9-9" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  );
}
