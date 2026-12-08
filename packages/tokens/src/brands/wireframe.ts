import { defineBrand } from '../brand.ts';

/**
 * Wireframe: grayscale, sharp, flat and bordered, in system fonts. For trying out block layouts
 * before any design decision is made, so nothing on the page reads as a brand choice. Every
 * seed is a pure grey (status colours too), and sections are separated by a rule.
 */
export const wireframe = defineBrand({
  name: 'wireframe',
  seeds: {
    primary: '#525252',
    neutral: '#737373',
    accent: '#8c8c8c',
    success: '#666666',
    warning: '#7a7a7a',
    danger: '#595959',
    info: '#6b6b6b',
  },
  typography: {
    sans: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    serif: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    mono: 'ui-monospace, Menlo, Consolas, monospace',
    headings: 'sans',
    headingWeight: '700',
    scale: 'default',
  },
  shape: 'sharp',
  density: 'comfortable',
  elevation: 'flat',
  overrides: {
    component: {
      card: { borderWidth: '{semantic.borderWidth.default}', shadow: 'none' },
      badge: { radius: '{semantic.radius.control}' },
      avatar: { radius: '{semantic.radius.control}' },
      section: { borderWidth: '{semantic.borderWidth.default}' },
    },
  },
});
