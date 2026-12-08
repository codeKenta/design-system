import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vanillaExtractPlugin()],
  resolve: { conditions: ['source'] },
  test: {
    globals: true,
    environment: 'jsdom',
    // One jsdom per worker instead of one per test file, with each file still in its own VM
    // context, so tests stay isolated. \`isolate: false\` is faster still but leaks DOM between files.
    pool: 'vmThreads',
  },
});
