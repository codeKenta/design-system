import { z } from 'zod';
import {
  BUTTON_SIZES,
  BUTTON_TONES,
  BUTTON_TYPES,
  BUTTON_VARIANTS,
  buttonDefaults,
} from './Button.props';

export const VARIANT_DESCRIPTION =
  'Emphasis: `solid` (main action), `outline` (secondary) or `ghost` (low emphasis).';
export const TONE_DESCRIPTION =
  'Meaning: `primary`, `neutral`, or `danger` for destructive actions.';
export const buttonVariantSchema = z
  .enum(BUTTON_VARIANTS)
  .default(buttonDefaults.variant)
  .describe(VARIANT_DESCRIPTION);
export const buttonToneSchema = z
  .enum(BUTTON_TONES)
  .default(buttonDefaults.tone)
  .describe(TONE_DESCRIPTION);
export const buttonSizeSchema = z
  .enum(BUTTON_SIZES)
  .default(buttonDefaults.size)
  .describe('Size. Every size meets the 24px minimum target size.');
export const buttonTypeSchema = z
  .enum(BUTTON_TYPES)
  .default(buttonDefaults.type)
  .describe('Native button type. Defaults to `button`, so it never submits a form by accident.');
export const disabledSchema = z
  .boolean()
  .default(buttonDefaults.disabled)
  .describe('Disables the button. Prefer explaining why an action is unavailable.');

export const buttonSchema = z
  .object({
    variant: buttonVariantSchema,
    tone: buttonToneSchema,
    size: buttonSizeSchema,
    type: buttonTypeSchema,
    disabled: disabledSchema,
    loading: z
      .boolean()
      .default(buttonDefaults.loading)
      .describe(
        'Shows a spinner and ignores clicks, but stays focusable. Requires `loadingLabel`.',
      ),
    loadingLabel: z
      .string()
      .optional()
      .describe('Announced while loading, e.g. "Saving". Required when `loading` is set.'),
    fullWidth: z
      .boolean()
      .default(buttonDefaults.fullWidth)
      .describe('Stretch to the width of the container.'),
    asChild: z
      .boolean()
      .default(buttonDefaults.asChild)
      .describe(
        'Style a single child (e.g. a link) as a button instead of rendering a `<button>`.',
      ),
  })
  .superRefine((value, ctx) => {
    if (value.loading && !value.loadingLabel)
      ctx.addIssue({
        code: 'custom',
        path: ['loadingLabel'],
        message: 'Required when loading is set',
      });
  })
  .describe('Triggers an action. For navigation use Link, or Button with `asChild` around a link.');

export type ButtonOwnProps = z.input<typeof buttonSchema>;
