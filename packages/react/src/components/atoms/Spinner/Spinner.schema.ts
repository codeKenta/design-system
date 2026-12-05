import { z } from 'zod';
import { SPINNER_SIZES, SPINNER_TONES, spinnerDefaults } from './Spinner.props';

export const spinnerSchema = z
  .object({
    label: z
      .string()
      .describe('What is loading, announced to screen readers, e.g. "Loading results".'),
    size: z.enum(SPINNER_SIZES).default(spinnerDefaults.size).describe('Size, from icon tokens.'),
    tone: z
      .enum(SPINNER_TONES)
      .default(spinnerDefaults.tone)
      .describe('`primary`, or `inherit` to match the surrounding text.'),
  })
  .describe(
    'Shows that something is loading. Stops spinning when the user prefers reduced motion.',
  );

export type SpinnerOwnProps = z.input<typeof spinnerSchema>;
