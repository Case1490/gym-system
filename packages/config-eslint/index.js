const js = require('@eslint/js');
const prettier = require('eslint-config-prettier');
const boundaries = require('eslint-plugin-boundaries');
const importPlugin = require('eslint-plugin-import');
const tseslint = require('typescript-eslint');

/**
 * Config compartida GymCore: reglas base + orden de imports + límites entre
 * capas (`apps/api`, `apps/web`, `packages/contracts` nunca se cruzan entre sí).
 */
module.exports = tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.config.js', '**/config-eslint/**/*.js', '**/config-ts/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { module: 'writable', require: 'readonly', __dirname: 'readonly' },
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    plugins: {
      import: importPlugin,
      boundaries,
    },
    settings: {
      'boundaries/elements': [
        { type: 'api', pattern: 'apps/api/**' },
        { type: 'web', pattern: 'apps/web/**' },
        { type: 'contracts', pattern: 'packages/contracts/**' },
        { type: 'config', pattern: 'packages/config-*/**' },
      ],
    },
    rules: {
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import/no-cycle': 'error',
      'import/no-duplicates': 'error',
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            { from: 'api', allow: ['api', 'contracts'] },
            { from: 'web', allow: ['web', 'contracts'] },
            { from: 'contracts', allow: ['contracts'] },
            { from: 'config', allow: ['config'] },
          ],
        },
      ],
    },
  },
  prettier,
);
