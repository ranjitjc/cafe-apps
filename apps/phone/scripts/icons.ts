/**
 * Home Screen app files for the phone (design system 0.4.0 patterns.md §19; phone flow copy deck
 * §5.2 app.name / app.short_name / app.title). Everything is generated from:
 *   - the design tokens (`@kirks/design-system/tokens`, generated from docs/design-system/tokens.css):
 *     --color-action-primary (icon fill), --color-text-on-fill (glyph), --color-bg-page
 *     (theme_color, background_color), --icon-stroke-width;
 *   - Lucide `coffee` from the pinned lucide-react used by the design system;
 *   - the copy deck strings in `@kirks/orders`.
 * A rebrand changes the tokens (or the glyph) and runs `pnpm --filter @kirks/phone icons` again.
 * `icons:check` (and the test suite) fail when any generated file differs: the drift check.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rootValues } from '@kirks/design-system/tokens';
import { phoneCopy } from '@kirks/orders';
import {
  alphaPixels,
  encodeIco,
  encodePng,
  hexToRgb,
  opaquePixels,
  strokeCoverage,
  type StrokeLayout,
} from './raster.ts';

export const phoneRoot = resolve(import.meta.dirname, '..');
export const repoRoot = resolve(phoneRoot, '../..');
const publicDir = resolve(phoneRoot, 'public');

/** Resolve a role token to its value through var() references (rootValues = :root block). */
export function tokenValue(name: string): string {
  let v = rootValues[name];
  for (let i = 0; i < 10 && v && v.startsWith('var('); i++) {
    const ref = /^var\((--[a-z0-9-]+)\)$/.exec(v.trim())?.[1];
    v = ref ? rootValues[ref] : undefined;
  }
  if (!v) throw new Error(`Token ${name} has no value in tokens.css`);
  return v.trim();
}

function lucidePackageDir(): string {
  const req = createRequire(resolve(repoRoot, 'packages/design-system/package.json'));
  let dir = dirname(req.resolve('lucide-react'));
  for (let i = 0; i < 6; i++) {
    try {
      const pkg = JSON.parse(readFileSync(resolve(dir, 'package.json'), 'utf8')) as {
        name?: string;
      };
      if (pkg.name === 'lucide-react') return dir;
    } catch {
      // keep walking up
    }
    dir = dirname(dir);
  }
  throw new Error('lucide-react not found next to @kirks/design-system');
}

export async function coffeeGlyph(): Promise<{ paths: string[]; version: string }> {
  const dir = lucidePackageDir();
  const version = (
    JSON.parse(readFileSync(resolve(dir, 'package.json'), 'utf8')) as { version: string }
  ).version;
  const mod = (await import(pathToFileURL(resolve(dir, 'dist/esm/icons/coffee.mjs')).href)) as {
    __iconData: { node: [string, { d?: string }][] };
  };
  const paths = mod.__iconData.node
    .filter(([tag, attrs]) => tag === 'path' && attrs.d)
    .map(([, attrs]) => attrs.d!);
  return { paths, version };
}

export interface GeneratedFile {
  /** Path relative to apps/phone. */
  path: string;
  content: Buffer | string;
}

export const MANIFEST_ICONS = [
  { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];

const HEAD_START =
  '<!-- generated:head (pnpm --filter @kirks/phone icons; do not edit by hand) -->';
const HEAD_END = '<!-- /generated:head -->';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function headBlock(themeColor: string): string {
  return [
    HEAD_START,
    `    <title>${escapeHtml(phoneCopy['app.title'])}</title>`,
    `    <meta name="theme-color" content="${themeColor}" />`,
    `    <meta name="apple-mobile-web-app-title" content="${escapeHtml(phoneCopy['app.short_name'])}" />`,
    `    <meta name="apple-mobile-web-app-status-bar-style" content="default" />`,
    `    <link rel="manifest" href="/manifest.webmanifest" />`,
    `    <link rel="icon" href="/favicon.ico" sizes="32x32" />`,
    `    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
    `    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `    ${HEAD_END}`,
  ].join('\n');
}

/** index.html with its generated head block replaced. */
export function withHeadBlock(html: string, themeColor: string): string {
  const start = html.indexOf(HEAD_START);
  const end = html.indexOf(HEAD_END);
  if (start < 0 || end < 0)
    throw new Error('apps/phone/index.html lacks the generated:head markers');
  return html.slice(0, start) + headBlock(themeColor) + html.slice(end + HEAD_END.length);
}

export async function generateIcons(): Promise<GeneratedFile[]> {
  const fillHex = tokenValue('--color-action-primary');
  const glyphHex = tokenValue('--color-text-on-fill');
  const pageHex = tokenValue('--color-bg-page');
  const stroke = Number(tokenValue('--icon-stroke-width'));
  const fill = hexToRgb(fillHex);
  const glyph = hexToRgb(glyphHex);
  const { paths, version } = await coffeeGlyph();

  // App icon (19.2): full-bleed opaque fill, glyph box 60% of the canvas, centred.
  const appIcon = (size: number) => {
    const box = size * 0.6;
    const l: StrokeLayout = {
      size,
      scale: box / 24,
      offset: (size - box) / 2,
      strokeWidth: stroke,
    };
    return encodePng(opaquePixels(strokeCoverage(paths, l), size, fill, glyph), size, 3);
  };
  // Badge (19.3): glyph box = the whole canvas, one opaque colour on transparent.
  const badgeSize = 96;
  const badge = encodePng(
    alphaPixels(
      strokeCoverage(paths, {
        size: badgeSize,
        scale: badgeSize / 24,
        offset: 0,
        strokeWidth: stroke,
      }),
      badgeSize,
      glyph,
    ),
    badgeSize,
    4,
  );
  // Favicon (19.4): glyph box 75% of the canvas; 32 px ICO rendering of the same SVG.
  const favSize = 32;
  const favBox = favSize * 0.75;
  const favPng = encodePng(
    opaquePixels(
      strokeCoverage(paths, {
        size: favSize,
        scale: favBox / 24,
        offset: (favSize - favBox) / 2,
        strokeWidth: stroke,
      }),
      favSize,
      fill,
      glyph,
    ),
    favSize,
    3,
  );
  const svgCanvas = 24 / 0.75; // 32 units: the 24-unit glyph box is 75% of it
  const svgOffset = (svgCanvas - 24) / 2;
  const faviconSvg =
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 ${svgCanvas} ${svgCanvas}">`,
      `<!-- Icon: Lucide "coffee" (lucide-react ${version}), Lucide ISC License; derived from Feather, MIT License. See /ICONS-LICENSE.md. Generated from design tokens by apps/phone/scripts/generate-icons.ts. -->`,
      `<rect width="${svgCanvas}" height="${svgCanvas}" fill="${fillHex}"/>`,
      `<g transform="translate(${svgOffset} ${svgOffset})" fill="none" stroke="${glyphHex}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">`,
      ...paths.map((d) => `<path d="${d}"/>`),
      `</g>`,
      `</svg>`,
    ].join('\n') + '\n';

  const manifest = {
    id: '/',
    name: phoneCopy['app.name'],
    short_name: phoneCopy['app.short_name'],
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: pageHex,
    background_color: pageHex,
    lang: 'en-GB',
    dir: 'ltr',
    icons: MANIFEST_ICONS,
  };

  const licenceSource = readFileSync(
    resolve(repoRoot, 'packages/design-system/ICONS-LICENSE.md'),
    'utf8',
  );
  const licence = [
    '# Icon licences (phone app icons)',
    '',
    `The app icon, Apple touch icon, Android notification badge and favicons in this folder draw the Lucide \`coffee\` icon (lucide-react ${version}). Lucide is ISC; \`coffee\` came from Feather, so the Feather MIT notice applies as well (design system 0.4.0 patterns.md §19.5). Generated by \`apps/phone/scripts/generate-icons.ts\`; the full notices, copied from \`packages/design-system/ICONS-LICENSE.md\`, follow.`,
    '',
    licenceSource.slice(licenceSource.indexOf('```text')),
  ].join('\n');

  const html = readFileSync(resolve(phoneRoot, 'index.html'), 'utf8');

  return [
    { path: 'public/icon-192.png', content: appIcon(192) },
    { path: 'public/icon-512.png', content: appIcon(512) },
    { path: 'public/icon-maskable-512.png', content: appIcon(512) },
    { path: 'public/apple-touch-icon.png', content: appIcon(180) },
    { path: 'public/badge-96.png', content: badge },
    { path: 'public/favicon.ico', content: encodeIco(favPng, favSize) },
    { path: 'public/favicon.svg', content: faviconSvg },
    { path: 'public/manifest.webmanifest', content: JSON.stringify(manifest, null, 2) + '\n' },
    { path: 'public/ICONS-LICENSE.md', content: licence },
    { path: 'index.html', content: withHeadBlock(html, pageHex) },
  ];
}

/** Files whose content on disk differs from a fresh generation (empty = no drift). */
export async function iconDrift(): Promise<string[]> {
  const files = await generateIcons();
  const out: string[] = [];
  for (const f of files) {
    let current: Buffer | null = null;
    try {
      current = readFileSync(resolve(phoneRoot, f.path));
    } catch {
      current = null;
    }
    const want = typeof f.content === 'string' ? Buffer.from(f.content, 'utf8') : f.content;
    if (!current || !current.equals(want)) out.push(f.path);
  }
  return out;
}

export { publicDir };
