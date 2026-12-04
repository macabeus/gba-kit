import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // These tests boot a GBA and run frames; the 5s default can fail them on a busy CI runner.
    testTimeout: 20_000,
    include: ['src/__tests__/**/*.spec.ts'],
  },
});
