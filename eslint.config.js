// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  ...expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // The entity file uses the const+type same-name pattern (value + type namespaces).
    // TypeScript handles this correctly; ESLint's no-redeclare doesn't understand TS namespaces.
    files: ['src/features/payin/domain/entities/payin.entity.ts'],
    rules: {
      '@typescript-eslint/no-redeclare': 'off',
    },
  },
]);
