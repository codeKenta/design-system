import { z } from 'zod';
import { INTENT_KEYS } from '../../../tokens';
import { BADGE_VARIANTS, badgeDefaults } from './Badge.props';

export const badgeSchema = z
  .object({
    tone: z
      .enum(INTENT_KEYS)
      .default(badgeDefaults.tone)
      .describe(
        'Meaning of the badge. Do not rely on colour alone: the text must say it too (WCAG 1.4.1).',
      ),
    variant: z
      .enum(BADGE_VARIANTS)
      .default(badgeDefaults.variant)
      .describe('`subtle` (tinted) or `solid` (filled, for stronger emphasis).'),
  })
  .describe('A short status or category label. Not interactive.');

export type BadgeOwnProps = z.input<typeof badgeSchema>;
