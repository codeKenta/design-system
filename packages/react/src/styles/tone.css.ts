import { vars } from '@ds/theme/contract';
import { styleVariants } from '@vanilla-extract/css';
import type { TextTone } from '../tokens';
import { components } from './layers.css';

const colors: Record<TextTone, string> = {
  inherit: 'inherit',
  default: vars.color.text,
  muted: vars.color.textMuted,
  primary: vars.color.primaryText,
  accent: vars.color.accentText,
  success: vars.color.successText,
  warning: vars.color.warningText,
  danger: vars.color.dangerText,
  info: vars.color.infoText,
};

/** Text colour per tone; every pair is in CONTRAST_PAIRS. */
export const textTone = styleVariants(colors, (color) => ({
  '@layer': { [components]: { color } },
}));
