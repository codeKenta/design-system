import type { SelectProps } from './Select';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const selectMock = {
  placeholder: 'Choose a country',
  options: [
    {
      value: 'se',
      label: 'Sweden',
    },
    {
      value: 'no',
      label: 'Norway',
    },
    {
      value: 'dk',
      label: 'Denmark',
    },
    {
      value: 'is',
      label: 'Iceland',
      disabled: true,
    },
  ],
} satisfies Partial<SelectProps>;
