import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/types/**', 'src/lib/grammar/browser.ts'],
      reporter: ['text', 'lcov'],
      thresholds: {
        'src/lib/grammar/**': { statements: 90, branches: 85, functions: 90, lines: 90 },
      },
    }
  },
});
