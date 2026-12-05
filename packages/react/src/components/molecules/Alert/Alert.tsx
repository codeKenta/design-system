import { X } from 'lucide-react';
import type { HTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { TONE_ICONS } from '../../../internal/toneIcons';
import { IconButton } from '../../atoms/IconButton';
import * as s from './Alert.css';
import { alertDefaults, type ALERT_HEADING_LEVELS } from './Alert.props';
import type { AlertOwnProps } from './Alert.schema';

const ROLES = { off: undefined, polite: 'status', assertive: 'alert' } as const;

type DismissProps =
  | {
      /** Shows a close button. The app removes the alert. */
      onDismiss: (event: MouseEvent<HTMLButtonElement>) => void;
      dismissLabel: string;
    }
  | { onDismiss?: undefined; dismissLabel?: undefined };

export type AlertProps = Omit<AlertOwnProps, 'dismissLabel'> &
  DismissProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'color' | 'role'> & {
    /** The message. */
    children?: ReactNode;
    ref?: Ref<HTMLDivElement>;
  };

/**
 * A message about the page or a task, on a tinted panel with an icon. Optionally dismissible.
 */
export function Alert({
  tone = alertDefaults.tone,
  title,
  headingAs,
  live = alertDefaults.live,
  onDismiss,
  dismissLabel,
  className,
  children,
  ...rest
}: AlertProps) {
  const Glyph = TONE_ICONS[tone];
  const Title: (typeof ALERT_HEADING_LEVELS)[number] | 'p' = headingAs ?? 'p';
  return (
    <div {...rest} role={ROLES[live]} className={cx(s.alert, s.tone[tone], className)}>
      <Glyph className={cx(s.icon, s.iconTone[tone])} aria-hidden="true" focusable={false} />
      <div className={s.content}>
        {title && <Title className={s.title}>{title}</Title>}
        {children}
      </div>
      {onDismiss && (
        <IconButton
          icon={X}
          label={dismissLabel}
          size="sm"
          onClick={onDismiss}
          className={s.dismiss}
        />
      )}
    </div>
  );
}
