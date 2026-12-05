import { defineBrand } from '../brand.ts';

/** Fictional brand: warm, editorial and sharp. Serif headings, compact spacing, flat surfaces. */
export const ember = defineBrand({
  name: 'ember',
  seeds: {
    primary: '#b4462a',
    neutral: '#78716c',
    accent: '#b7801a',
    danger: '#b3261e',
  },
  typography: {
    sans: '"Source Sans 3", "Segoe UI", Roboto, sans-serif',
    serif: 'Fraunces, Georgia, serif',
    mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
    headings: 'serif',
    headingWeight: '700',
    scale: 'expressive',
  },
  shape: 'sharp',
  density: 'compact',
  elevation: 'flat',
  overrides: {
    component: {
      button: { fontWeight: '700', letterSpacing: '0.025em' },
      card: { borderWidth: '{semantic.borderWidth.strong}' },
      badge: { radius: '{semantic.radius.control}' },
      avatar: { radius: '{semantic.radius.control}' },
    },
  },
});
