import type { ColorFieldProps } from './ColorField';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const colorFieldMock = {
  pickerLabel: 'Pick a colour',
  defaultValue: '#6d4aff',
} satisfies Partial<ColorFieldProps>;
