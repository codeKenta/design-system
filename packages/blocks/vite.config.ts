import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), vanillaExtractPlugin()],
  resolve: { conditions: ['source'] },
  build: {
    lib: {
      entry: {
        'generic/index': 'src/generic/index.ts',
        schemas: 'src/schemas.ts',
        manifest: 'src/manifest.ts',
        mocks: 'src/mocks.ts',
        placeholders: 'src/placeholders.ts',
        render: 'src/render.ts',
      },
      formats: ['es'],
      cssFileName: 'styles',
    },
    // Libraries ship readable code; apps minify.
    minify: false,
    rolldownOptions: {
      // Dependencies and peers stay imports; only our own modules are built.
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@ds\//, /^@vanilla-extract\//, /^zod($|\/)/],
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
    },
  },
});
