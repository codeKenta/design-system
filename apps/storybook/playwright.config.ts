import { defineConfig } from '@playwright/test';

/**
 * Visual regression, run locally before opening a PR (not a CI gate).
 *
 * `pnpm test:visual` (scripts/visual.mjs) starts the official Playwright Docker image as a remote
 * browser and sets DS_PW_WS_ENDPOINT. Baselines are rendered on Linux in that image, so they match
 * on every developer machine. The browser in the container reaches the host's static Storybook via
 * host.docker.internal.
 */
const wsEndpoint = process.env['DS_PW_WS_ENDPOINT'];
const port = 6007;

export default defineConfig({
  testDir: './visual',
  snapshotPathTemplate: '{testDir}/__snapshots__/{arg}{ext}',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0 },
  },
  use: {
    baseURL: `http://${wsEndpoint ? 'host.docker.internal' : 'localhost'}:${String(port)}`,
    viewport: { width: 800, height: 600 },
    ...(wsEndpoint ? { connectOptions: { wsEndpoint } } : {}),
  },
  webServer: {
    command: `./node_modules/.bin/vite preview --config vite.preview.config.ts --outDir storybook-static --port ${String(port)} --strictPort --host 127.0.0.1`,
    port,
    reuseExistingServer: false,
  },
});
