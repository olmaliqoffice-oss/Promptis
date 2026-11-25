import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // A shared real database is truncated per test, so files must not run concurrently.
    fileParallelism: !process.env.TEST_DATABASE_URL,
  },
  plugins: [swc.vite({ module: { type: 'es6' } })],
});
