import type { FormFieldProps } from './FormField';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const formFieldMock = {
  label: 'Email',
  hint: 'We send the receipt here.',
  error: 'Enter an email address like name@example.com',
} satisfies Partial<FormFieldProps>;
