import { z } from 'zod';
import { ALERT_HEADING_LEVELS, ALERT_LIVE, ALERT_TONES, alertDefaults } from './Alert.props';

export const alertSchema = z
  .object({
    tone: z
      .enum(ALERT_TONES)
      .default(alertDefaults.tone)
      .describe('Meaning. Each tone has its own icon, so colour is not the only signal.'),
    title: z.string().optional().describe('Short summary in bold, above the message.'),
    headingAs: z
      .enum(ALERT_HEADING_LEVELS)
      .optional()
      .describe(
        'Makes the title a heading of this level, e.g. for an error summary at the top of a form. Without it the title is bold text.',
      ),
    live: z
      .enum(ALERT_LIVE)
      .default(alertDefaults.live)
      .describe(
        'Announce the alert when it appears. `polite` (`role="status"`) waits for the screen reader to finish; `assertive` (`role="alert"`) interrupts, for urgent problems only. `off` for alerts that are on the page from the start. The alert must be rendered before its content changes for the announcement to work.',
      ),
    dismissLabel: z
      .string()
      .optional()
      .describe('Accessible name of the close button, e.g. "Dismiss". Required with `onDismiss`.'),
  })
  .describe(
    'A message about the page or a task: info, success, warning or danger, on a tinted panel with an icon. Optionally dismissible.',
  );

export type AlertOwnProps = z.input<typeof alertSchema>;
