// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildUtilities,
  checkWorkspaceCss,
  classTokensFromSource,
  findViolations,
  readHandWrittenUtilities,
  unknownClasses,
} from '../scripts/css-check.ts';
import {
  findDrift,
  packageRoot,
  parseTokens,
  repoRoot,
  sourcePath,
  zeroUtilities,
} from '../scripts/token-pipeline.ts';
import { DESIGN_SYSTEM_VERSION } from './version.ts';
import { TOKENS_VERSION } from './tokens/tokens.ts';

function files(dir: string, ext = /\.tsx?$/): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory()
      ? files(p, ext)
      : ext.test(name) && !name.endsWith('.test.tsx') && !name.endsWith('.test.ts')
        ? [p]
        : [];
  });
}

describe('token pipeline (docs/design-system/tokens.css is the source)', () => {
  it('generated tokens match the source: no drift', () => {
    expect(findDrift((p) => (existsSync(p) ? readFileSync(p, 'utf8') : undefined))).toEqual([]);
  });

  it('the generated tokens.css is the source, byte for byte, below its provenance comment', () => {
    const generated = readFileSync(resolve(packageRoot, 'src/tokens/tokens.css'), 'utf8');
    expect(generated.endsWith(readFileSync(sourcePath, 'utf8'))).toBe(true);
  });

  it('tokens.css (header 0.8.0, the Roast palette) keeps prefers-reduced-motion', () => {
    const t = parseTokens(readFileSync(sourcePath, 'utf8'));
    expect(t.version).toBe('0.8.0');
    expect(TOKENS_VERSION).toBe(t.version);
    expect(t.reducedMotion.get('--duration-fast')).toBe('0ms');
    expect(t.reducedMotion.get('--spinner-duration')).toBe('0ms');
    expect(t.tablet.get('--target-min')).toBe('56px');
  });

  it('never maps a palette token into the Tailwind theme', () => {
    const theme = readFileSync(resolve(packageRoot, 'src/tokens/theme.css'), 'utf8');
    expect(theme).not.toMatch(/var\(--palette-/);
    expect(theme).toContain('--*: initial;');
  });
});

describe('design-system version (0.8.0)', () => {
  const semver = (v: string) => v.split('.').map(Number) as [number, number, number];
  const atLeast = (a: string, b: string) => {
    const [x, y] = [semver(a), semver(b)];
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! > y[i]!;
    return true;
  };

  it('the package version is a released design-system version, never ahead of the README', () => {
    const readme = readFileSync(resolve(repoRoot, 'docs/design-system/README.md'), 'utf8');
    const changelog = readFileSync(resolve(repoRoot, 'docs/design-system/CHANGELOG.md'), 'utf8');
    const pkg = JSON.parse(readFileSync(resolve(packageRoot, 'package.json'), 'utf8')) as {
      version: string;
    };
    expect(pkg.version).toBe(DESIGN_SYSTEM_VERSION);
    expect(DESIGN_SYSTEM_VERSION).toBe('0.8.0');
    // The changelog (docs/design-system/CHANGELOG.md) has a row for the version built from.
    expect(changelog).toContain(`| ${DESIGN_SYSTEM_VERSION} |`);
    // The docs may move ahead of the code (a later version not built yet), never the reverse.
    const docs = /^\*\*Version:\*\* (\d+\.\d+\.\d+) /m.exec(readme)?.[1];
    expect(docs).toBeDefined();
    expect(atLeast(docs!, DESIGN_SYSTEM_VERSION)).toBe(true);
  });
});

describe('Tailwind default theme is off; every utility resolves to a token', () => {
  it('default palette, spacing and type classes compile to nothing', async () => {
    const css = await buildUtilities([
      'bg-red-500',
      'text-blue-700',
      'p-13',
      'text-xl',
      'rounded-full',
      'shadow-lg',
      'font-sans',
      'gap-10',
    ]);
    expect(css).not.toMatch(
      /\.bg-red-500|\.text-blue-700|\.p-13|\.text-xl|\.rounded-full|\.shadow-lg|\.font-sans|\.gap-10/,
    );
    expect(css).not.toContain('@layer utilities {');
  });

  it('bare utilities that would carry raw values (border, ring, outline) are never generated', async () => {
    const css = await buildUtilities([
      'border',
      'ring',
      'outline',
      'shadow',
      'rounded',
      'hover:border',
    ]);
    expect(css).not.toContain('@layer utilities {');
  });

  it('token classes compile to var(--role-token)', async () => {
    const css = await buildUtilities([
      'bg-surface',
      'p-4',
      'text-body',
      'rounded-md',
      'h-control-height',
      'z-dialog',
      'border-control',
    ]);
    expect(css).toContain('background-color: var(--color-surface)');
    expect(css).toContain('padding: var(--space-4)');
    expect(css).toContain('font-size: var(--type-body-size)');
    expect(css).toContain('border-radius: var(--radius-md)');
    expect(css).toContain('height: var(--control-height)');
    expect(css).toContain('z-index: var(--z-dialog)');
    expect(css).toContain('border-width: var(--border-width-control)');
  });

  it('the check catches arbitrary values and raw values', async () => {
    const css = await buildUtilities([
      'p-[13px]',
      'border-2',
      'z-10',
      'duration-200',
      'opacity-50',
      'leading-none',
      'bg-[var(--color-surface)]',
    ]);
    const reasons = findViolations(css).map((v) => `${v.selector} ${v.reason}`);
    expect(reasons.some((r) => r.includes('p-\\[13px\\]'))).toBe(true);
    expect(reasons.some((r) => r.startsWith('.border-2 ') && r.includes('2px'))).toBe(true);
    expect(reasons.some((r) => r.startsWith('.z-10'))).toBe(true);
    expect(reasons.some((r) => r.startsWith('.duration-200'))).toBe(true);
    expect(reasons.some((r) => r.startsWith('.opacity-50'))).toBe(true);
    expect(reasons.some((r) => r.startsWith('.leading-none'))).toBe(true);
    expect(reasons.some((r) => r.includes('bg-\\[var'))).toBe(true);
  });

  it('0.3.2 utilities: radio dot is half --icon-size; the start screen fills the viewport', async () => {
    const css = await buildUtilities([
      'size-radio-dot',
      'min-h-viewport',
      'col-start-5',
      'col-span-4',
    ]);
    expect(css).toContain('width: calc(var(--icon-size) / 2)');
    expect(css).toContain('height: calc(var(--icon-size) / 2)');
    expect(css).toContain('min-height: 100dvh');
    expect(css).toContain('grid-column-start: 5');
    expect(css).toContain('grid-column: span 4 / span 4');
    expect(findViolations(css)).toEqual([]);
    // Other viewport units are still raw values.
    expect(findViolations(await buildUtilities(['min-h-screen'])).length).toBeGreaterThan(0);
  });

  it('0.6.0 zero: unitless 0 for offsets and for margin, padding and gap resets, and nothing else', async () => {
    const names = zeroUtilities.map((z) => z.name);
    for (const n of [
      'top-0',
      'right-0',
      'bottom-0',
      'left-0',
      'start-0',
      'end-0',
      'inset-0',
      'inset-x-0',
      'inset-y-0',
      'm-0',
      'p-0',
      'px-0',
      'gap-0',
    ])
      expect(names).toContain(n);
    const css = await buildUtilities(names);
    expect(css).toContain('top: 0');
    expect(css).toContain('inset-inline-start: 0');
    expect(css).toContain('inset: 0');
    expect(css).toContain('inset-inline: 0');
    expect(css).toContain('padding-inline: 0');
    expect(css).toContain('gap: 0');
    // Every zero utility compiles, and the token-only check accepts it.
    for (const n of names) expect(css).toContain(`.${n} {`);
    expect(findViolations(css)).toEqual([]);
    // Only 0: other raw offsets still fail, and token steps still resolve to the spacing tokens.
    expect(findViolations(await buildUtilities(['top-[1px]'])).length).toBeGreaterThan(0);
    expect(await buildUtilities(['top-1'])).toContain('top: var(--space-1)');
  });

  it('every hand-written utility is token-only', async () => {
    const names = [...readHandWrittenUtilities().matchAll(/@utility ([\w-]+)/g)].map((m) => m[1]!);
    expect(names.length).toBeGreaterThan(10);
    expect(findViolations(await buildUtilities(names))).toEqual([]);
  });

  it('no class used anywhere in the design system or the apps breaks the rule', async () => {
    expect(await checkWorkspaceCss()).toEqual([]);
  });

  it('every utility-looking class in the design system and apps exists in the token theme', async () => {
    const sources = [
      ...files(resolve(packageRoot, 'src')),
      ...files(resolve(repoRoot, 'apps/phone/src')),
      ...files(resolve(repoRoot, 'apps/tablet/src')),
    ];
    const tokens = [
      ...new Set(sources.flatMap((f) => classTokensFromSource(readFileSync(f, 'utf8')))),
    ];
    expect(tokens.length).toBeGreaterThan(50);
    expect(await unknownClasses(tokens)).toEqual([]);
  });
});
