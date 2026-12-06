/**
 * CSS check: compiles the Tailwind utilities that the workspace's source files actually use,
 * with the design-system theme, and reports any utility that does not resolve to a token:
 *   - arbitrary values or properties (`p-[13px]`, `[mask:...]`, `bg-[var(--x)]`),
 *   - raw lengths, times or percentages (`border` = 1px, `duration-200`, `opacity-50`),
 *   - raw colours (hex, rgb(), hsl(), oklch()),
 *   - bare numbers for z-index, opacity, line-height or font-weight (`z-10`, `leading-none`).
 * Classes that the theme doesn't know (e.g. `bg-red-500`) compile to nothing and are reported
 * separately by `unknownClasses` for the class lists we can see statically.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { packageRoot, repoRoot } from './token-pipeline.ts';

export const defaultSources = [
  { base: resolve(packageRoot, 'src'), pattern: '**/*.{ts,tsx}', negated: false },
  { base: resolve(repoRoot, 'apps/phone/src'), pattern: '**/*.{ts,tsx,html}', negated: false },
  { base: resolve(repoRoot, 'apps/tablet/src'), pattern: '**/*.{ts,tsx,html}', negated: false },
  { base: resolve(repoRoot, 'apps/phone'), pattern: 'index.html', negated: false },
  { base: resolve(repoRoot, 'apps/tablet'), pattern: 'index.html', negated: false },
  // Tests deliberately mention forbidden classes; they are not shipped.
  { base: resolve(packageRoot, 'src'), pattern: '**/*.test.{ts,tsx}', negated: true },
  { base: resolve(repoRoot, 'apps/phone/src'), pattern: '**/*.test.{ts,tsx}', negated: true },
  { base: resolve(repoRoot, 'apps/tablet/src'), pattern: '**/*.test.{ts,tsx}', negated: true },
];

/** Selectors allowed to carry raw values (Tailwind's own accessibility helper). */
const allowedSelectors = new Set(['.sr-only', '.not-sr-only']);
/** Whole-box values: full width (`w-full`) and full viewport height (`min-h-viewport`, T0). */
const allowedValues = new Set(['100%', '100dvh']);

export interface Violation {
  selector: string;
  declaration: string;
  reason: string;
}

async function compiler() {
  const input = [
    '@layer theme, base, components, utilities;',
    '@import "tailwindcss/utilities.css" layer(utilities);',
    `@import "${resolve(packageRoot, 'src/tokens/theme.css')}";`,
    `@import "${resolve(packageRoot, 'src/styles/utilities.css')}";`,
  ].join('\n');
  return compile(input, { base: packageRoot, onDependency: () => {} });
}

export async function buildUtilities(candidates: string[]): Promise<string> {
  const c = await compiler();
  return c.build(candidates);
}

export function scanCandidates(sources = defaultSources): string[] {
  return new Scanner({ sources }).scan();
}

interface Rule {
  selector: string;
  declarations: string[];
}

/** Minimal CSS walker: returns style rules inside `@layer utilities`, flattening nested at-rules. */
export function utilityRules(css: string): Rule[] {
  const start = css.indexOf('@layer utilities {');
  if (start < 0) return [];
  const rules: Rule[] = [];
  const stack: string[] = [];
  let buf = '';
  let i = start + '@layer utilities {'.length;
  let depth = 1;
  for (; i < css.length && depth > 0; i++) {
    const ch = css[i]!;
    if (ch === '{') {
      stack.push(buf.trim());
      buf = '';
      depth++;
    } else if (ch === '}') {
      const body = buf.trim();
      const head = stack.pop() ?? '';
      if (body && !head.startsWith('@')) {
        const selector = [...stack.filter((s) => !s.startsWith('@')), head].join(' ').trim();
        rules.push({
          selector,
          declarations: body
            .split(';')
            .map((d) => d.trim())
            .filter(Boolean),
        });
      }
      buf = '';
      depth--;
    } else if (ch === ';' && stack.length > 0) {
      buf += ch;
    } else {
      buf += ch;
    }
  }
  return rules;
}

const unitRe =
  /(?<![\w-])(-?\d*\.?\d+)(px|rem|em|ms|s|vh|vw|dvh|dvw|svh|svw|lvh|lvw|vmin|vmax|ch|ex|%|deg)(?![\w-])/g;
const colourRe = /#[0-9a-fA-F]{3,8}\b|\b(rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|hwb)\(/;
const bareNumberProps = new Set([
  'z-index',
  'opacity',
  'line-height',
  'font-weight',
  '--tw-leading',
]);

export function findViolations(css: string): Violation[] {
  const out: Violation[] = [];
  for (const rule of utilityRules(css)) {
    const base = rule.selector.split(/[ :]/)[0] ?? rule.selector;
    if (rule.selector.includes('\\[')) {
      out.push({ selector: rule.selector, declaration: '', reason: 'arbitrary value or variant' });
      continue;
    }
    if (allowedSelectors.has(base)) continue;
    for (const decl of rule.declarations) {
      const colon = decl.indexOf(':');
      const prop = decl.slice(0, colon).trim();
      const value = decl.slice(colon + 1).trim();
      for (const m of value.matchAll(unitRe)) {
        const n = Number(m[1]);
        if (n === 0 || allowedValues.has(m[0])) continue;
        out.push({ selector: rule.selector, declaration: decl, reason: `raw value ${m[0]}` });
      }
      if (colourRe.test(value)) {
        out.push({ selector: rule.selector, declaration: decl, reason: 'raw colour' });
      }
      if (bareNumberProps.has(prop) && /^-?\d*\.?\d+$/.test(value) && Number(value) !== 0) {
        out.push({ selector: rule.selector, declaration: decl, reason: `raw number for ${prop}` });
      }
    }
  }
  return out;
}

/** Full check over the workspace sources. */
export async function checkWorkspaceCss(sources = defaultSources): Promise<Violation[]> {
  const css = await buildUtilities(scanCandidates(sources));
  return findViolations(css);
}

/** For tests: the hand-written utilities file must itself be token-only. */
export function readHandWrittenUtilities(): string {
  return readFileSync(resolve(packageRoot, 'src/styles/utilities.css'), 'utf8');
}

/** Prefixes of utilities used in this workspace; a class with one of these must compile. */
const utilityPrefixes = [
  'bg-',
  'text-',
  'border',
  'rounded',
  'shadow',
  'p-',
  'px-',
  'py-',
  'pt-',
  'pb-',
  'ps-',
  'pe-',
  'm-',
  'mx-',
  'my-',
  'mt-',
  'mb-',
  'ms-',
  'me-',
  'gap',
  'size-',
  'h-',
  'w-',
  'min-',
  'max-',
  'z-',
  'font-',
  'leading-',
  'items-',
  'justify-',
  'inset',
  'top-',
  'bottom-',
  'end-',
  'start-',
  'flex',
  'grid',
  'focus-',
  'icon-',
  'badge-',
  'tag-',
  'underline',
  'transition',
  'duration-',
  'ease-',
  'animate-',
  'enter-',
  'hover:',
  'active:',
  'last:',
  'has-',
  'group-',
  'peer-',
  'tablet-min:',
  'sr-only',
  'hidden',
  'block',
  'inline',
  'overflow',
  'shrink',
  'pointer-events',
  'cursor-',
  'appearance-',
  'self-',
  'order-',
  'ps-',
  'wrap-',
  'whitespace-',
];

/** Class tokens from className strings in the given .tsx files. */
export function classTokensFromSource(source: string): string[] {
  const out = new Set<string>();
  const literals = [
    ...source.matchAll(/className=\{?["'`]([^"'`]*)["'`]/g),
    ...source.matchAll(
      /(?:Classes|classes|const base|const btn|const divider|rowBase|const look)[^=]*=\s*[^;]*?["'`]([^"'`$]*)["'`]/g,
    ),
    ...source.matchAll(/["'`]((?:[a-z][\w:-]*\s+){1,}[a-z][\w:-]*)["'`]/g),
  ];
  for (const m of literals) {
    for (const token of (m[1] ?? '').split(/\s+/)) {
      if (!token || token.includes('${') || token.includes('{') || token.includes('}')) continue;
      if (utilityPrefixes.some((p) => token.startsWith(p))) out.add(token);
    }
  }
  return [...out];
}

/** Classes that look like utilities but produce no CSS (unknown to the token theme, or typos). */
export async function unknownClasses(tokensToCheck: string[]): Promise<string[]> {
  const c = await compiler();
  const unknown: string[] = [];
  for (const t of tokensToCheck) {
    const css = c.build([t]);
    if (
      !css.includes('@layer utilities {') ||
      !/\{[^}]*:[^}]*\}/.test(css.slice(css.indexOf('@layer utilities {') + 18))
    ) {
      unknown.push(t);
    }
  }
  return unknown;
}
