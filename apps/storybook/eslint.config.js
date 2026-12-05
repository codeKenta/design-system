import { storybookApp } from '@ds/eslint-config';

export default [
  ...storybookApp(import.meta.dirname),
  // `.storybook` is a dot-folder, which ESLint skips unless asked.
  { ignores: ['!.storybook'] },
];
