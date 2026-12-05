import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { OPTIMIZE_DEPS } from './.storybook/optimize-deps.ts';
import { THEME_MATRIX } from './.storybook/theme-matrix.ts';

/**
 * One Vitest project per brand × mode. Every story (with its play function and the axe a11y
 * check) runs once in each theme, because contrast and focus visibility differ per theme.
 */
export default defineConfig({
  optimizeDeps: { include: OPTIMIZE_DEPS },
  test: {
    projects: THEME_MATRIX.map(({ brand, mode }) => ({
      extends: true,
      plugins: [
        storybookTest({
          configDir: path.join(import.meta.dirname, '.storybook'),
          initialGlobals: { brand, mode },
        }),
      ],
      test: {
        name: `storybook:${brand}-${mode}`,
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{ browser: 'chromium' }],
        },
      },
    })),
  },
});
