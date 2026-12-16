import { defineConfig } from 'tsup';

// Bundles the server and @levelbrew/orders (TypeScript source) into dist/ for `node dist/index.js`.
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  noExternal: ['@levelbrew/orders'],
  external: ['node:sqlite'],
  // Keep `node:` imports as written: `node:sqlite` has no unprefixed form.
  removeNodeProtocol: false,
  clean: true,
  sourcemap: true,
});
