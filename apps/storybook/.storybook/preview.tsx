import {
  BRAND_ATTRIBUTE,
  BRANDS,
  baseStylesheet,
  cssVarName,
  getTheme,
  injectStylesheet,
  injectTheme,
  MODE_ATTRIBUTE,
  MODES,
  type Brand,
  type Mode,
} from '@ds/theme';
import { setPlaceholderResolver } from '@ds/blocks/placeholders';
import type { Decorator, Preview } from '@storybook/react-vite';
import { photoResolver } from './photo-placeholders';

// Themes are injected with the runtime API (the same path a generated theme takes). It produces
// exactly the CSS that @ds/theme ships as files, and updates live while editing tokens.
injectStylesheet('base', baseStylesheet());
for (const brand of BRANDS) injectTheme(getTheme(brand));

// Docs pages draw each story on Storybook's own canvas, which is white whatever the mode, so
// dark-mode stories showed light text on white. Paint the canvas with the active theme instead.
// Unlayered and qualified by the theme attribute, so it wins over Storybook's own canvas style.
const docsCanvas = document.createElement('style');
docsCanvas.dataset['ds'] = 'docs-canvas';
docsCanvas.textContent = `html[${MODE_ATTRIBUTE}] .docs-story {
  background-color: var(${cssVarName(['color', 'background'])});
  color: var(${cssVarName(['color', 'text'])});
}`;
document.head.append(docsCanvas);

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

/**
 * Block images: each brand's photos (wireframe keeps the SVG placeholders). They are static
 * files, so tests show them too without depending on the network.
 */
const withImages: Decorator = (Story, context) => {
  setPlaceholderResolver(photoResolver(context.globals['brand'] as string));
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
  decorators: [withTheme, withImages],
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
