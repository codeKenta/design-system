import { CircleAlert } from 'lucide-react';
import * as s from '../styles/messages.css';

/** Ids of a field's hint and error, in the order `aria-describedby` should read them. */
export function describedBy(
  ids: { hintId: string; errorId: string },
  messages: { hint?: string | undefined; error?: string | undefined },
  existing?: string,
): string | undefined {
  const parts = [messages.error && ids.errorId, messages.hint && ids.hintId, existing].filter(
    Boolean,
  );
  return parts.length > 0 ? parts.join(' ') : undefined;
}

export function FieldHint({ id, children }: { id: string; children?: string | undefined }) {
  return children ? (
    <p id={id} className={s.hint}>
      {children}
    </p>
  ) : null;
}

export function FieldError({ id, children }: { id: string; children?: string | undefined }) {
  return children ? (
    <p id={id} className={s.error}>
      <CircleAlert className={s.errorIcon} aria-hidden="true" focusable={false} />
      <span>{children}</span>
    </p>
  ) : null;
}
