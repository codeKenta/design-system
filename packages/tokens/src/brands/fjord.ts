import { defineBrand } from '../brand.ts';

/** Fictional brand: cool, calm and rounded. Sans-serif throughout, comfortable spacing. */
export const fjord = defineBrand({
  name: 'fjord',
  seeds: {
    primary: '#1f5fbf',
    neutral: '#64748b',
    accent: '#0e8a96',
  },
  typography: {
    sans: 'Inter, "Helvetica Neue", Arial, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: '"JetBrains Mono", ui-monospace, Menlo, monospace',
    headings: 'sans',
    headingWeight: '600',
    scale: 'default',
  },
  shape: 'rounded',
  density: 'comfortable',
  elevation: 'soft',
});
