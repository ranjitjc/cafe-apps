/**
 * `pnpm fonts`        copy the two font files from src/fonts/ into each app's public/fonts/
 * `pnpm fonts:check`  exit 1 if a copy is missing or differs from the source (drift)
 *
 * The file names are fixed: the `@font-face` URLs in src/styles/fonts.css, the preload links in
 * each app's index.html and the phone service worker's cache list all use `/fonts/<name>`.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { packageRoot, repoRoot } from './token-pipeline.ts';

export const fontFiles = ['PublicSans-latin-wght.woff2', 'Fraunces-latin-600-700.woff2'] as const;
export const fontSourceDir = resolve(packageRoot, 'src/fonts');
export const fontTargetDirs = [
  resolve(repoRoot, 'apps/phone/public/fonts'),
  resolve(repoRoot, 'apps/tablet/public/fonts'),
];

/** Copies that are missing or differ from the source (empty = in sync). */
export function fontDrift(): string[] {
  const out: string[] = [];
  for (const dir of fontTargetDirs) {
    for (const name of fontFiles) {
      const target = resolve(dir, name);
      const source = readFileSync(resolve(fontSourceDir, name));
      if (!existsSync(target) || !readFileSync(target).equals(source)) out.push(target);
    }
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--check')) {
    const drift = fontDrift();
    if (drift.length > 0) {
      console.error('Font copies are missing or differ from packages/design-system/src/fonts/:');
      for (const p of drift) console.error(`  ${relative(repoRoot, p)}`);
      console.error('Run `pnpm fonts` to copy them.');
      process.exit(1);
    }
    console.log('Font copies in the apps match packages/design-system/src/fonts/.');
  } else {
    for (const dir of fontTargetDirs) {
      mkdirSync(dir, { recursive: true });
      for (const name of fontFiles) {
        copyFileSync(resolve(fontSourceDir, name), resolve(dir, name));
        console.log(`copied ${name} to ${relative(repoRoot, dir)}`);
      }
    }
  }
}
