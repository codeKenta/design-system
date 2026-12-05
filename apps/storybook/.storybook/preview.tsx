import {
  BRAND_ATTRIBUTE,
  BRANDS,
  baseStylesheet,
  getTheme,
  injectStylesheet,
  injectTheme,
  MODE_ATTRIBUTE,
  MODES,
  type Brand,
  type Mode,
} from '@ds/theme';
import type { Decorator, Preview } from '@storybook/react-vite';

// Themes are injected with the runtime API (the same path a generated theme takes). It produces
// exactly the CSS that @ds/theme ships as files, and updates live while editing tokens.
injectStylesheet('base', baseStylesheet());
for (const brand of BRANDS) injectTheme(getTheme(brand));

/**
 * Applies the toolbar brand and mode to <html>, not to a wrapper, so Radix portals (dialogs,
 * menus, toasts) rendered into <body> inherit the theme too.
 */
const withTheme: Decorator = (Story, context) => {
  const root = document.documentElement;
  root.setAttribute(BRAND_ATTRIBUTE, context.globals['brand'] as Brand);
  root.setAttribute(MODE_ATTRIBUTE, context.globals['mode'] as Mode);
  return <Story />;
};

const preview: Preview = {
  globalTypes: {
    brand: {
      description: 'Brand theme',
      toolbar: { title: 'Brand', icon: 'paintbrush', items: [...BRANDS], dynamicTitle: true },
    },
    mode: {
      description: 'Colour mode',
      toolbar: { title: 'Mode', icon: 'mirror', items: [...MODES], dynamicTitle: true },
    },
  },
  initialGlobals: { brand: BRANDS[0], mode: 'light' },
  decorators: [withTheme],
  tags: ['autodocs'],
  parameters: {
    controls: { expanded: true, sort: 'requiredFirst' },
    a11y: {
      // Violations fail the test run (Vitest addon + CI). Target: WCAG 2.2 A + AA.
      test: 'error',
      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      },
    },
  },
};

export default preview;
