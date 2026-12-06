import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), vanillaExtractPlugin()],
  resolve: { conditions: ['source'] },
  build: {
    lib: {
      entry: {
        index: 'src/index.ts',
        schemas: 'src/schemas.ts',
        manifest: 'src/manifest.ts',
        render: 'src/render.ts',
        mocks: 'src/mocks.ts',
      },
      formats: ['es'],
      cssFileName: 'styles',
    },
    // Libraries ship readable code; apps minify.
    minify: false,
    rolldownOptions: {
      // Dependencies and peers stay imports; only our own modules are built.
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^@ds\//,
        /^@vanilla-extract\//,
        /^zod($|\/)/,
        /^radix-ui($|\/)/,
        /^lucide-react($|\/)/,
      ],
      // One output file per module keeps each module's 'use client' directive, so server
      // components can import the server-safe components directly.
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
    },
  },
});
