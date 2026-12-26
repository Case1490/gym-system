const gymcoreConfig = require('@gymcore/config-eslint');

module.exports = [
  {
    ignores: ['**/dist/**', '**/.next/**', '**/node_modules/**', '**/coverage/**', '**/.turbo/**'],
  },
  ...gymcoreConfig,
];
