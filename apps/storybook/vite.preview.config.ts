import { defineConfig } from 'vite';

/** Serves the built Storybook for visual tests (see playwright.config.ts). */
export default defineConfig({
  preview: {
    // The browser in the Playwright Docker container reaches the host by this name.
    allowedHosts: ['host.docker.internal'],
  },
});
