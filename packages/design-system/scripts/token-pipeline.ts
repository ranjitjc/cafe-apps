/**
 * Token pipeline: reads docs/design-system/tokens.css (the single source of raw values,
 * owned by Design Systems) and generates three files in src/tokens/:
 *
 *   tokens.css  verbatim copy of the source below a provenance comment (imported by the apps)
 *   tokens.ts   role token names as `var(--name)`, raw values per device, breakpoint and
 *               timing constants for JavaScript (same role names, camelCased)
 *   theme.css   the Tailwind v4 theme: Tailwind's default theme is OFF and every utility
 *               maps to a role token, never to a raw value or a palette token
 *
 * Nothing in src/tokens/ is edited by hand. `pnpm tokens` regenerates; `pnpm tokens:check`
 * (and the design-system test suite) fails if the generated files drift from the source.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const packageRoot = resolve(here, '..');
export const repoRoot = resolve(packageRoot, '../..');
export const sourcePath = resolve(repoRoot, 'docs/design-system/tokens.css');
export const outDir = resolve(packageRoot, 'src/tokens');

export interface ParsedTokens {
  version: string;
  root: Map<string, string>;
  tablet: Map<string, string>;
  reducedMotion: Map<string, string>;
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function declarations(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const m of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    map.set(m[1]!, m[2]!.trim());
  }
  return map;
}

function blockAfter(css: string, selectorRegex: RegExp): string {
  const m = selectorRegex.exec(css);
  if (!m) throw new Error(`tokens.css: block not found: ${selectorRegex}`);
  let depth = 0;
  const start = m.index + m[0].length;
  for (let i = start; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') depth++;
    if (ch === '}') {
      if (depth === 0) return css.slice(start, i);
      depth--;
    }
  }
  throw new Error('tokens.css: unbalanced braces');
}

export function parseTokens(source: string): ParsedTokens {
  const versionMatch = /Version\s+(\d+\.\d+\.\d+)/.exec(source);
  if (!versionMatch) throw new Error('tokens.css: no "Version x.y.z" in the header comment');
  const css = stripComments(source);
  const reducedBlock = blockAfter(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/);
  const reducedRoot = blockAfter(reducedBlock + '}', /:root\s*\{/);
  const tabletBlock = blockAfter(css, /:root\[data-device="tablet"\]\s*\{/);
  const rootBlock = blockAfter(css, /(^|\n):root\s*\{/);
  return {
    version: versionMatch[1]!,
    root: declarations(rootBlock),
    tablet: declarations(tabletBlock),
    reducedMotion: declarations(reducedRoot),
  };
}

const camel = (name: string) =>
  name.replace(/^--/, '').replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

const isPalette = (name: string) => name.startsWith('--palette-');

/* ----------------------------------------------------------------------------------------- */
/* Tailwind mapping. Each rule turns a role token into a Tailwind theme variable whose value   */
/* is var(--role-token). `@theme inline reference` makes utilities inline that var() and stops */
/* Tailwind emitting its own variables, so the DS custom properties stay the only definitions */
/* and the tablet overrides (data-device="tablet") and reduced-motion overrides keep working.  */
/* ----------------------------------------------------------------------------------------- */

export interface ThemeEntry {
  token: string;
  themeVar: string;
  example: string;
}

const textLineHeight: Record<string, string> = {
  caption: '--line-height-body',
  body: '--line-height-body',
  label: '--line-height-body',
  title: '--line-height-heading',
  heading: '--line-height-heading',
  display: '--line-height-tight',
};

const spacingRoles = [
  '--target-min',
  '--control-height',
  '--icon-size',
  '--icon-size-status',
  '--status-badge-min-height',
  '--tag-min-height',
  '--countdown-bar-height',
  '--spinner-size',
  '--layout-grid-gap',
  '--layout-order-card-min-width',
];

const containerRoles = ['--layout-content-max-width', '--dialog-max-width', '--toast-max-width'];

export function themeEntries(tokens: ParsedTokens): ThemeEntry[] {
  const entries: ThemeEntry[] = [];
  const add = (token: string, themeVar: string, example: string) =>
    entries.push({ token, themeVar, example });

  for (const name of tokens.root.keys()) {
    if (isPalette(name)) continue;
    let m: RegExpExecArray | null;
    if ((m = /^--color-(.+)$/.exec(name))) {
      add(name, `--color-${m[1]}`, `bg-${m[1]} / text-${m[1]} / border-${m[1]}`);
    } else if ((m = /^--space-(.+)$/.exec(name))) {
      add(name, `--spacing-${m[1]}`, `p-${m[1]} / gap-${m[1]} / m-${m[1]}`);
    } else if (spacingRoles.includes(name)) {
      const key = name.slice(2);
      add(name, `--spacing-${key}`, `h-${key} / min-w-${key} / size-${key}`);
    } else if (containerRoles.includes(name)) {
      const key = name.slice(2);
      add(name, `--container-${key}`, `max-w-${key}`);
    } else if ((m = /^--type-(.+)-size$/.exec(name))) {
      add(name, `--text-${m[1]}`, `text-${m[1]}`);
    } else if ((m = /^--line-height-(.+)$/.exec(name))) {
      add(name, `--leading-${m[1]}`, `leading-${m[1]}`);
    } else if ((m = /^--font-weight-(.+)$/.exec(name))) {
      add(name, `--font-weight-${m[1]}`, `font-${m[1]}`);
    } else if (name === '--font-family-base') {
      add(name, '--font-base', 'font-base');
    } else if (name === '--font-family-display') {
      // `font-heading`, not `font-display`: that is also a CSS property name (DS decision, 0.8.0).
      add(name, '--font-heading', 'font-heading');
    } else if ((m = /^--radius-(.+)$/.exec(name))) {
      add(name, `--radius-${m[1]}`, `rounded-${m[1]}`);
    } else if (name === '--border-width') {
      add(name, '--border-width-base', 'border-base / border-s-base');
    } else if ((m = /^--border-width-(.+)$/.exec(name))) {
      add(name, `--border-width-${m[1]}`, `border-${m[1]} / border-s-${m[1]}`);
    } else if ((m = /^--shadow-(.+)$/.exec(name))) {
      add(name, `--shadow-${m[1]}`, `shadow-${m[1]}`);
    } else if ((m = /^--z-(.+)$/.exec(name))) {
      add(name, `--z-index-${m[1]}`, `z-${m[1]}`);
    } else if ((m = /^--easing-(.+)$/.exec(name))) {
      add(name, `--ease-${m[1]}`, `ease-${m[1]}`);
    }
  }
  return entries;
}

/** Unitless-zero utilities (README "How to use it", rule 1, 0.6.0). The only literal allowed. */
export const zeroUtilities: { name: string; css: string }[] = [
  // Position offsets: sticky headers and bars, the toast region, the dialog scrim.
  { name: 'top-0', css: 'top: 0;' },
  { name: 'right-0', css: 'right: 0;' },
  { name: 'bottom-0', css: 'bottom: 0;' },
  { name: 'left-0', css: 'left: 0;' },
  { name: 'start-0', css: 'inset-inline-start: 0;' },
  { name: 'end-0', css: 'inset-inline-end: 0;' },
  { name: 'inset-0', css: 'inset: 0;' },
  { name: 'inset-x-0', css: 'inset-inline: 0;' },
  { name: 'inset-y-0', css: 'inset-block: 0;' },
  // Resets to nothing: margin, padding, gap.
  { name: 'm-0', css: 'margin: 0;' },
  { name: 'mx-0', css: 'margin-inline: 0;' },
  { name: 'my-0', css: 'margin-block: 0;' },
  { name: 'ms-0', css: 'margin-inline-start: 0;' },
  { name: 'me-0', css: 'margin-inline-end: 0;' },
  { name: 'mt-0', css: 'margin-top: 0;' },
  { name: 'mr-0', css: 'margin-right: 0;' },
  { name: 'mb-0', css: 'margin-bottom: 0;' },
  { name: 'ml-0', css: 'margin-left: 0;' },
  { name: 'p-0', css: 'padding: 0;' },
  { name: 'px-0', css: 'padding-inline: 0;' },
  { name: 'py-0', css: 'padding-block: 0;' },
  { name: 'ps-0', css: 'padding-inline-start: 0;' },
  { name: 'pe-0', css: 'padding-inline-end: 0;' },
  { name: 'pt-0', css: 'padding-top: 0;' },
  { name: 'pr-0', css: 'padding-right: 0;' },
  { name: 'pb-0', css: 'padding-bottom: 0;' },
  { name: 'pl-0', css: 'padding-left: 0;' },
  { name: 'gap-0', css: 'gap: 0;' },
  { name: 'gap-x-0', css: 'column-gap: 0;' },
  { name: 'gap-y-0', css: 'row-gap: 0;' },
];

/** Role tokens with no Tailwind namespace: exposed as generated `@utility` classes. */
export function utilityEntries(
  tokens: ParsedTokens,
): { name: string; css: string; token: string }[] {
  const out: { name: string; css: string; token: string }[] = [];
  for (const name of tokens.root.keys()) {
    const m = /^--duration-(.+)$/.exec(name);
    if (m)
      out.push({
        name: `duration-${m[1]}`,
        token: name,
        css: `transition-duration: var(${name});`,
      });
  }
  if (tokens.root.has('--layout-tablet-columns')) {
    out.push({
      name: 'grid-cols-layout-tablet-columns',
      token: '--layout-tablet-columns',
      css: 'grid-template-columns: repeat(var(--layout-tablet-columns), minmax(0, 1fr));',
    });
  }
  // Zero (README "How to use it", rule 1, 0.6.0): a unitless 0 is allowed, with no token, for
  // position offsets and for margin, padding and gap resets. The theme has no spacing scale, so
  // Tailwind emits nothing for `top-0` and friends: generate them here, value 0 only.
  for (const z of zeroUtilities) out.push({ name: z.name, token: '0', css: z.css });
  if (tokens.root.has('--font-numeric')) {
    out.push({
      name: 'font-numeric',
      token: '--font-numeric',
      css: 'font-variant-numeric: var(--font-numeric);',
    });
  }
  return out;
}

const HEADER = (version: string) => `/*
 * GENERATED FILE. Do not edit by hand: run \`pnpm tokens\` (packages/design-system/scripts/generate-tokens.ts).
 * Source: docs/design-system/tokens.css (its header reads version ${version}).
 * Drift check: \`pnpm tokens:check\` and the design-system test suite.
 */
`;

export function generateTokensCss(source: string, tokens: ParsedTokens): string {
  return `${HEADER(tokens.version)}\n${source}`;
}

function px(value: string): number {
  const m = /^(\d+)px$/.exec(value);
  if (!m) throw new Error(`Expected a px value, got ${value}`);
  return Number(m[1]);
}

function ms(value: string): number {
  const m = /^(\d+)ms$/.exec(value);
  if (!m) throw new Error(`Expected an ms value, got ${value}`);
  return Number(m[1]);
}

function resolveValue(tokens: ParsedTokens, value: string): string {
  const ref = /^var\((--[a-z0-9-]+)\)$/.exec(value);
  if (ref) {
    const next = tokens.root.get(ref[1]!);
    if (next === undefined) throw new Error(`Unknown token ${ref[1]}`);
    return resolveValue(tokens, next);
  }
  return value;
}

export function generateTokensTs(tokens: ParsedTokens): string {
  const roles = [...tokens.root.keys()].filter((n) => !isPalette(n));
  const lines: string[] = [];
  lines.push(HEADER(tokens.version).replace(/^\/\*/, '/**'));
  lines.push(
    '/** The version in the tokens.css header: the last design-system version that changed tokens.css. */',
    `export const TOKENS_VERSION = '${tokens.version}';`,
    '',
  );
  lines.push(
    '/** Every role token as a CSS var() reference, camelCased (--color-text-muted -> colorTextMuted). */',
  );
  lines.push('export const tokens = {');
  for (const n of roles) lines.push(`  ${camel(n)}: 'var(${n})',`);
  lines.push('} as const;', '');
  lines.push('export type TokenName = keyof typeof tokens;', '');
  lines.push('/** Role token names as written in tokens.css. */');
  lines.push('export const roleTokenNames = [');
  for (const n of roles) lines.push(`  '${n}',`);
  lines.push('] as const;', '');
  const dump = (label: string, doc: string, map: Map<string, string>) => {
    lines.push(`/** ${doc} */`);
    lines.push(`export const ${label}: Readonly<Record<string, string>> = {`);
    for (const [k, v] of map) lines.push(`  '${k}': ${JSON.stringify(v)},`);
    lines.push('};', '');
  };
  dump(
    'rootValues',
    'Declared values on :root (phone, the default), palette included.',
    tokens.root,
  );
  dump('tabletOverrides', 'Declared values on :root[data-device="tablet"].', tokens.tablet);
  dump(
    'reducedMotionOverrides',
    'Declared values under prefers-reduced-motion: reduce.',
    tokens.reducedMotion,
  );

  const get = (n: string) => {
    const v = tokens.root.get(n);
    if (v === undefined) throw new Error(`tokens.css is missing ${n}`);
    return resolveValue(tokens, v);
  };
  lines.push(
    '/** Breakpoints mirrored as numbers (custom properties cannot be read inside @media). */',
  );
  lines.push(`export const breakpointPhoneMax = ${px(get('--breakpoint-phone-max'))};`);
  lines.push(`export const breakpointTabletMin = ${px(get('--breakpoint-tablet-min'))};`, '');
  lines.push(
    '/** Timing tokens as numbers for JavaScript timers (ms unless the name says otherwise). */',
  );
  lines.push('export const timing = {');
  lines.push(`  toastDuration: ${ms(get('--toast-duration'))},`);
  lines.push(`  loadingShowDelay: ${ms(get('--loading-show-delay'))},`);
  lines.push(`  bannerAutoClearDuration: ${ms(get('--banner-auto-clear-duration'))},`);
  lines.push(`  /** seconds */`);
  lines.push(`  countdownLowThresholdUndo: ${Number(get('--countdown-low-threshold-undo'))},`);
  lines.push(`  /** minutes */`);
  lines.push(
    `  countdownWarningThresholdChoice: ${Number(get('--countdown-warning-threshold-choice'))},`,
  );
  lines.push('} as const;', '');
  return lines.join('\n');
}

export function generateThemeCss(tokens: ParsedTokens): string {
  const entries = themeEntries(tokens);
  const lines: string[] = [];
  lines.push(HEADER(tokens.version));
  lines.push('/*');
  lines.push(
    ' * Tailwind v4 theme. `--*: initial` turns OFF every default (palette, spacing scale, font',
  );
  lines.push(
    ' * sizes, radii, shadows, breakpoints ...). Each line maps one role token; `inline` makes the',
  );
  lines.push(
    ' * utility use var(--role-token) directly and `reference` stops Tailwind emitting its own',
  );
  lines.push(
    ' * variables, so the role tokens in tokens.css stay the only definitions and the tablet and',
  );
  lines.push(' * reduced-motion overrides apply. Palette tokens are never mapped.');
  lines.push(' */');
  lines.push('@theme inline reference {');
  lines.push('  --*: initial;');
  for (const e of entries) {
    lines.push(`  ${e.themeVar}: var(${e.token}); /* ${e.example} */`);
    const t = /^--text-(.+)$/.exec(e.themeVar);
    if (t && textLineHeight[t[1]!]) {
      lines.push(`  ${e.themeVar}--line-height: var(${textLineHeight[t[1]!]});`);
    }
  }
  const bp = tokens.root.get('--breakpoint-tablet-min');
  if (bp) {
    lines.push(
      '  /* Media queries cannot read custom properties: the value is copied from the token. */',
    );
    lines.push(
      `  --breakpoint-tablet-min: ${bp}; /* tablet-min: variant (--breakpoint-tablet-min) */`,
    );
  }
  lines.push('}', '');
  for (const u of utilityEntries(tokens)) {
    lines.push(`@utility ${u.name} {`, `  ${u.css}`, '}', '');
  }
  return lines.join('\n');
}

export interface GeneratedFile {
  path: string;
  contents: string;
}

export function generateAll(source = readFileSync(sourcePath, 'utf8')): GeneratedFile[] {
  const tokens = parseTokens(source);
  return [
    { path: resolve(outDir, 'tokens.css'), contents: generateTokensCss(source, tokens) },
    { path: resolve(outDir, 'tokens.ts'), contents: generateTokensTs(tokens) },
    { path: resolve(outDir, 'theme.css'), contents: generateThemeCss(tokens) },
  ];
}

/** Returns the generated files whose contents on disk differ from a fresh generation. */
export function findDrift(read: (path: string) => string | undefined): string[] {
  return generateAll()
    .filter((f) => read(f.path) !== f.contents)
    .map((f) => f.path);
}
