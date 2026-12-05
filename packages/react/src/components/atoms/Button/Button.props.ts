export const BUTTON_VARIANTS = ['solid', 'outline', 'ghost'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
export const BUTTON_TONES = ['primary', 'neutral', 'danger'] as const;
export type ButtonTone = (typeof BUTTON_TONES)[number];
export const BUTTON_SIZES = ['sm', 'md', 'lg'] as const;
export type ButtonSize = (typeof BUTTON_SIZES)[number];
export const BUTTON_TYPES = ['button', 'submit', 'reset'] as const;

export const buttonDefaults = {
  variant: 'solid',
  tone: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  fullWidth: false,
  asChild: false,
} as const;
