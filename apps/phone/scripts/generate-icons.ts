/**
 * `pnpm --filter @kirks/phone icons`        write the Home Screen files (patterns.md §19)
 * `pnpm --filter @kirks/phone icons:check`  exit 1 if any generated file is out of date
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateIcons, iconDrift, phoneRoot } from './icons.ts';

const check = process.argv.includes('--check');

if (check) {
  const drift = await iconDrift();
  if (drift.length) {
    console.error(
      `Icon drift: ${drift.join(', ')} differ from the tokens / copy. Run: pnpm --filter @kirks/phone icons`,
    );
    process.exit(1);
  }
  console.log('Phone icons, manifest and head tags match the tokens and copy.');
} else {
  for (const f of await generateIcons()) {
    writeFileSync(resolve(phoneRoot, f.path), f.content);
    console.log(`wrote apps/phone/${f.path}`);
  }
}
