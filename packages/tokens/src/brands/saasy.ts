import { defineBrand } from '../brand.ts';

/**
 * Fictional brand: a modern AI SaaS product. Electric violet with a cyan accent on cool slate,
 * Geist-style sans throughout, expressive type, rounded surfaces and pill buttons. Used by the
 * theme editor app.
 */
export const saasy = defineBrand({
  name: 'saasy',
  seeds: {
    primary: '#6d4aff',
    neutral: '#6b7085',
    accent: '#0bb5d4',
  },
  typography: {
    sans: 'Geist, Inter, "Segoe UI", system-ui, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: '"Geist Mono", "JetBrains Mono", ui-monospace, Menlo, monospace',
    headings: 'sans',
    headingWeight: '600',
    scale: 'expressive',
  },
  shape: 'rounded',
  density: 'comfortable',
  elevation: 'soft',
  overrides: {
    component: {
      button: { radius: '{semantic.radius.pill}', fontWeight: '600' },
      input: { radius: '{semantic.radius.container}' },
    },
  },
});
