/**
 * `pnpm tokens`        regenerate src/tokens/* from docs/design-system/tokens.css
 * `pnpm tokens:check`  exit 1 if src/tokens/* differs from a fresh generation (drift)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { findDrift, generateAll, outDir, repoRoot } from './token-pipeline.ts';

const check = process.argv.includes('--check');

if (check) {
  const drift = findDrift((p) => (existsSync(p) ? readFileSync(p, 'utf8') : undefined));
  if (drift.length > 0) {
    console.error('Token drift: these generated files do not match docs/design-system/tokens.css:');
    for (const p of drift) console.error(`  ${relative(repoRoot, p)}`);
    console.error('Run `pnpm tokens` to regenerate them (never edit them by hand).');
    process.exit(1);
  }
  console.log('Tokens are in sync with docs/design-system/tokens.css.');
} else {
  mkdirSync(outDir, { recursive: true });
  for (const f of generateAll()) {
    writeFileSync(f.path, f.contents);
    console.log(`wrote ${relative(repoRoot, f.path)}`);
  }
}
