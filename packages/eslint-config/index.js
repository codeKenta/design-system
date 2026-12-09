import js from '@eslint/js';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * House rule: component styles use tokens, never raw values. Flags colour literals and lengths
 * with units in `.css.ts` files. Use `vars.*` / `componentVars.*` from `@ds/theme/contract`, or a
 * constant from `@ds/tokens` (e.g. BREAKPOINTS). Numbers (`width: 1`) are not checked.
 */
const RAW_CSS_VALUE =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|(?<![\w.-])-?\d*\.?\d+(?:px|rem|em|pt|vh|vw|vmin|vmax|ch|ex|cqi|cqw)\b/;

const dsPlugin = {
  rules: {
    'no-raw-css-values': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Disallow raw colours and lengths in vanilla-extract styles; use tokens.',
        },
        messages: {
          raw: 'Raw CSS value "{{value}}": use a token (vars.* / componentVars.*) or a @ds/tokens constant.',
        },
        schema: [],
      },
      create(context) {
        const check = (node, text) => {
          const match = RAW_CSS_VALUE.exec(text);
          if (match) context.report({ node, messageId: 'raw', data: { value: match[0] } });
        };
        return {
          Literal(node) {
            if (typeof node.value === 'string') check(node, node.value);
          },
          TemplateElement(node) {
            check(node, node.value.raw);
          },
        };
      },
    },
  },
};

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
        // A lone space (word separator) is not copy.
        'react/jsx-no-literals': [
          'error',
          { noStrings: true, ignoreProps: true, allowedStrings: [' '] },
        ],
        // No literal copy in attributes that are read out or shown to users. Empty values (alt="",
        // marking an image decorative) are not copy.
        'no-restricted-syntax': [
          'error',
          {
            selector: `JSXAttribute[name.name=/${COPY_ATTRIBUTES}/] > Literal[value=/\\S/]`,
            message: 'User-facing text and aria labels must come in via props (no i18n layer).',
          },
          {
            selector: `JSXAttribute[name.name=/${COPY_ATTRIBUTES}/] > JSXExpressionContainer > Literal[value=/\\S/]`,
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
    {
      files: ['**/*.css.ts'],
      plugins: { ds: dsPlugin },
      rules: { 'ds/no-raw-css-values': 'error' },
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

/**
 * App config (e.g. the Next.js theme editor). Apps hold their own copy, so the copy rules that
 * keep the library locale-agnostic do not apply.
 */
export function app(tsconfigRootDir) {
  return tseslint.config(
    ...react(tsconfigRootDir),
    {
      ignores: ['.next/**', 'next-env.d.ts', '.data/**'],
    },
    {
      rules: { 'react/jsx-no-literals': 'off', 'no-restricted-syntax': 'off' },
    },
  );
}
