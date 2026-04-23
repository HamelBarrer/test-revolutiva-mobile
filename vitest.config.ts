import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: [
        'src/features/**/domain/**/*.ts',
        'src/features/**/application/**/*.ts',
        'src/features/**/presentation/utils/**/*.ts',
        'src/features/**/presentation/constants/**/*.ts',
        'src/shared/utils/**/*.ts',
        'src/shared/api/api.types.ts',
      ],
      exclude: ['**/*.test.ts', '**/index.ts'],
    },
  },
});
