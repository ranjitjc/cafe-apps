import { defineConfig } from 'tsup';

// Bundles the server and @kirks/orders (TypeScript source) into dist/ for `node dist/index.js`.
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  noExternal: ['@kirks/orders'],
  external: ['node:sqlite'],
  clean: true,
  sourcemap: true,
});
