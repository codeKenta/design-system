import { z } from 'zod';
import { AVATAR_SIZES, avatarDefaults } from './Avatar.props';

export const avatarSchema = z
  .object({
    src: z
      .string()
      .optional()
      .describe('Image URL. While it loads, or if it fails, the fallback is shown.'),
    alt: z
      .string()
      .describe(
        "Who the avatar shows, e.g. the person's name. Use an empty string if the name is already next to it.",
      ),
    fallback: z
      .string()
      .describe(
        'Short text shown without an image, usually initials. Hidden from assistive technology.',
      ),
    size: z
      .enum(AVATAR_SIZES)
      .default(avatarDefaults.size)
      .describe('Avatar size, from avatar tokens.'),
  })
  .describe('A picture of a person or entity, with initials as fallback.');

export type AvatarOwnProps = z.input<typeof avatarSchema>;
