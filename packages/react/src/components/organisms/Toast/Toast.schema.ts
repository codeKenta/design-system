import { z } from 'zod';
import { TOAST_LIVE, TOAST_TONES, toastDefaults } from './Toast.props';

export const toastSchema = z
  .object({
    tone: z
      .enum(TOAST_TONES)
      .default(toastDefaults.tone)
      .describe('Meaning. Each tone has its own icon, so colour is not the only signal.'),
    title: z.string().describe('Short message, e.g. "Changes saved". Required.'),
    description: z.string().optional().describe('One more sentence of detail, under the title.'),
    live: z
      .enum(TOAST_LIVE)
      .default(toastDefaults.live)
      .describe(
        '`polite` waits for the screen reader to finish speaking; `assertive` interrupts, for results the user is waiting for or errors.',
      ),
    duration: z
      .number()
      .int()
      .min(4000)
      .max(60000)
      .optional()
      .describe(
        "Milliseconds before it closes. Defaults to the provider's duration (6000). The timer pauses while the toast is hovered or focused, or the window is in the background.",
      ),
    persistent: z
      .boolean()
      .default(false)
      .describe(
        'Stays until the user closes it. Use for toasts with an action and for errors the user must read.',
      ),
    actionLabel: z
      .string()
      .optional()
      .describe('Text of an action button, e.g. "Undo". Needs `actionAltText` and `onAction`.'),
    actionAltText: z
      .string()
      .optional()
      .describe(
        'Where else the action can be done, for screen reader users who cannot reach the toast in time, e.g. "Restore it from the bin". Required with `actionLabel`.',
      ),
  })
  .describe(
    'A brief message about something that just happened, in a corner of the screen. It is announced to screen readers without moving focus, and closes on its own unless `persistent`. F8 (by default) moves focus to the toasts. Never put the only way to do something in a toast. Show toasts with `useToast()` inside a ToastProvider, or render `<Toast>` there.',
  );

export const toastProviderSchema = z.object({
  label: z
    .string()
    .describe('Word read before each toast\'s message, e.g. "Notification". Required.'),
  regionLabel: z
    .string()
    .describe(
      'Accessible name of the toast region, e.g. "Notifications ({hotkey})"; `{hotkey}` becomes the key that focuses it. Required.',
    ),
  closeLabel: z
    .string()
    .describe('Accessible name of every toast\'s close button, e.g. "Close". Required.'),
  duration: z
    .number()
    .int()
    .min(4000)
    .max(60000)
    .default(toastDefaults.duration)
    .describe('Default milliseconds before a toast closes.'),
});

export type ToastOwnProps = z.input<typeof toastSchema>;
export type ToastProviderOwnProps = z.input<typeof toastProviderSchema>;
