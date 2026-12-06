import type { RadioGroupProps } from './RadioGroup';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const radioGroupMock = {
  legend: 'Delivery',
  hint: 'Express orders placed before 14:00 arrive tomorrow.',
  error: 'Choose how you want your order delivered',
  options: [
    {
      value: 'standard',
      label: 'Standard delivery',
    },
    {
      value: 'express',
      label: 'Express delivery',
    },
    {
      value: 'pickup',
      label: 'Pick up in store',
    },
  ],
} satisfies Partial<RadioGroupProps>;
