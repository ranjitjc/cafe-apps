/**
 * `pnpm --filter @levelbrew/phone icons`        export the Home Screen files from docs/brand/level-brew/icon/
 *                                           (needs Chromium once: `pnpm test:e2e:install`)
 * `pnpm --filter @levelbrew/phone icons:check`  exit 1 if a file is out of date or no longer matches the tokens
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { generateIcons, iconDrift, phoneRoot } from './icons.ts';

const check = process.argv.includes('--check');

if (check) {
  const drift = await iconDrift();
  if (drift.length) {
    console.error('Icon drift (files differ from the tokens, copy or SVG sources):');
    for (const d of drift) console.error(`  ${d}`);
    console.error('Run: pnpm --filter @levelbrew/phone icons');
    process.exit(1);
  }
  console.log('Phone icons, manifest and head tags match the tokens, copy and SVG sources.');
} else {
  for (const f of await generateIcons()) {
    const target = resolve(phoneRoot, f.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, f.content);
    console.log(`wrote apps/${f.path.startsWith('..') ? f.path.slice(3) : 'phone/' + f.path}`);
  }
}
