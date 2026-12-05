import js from '@eslint/js';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const ignores = { ignores: ['dist/**', 'storybook-static/**', 'coverage/**', '.turbo/**'] };
const COPY_ATTRIBUTES =
  '^(aria-label|aria-description|aria-roledescription|aria-valuetext|aria-placeholder|alt|title|placeholder|label)$';
const testFiles = ['**/*.test.{ts,tsx}', '**/*.stories.{ts,tsx}'];

/** Base config for TypeScript packages. `tsconfigRootDir` is the package directory. */
export function base(tsconfigRootDir) {
  return tseslint.config(
    ignores,
    js.configs.recommended,
    ...tseslint.configs.strictTypeChecked,
    {
      languageOptions: {
        globals: { ...globals.browser, ...globals.node },
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      rules: {
        '@typescript-eslint/consistent-type-imports': 'error',
      },
    },
    { files: ['**/*.{js,mjs,cjs}'], ...tseslint.configs.disableTypeChecked },
  );
}

/**
 * React library config. Adds the house rule that all user-facing copy, including every
 * aria-label, comes in via props: no string literals in JSX in library source.
 */
export function react(tsconfigRootDir) {
  return tseslint.config(
    ...base(tsconfigRootDir),
    {
      files: ['**/*.tsx'],
      plugins: { react: reactPlugin, 'react-hooks': reactHooks },
      settings: { react: { version: 'detect' } },
      rules: {
        ...reactPlugin.configs.recommended.rules,
        ...reactPlugin.configs['jsx-runtime'].rules,
        ...reactHooks.configs.recommended.rules,
        'react/prop-types': 'off',
        // No text children: `<span>Close</span>` must be `<span>{label}</span>`.
        'react/jsx-no-literals': ['error', { noStrings: true, ignoreProps: true }],
        // No literal copy in attributes that are read out or shown to users.
        'no-restricted-syntax': [
          'error',
          {
            selector: `JSXAttribute[name.name=/${COPY_ATTRIBUTES}/] > Literal`,
            message: 'User-facing text and aria labels must come in via props (no i18n layer).',
          },
          {
            selector: `JSXAttribute[name.name=/${COPY_ATTRIBUTES}/] > JSXExpressionContainer > Literal`,
            message: 'User-facing text and aria labels must come in via props (no i18n layer).',
          },
          {
            selector: `JSXAttribute[name.name=/${COPY_ATTRIBUTES}/] > JSXExpressionContainer > TemplateLiteral`,
            message: 'User-facing text and aria labels must come in via props (no i18n layer).',
          },
        ],
      },
    },
    {
      files: testFiles,
      rules: { 'react/jsx-no-literals': 'off', 'no-restricted-syntax': 'off' },
    },
  );
}

/**
 * Storybook app config. Stories and docs pages are not library code, so the copy rules (which
 * keep the library locale-agnostic) do not apply here.
 */
export function storybookApp(tsconfigRootDir) {
  return tseslint.config(...react(tsconfigRootDir), ...storybook.configs['flat/recommended'], {
    rules: { 'react/jsx-no-literals': 'off', 'no-restricted-syntax': 'off' },
  });
}
