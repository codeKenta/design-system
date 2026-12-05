'use client';

import { X } from 'lucide-react';
import { Portal, Toast as ToastPrimitive } from 'radix-ui';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { usePortalContainer } from '../../../internal/PortalContainer';
import { cx } from '../../../internal/cx';
import { TONE_ICONS } from '../../../internal/toneIcons';
import { Button } from '../../atoms/Button';
import { IconButton } from '../../atoms/IconButton';
import * as s from './Toast.css';
import { toastDefaults } from './Toast.props';
import type { ToastOwnProps, ToastProviderOwnProps } from './Toast.schema';

const RADIX_TYPE = { polite: 'background', assertive: 'foreground' } as const;

type ActionProps =
  | {
      /** Called when the action button is pressed. The toast then closes. */
      onAction: () => void;
      actionLabel: string;
      actionAltText: string;
    }
  | { onAction?: undefined; actionLabel?: undefined; actionAltText?: undefined };

export type ToastProps = Omit<ToastOwnProps, 'actionLabel' | 'actionAltText'> &
  ActionProps &
  Pick<ComponentProps<typeof ToastPrimitive.Root>, 'open' | 'defaultOpen' | 'onOpenChange'> & {
    className?: string;
  };

/** Omit that keeps each member of a union (so the action props stay all-or-nothing). */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** Options for `toast()` from `useToast()`. Pass an `id` to replace a toast that is showing. */
export type ToastOptions = DistributiveOmit<
  ToastProps,
  'open' | 'defaultOpen' | 'onOpenChange' | 'className'
> & { id?: string };

interface ToastContextValue {
  closeLabel: string;
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function useToastContext(component: string): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error(`${component} must be used inside a ToastProvider.`);
  return context;
}

/**
 * A brief message about something that just happened. It is announced without moving focus and
 * closes on its own unless `persistent`. Render it inside a ToastProvider, or use `useToast()`.
 */
export function Toast({
  tone = toastDefaults.tone,
  title,
  description,
  live = toastDefaults.live,
  duration,
  persistent = false,
  actionLabel,
  actionAltText,
  onAction,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: ToastProps) {
  const { closeLabel } = useToastContext('Toast');
  const Glyph = TONE_ICONS[tone];
  return (
    <ToastPrimitive.Root
      type={RADIX_TYPE[live]}
      duration={persistent ? Infinity : duration}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      className={cx(s.toast, className)}
    >
      <Glyph className={cx(s.icon, s.iconTone[tone])} aria-hidden="true" focusable={false} />
      <div className={s.content}>
        <ToastPrimitive.Title className={s.title}>{title}</ToastPrimitive.Title>
        {description !== undefined && (
          <ToastPrimitive.Description className={s.description}>
            {description}
          </ToastPrimitive.Description>
        )}
        {onAction && (
          <ToastPrimitive.Action altText={actionAltText} asChild>
            <Button
              variant="outline"
              tone="neutral"
              size="sm"
              onClick={onAction}
              className={s.action}
            >
              {actionLabel}
            </Button>
          </ToastPrimitive.Action>
        )}
      </div>
      <ToastPrimitive.Close asChild>
        <IconButton icon={X} label={closeLabel} size="sm" className={s.close} />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

export type ToastProviderProps = ToastProviderOwnProps & {
  /** The app, or the part of it that shows toasts. */
  children: ReactNode;
};

type ToastEntry = ToastOptions & { id: string; open: boolean };

/**
 * Holds the toast region and the toasts shown with `useToast()`. Place it once, inside the
 * ThemeRoot (if any) so toasts get its theme.
 */
export function ToastProvider({
  label,
  regionLabel,
  closeLabel,
  duration = toastDefaults.duration,
  children,
}: ToastProviderProps) {
  const container = usePortalContainer();
  const [entries, setEntries] = useState<ToastEntry[]>([]);
  const nextId = useRef(0);

  const toast = useCallback((options: ToastOptions) => {
    const id = options.id ?? `ds-toast-${String((nextId.current += 1))}`;
    // Closed toasts have finished (or are finishing) their exit; drop them as new ones arrive.
    setEntries((current) => [
      ...current.filter((entry) => entry.open && entry.id !== id),
      { ...options, id, open: true },
    ]);
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, open: false } : entry)),
    );
  }, []);

  const value = useMemo(() => ({ closeLabel, toast, dismiss }), [closeLabel, toast, dismiss]);

  return (
    <ToastPrimitive.Provider label={label} duration={duration} swipeDirection="right">
      <ToastContext value={value}>
        {children}
        {entries.map(({ id, open, ...options }) => (
          <Toast
            key={id}
            {...options}
            open={open}
            onOpenChange={(isOpen) => {
              if (!isOpen) dismiss(id);
            }}
          />
        ))}
      </ToastContext>
      <Portal.Root container={container} asChild>
        <ToastPrimitive.Viewport label={regionLabel} className={s.viewport} />
      </Portal.Root>
    </ToastPrimitive.Provider>
  );
}

/** `toast(options)` shows a toast and returns its id; `dismiss(id)` closes it. */
export function useToast(): Pick<ToastContextValue, 'toast' | 'dismiss'> {
  const { toast, dismiss } = useToastContext('useToast');
  return { toast, dismiss };
}
