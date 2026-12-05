import { z } from 'zod';
import { BUTTON_TONES, BUTTON_VARIANTS } from '../Button/Button.props';
import {
  buttonSizeSchema,
  buttonTypeSchema,
  disabledSchema,
  TONE_DESCRIPTION,
  VARIANT_DESCRIPTION,
} from '../Button/Button.schema';
import { iconButtonDefaults } from './IconButton.props';

export const iconButtonSchema = z
  .object({
    label: z
      .string()
      .describe('Accessible name, e.g. "Close dialog". Required: the button has no visible text.'),
    variant: z
      .enum(BUTTON_VARIANTS)
      .default(iconButtonDefaults.variant)
      .describe(VARIANT_DESCRIPTION),
    tone: z.enum(BUTTON_TONES).default(iconButtonDefaults.tone).describe(TONE_DESCRIPTION),
    size: buttonSizeSchema,
    type: buttonTypeSchema,
    disabled: disabledSchema,
  })
  .describe('A square button with only an icon. Its accessible name comes from `label`.');

export type IconButtonOwnProps = z.input<typeof iconButtonSchema>;
