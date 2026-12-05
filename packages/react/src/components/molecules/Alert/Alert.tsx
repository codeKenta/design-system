import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react';
import type { HTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { IconButton } from '../../atoms/IconButton';
import * as s from './Alert.css';
import { alertDefaults, type ALERT_HEADING_LEVELS, type ALERT_TONES } from './Alert.props';
import type { AlertOwnProps } from './Alert.schema';

const ICONS: Record<(typeof ALERT_TONES)[number], LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  neutral: Info,
};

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
  const Glyph = ICONS[tone];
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
