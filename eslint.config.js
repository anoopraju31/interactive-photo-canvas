const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  { ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*', 'coverage/*'] },
  {
    settings: {
      // Resolve the `@/` alias from tsconfig so import rules see those imports.
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
        node: true,
      },
    },
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'import/no-cycle': 'error',
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/components/ui',
              from: ['./src/store', './src/services', './src/features', './src/hooks'],
            },
            {
              target: './src/store',
              from: ['./src/components', './src/services', './src/hooks'],
            },
            {
              target: './src/services',
              from: ['./src/components', './src/store', './src/hooks'],
            },
          ],
        },
      ],
    },
  },
  {
    // The @typescript-eslint plugin is only registered for TS files by the Expo preset.
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
]);
