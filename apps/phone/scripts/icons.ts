/**
 * Home Screen app files for the phone (design system 0.8.0 patterns.md §19; phone flow copy deck
 * §5.2 app.name / app.short_name / app.title).
 *
 * Sources (owned by UI, read only here): the four SVG drawings in docs/brand/level-brew/icon/:
 *   level-brew-icon.svg            master, purpose "any"  -> apple-touch-icon 180, icon-192, icon-512
 *   level-brew-icon-maskable.svg   maskable               -> icon-maskable-512
 *   level-brew-icon-monochrome.svg one colour, 96 px      -> badge-96 (transparent)
 *   favicon.svg                    its own drawing        -> favicon.svg (copied as is), favicon.ico (32 + 16)
 * The PNGs are rendered by Chromium through Playwright (already a dev dependency, so no new
 * package) and re-encoded into a fixed PNG container. The SVG files hold resolved hex colours, not
 * var(): `iconDrift()` fails when those colours (or the manifest, the theme-color meta and the
 * rendered pixels) stop matching the role tokens in docs/design-system/tokens.css, and when a
 * source SVG changed since the PNGs were exported (hashes in icons.lock.json). That is the drift
 * check patterns.md §19 asks for; it runs inside `pnpm test` (App.test.tsx) and `pnpm tokens:check`.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { rootValues } from '@levelbrew/design-system/tokens';
import { phoneCopy } from '@levelbrew/orders';
import { chromium } from '@playwright/test';
import { decodePng, encodeIco, encodePng, hexToRgb } from './raster.ts';

export const phoneRoot = resolve(import.meta.dirname, '..');
export const repoRoot = resolve(phoneRoot, '../..');
const publicDir = resolve(phoneRoot, 'public');
export const sourceDir = resolve(repoRoot, 'docs/brand/level-brew/icon');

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

/** A token's value as the uppercase #RRGGBB the manifest, meta tag and SVG files use. */
export const hexOf = (name: string) => tokenValue(name).toUpperCase();

export interface GeneratedFile {
  /** Path relative to apps/phone (or `../tablet/...` for the tablet's copies). */
  path: string;
  content: Buffer | string;
}

/** Icon files that carry resolved role colours, and the roles they must equal. */
const roleColours = {
  surfaceInverse: '--color-surface-inverse', // icon background
  textInverse: '--color-text-inverse', // cup and steam
  brandAccent: '--color-brand-accent', // level line
  bgPage: '--color-bg-page', // manifest theme_color and background_color, meta theme-color
};

// Relative to the manifest, so the app also works from a sub-folder such as GitHub Pages'
// /cafe-apps/phone/ (ADR 0006). id, start_url and scope './' are the phone app's root.
export const MANIFEST_ICONS = [
  { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];

const HEAD_START =
  '<!-- generated:head (pnpm --filter @levelbrew/phone icons; do not edit by hand) -->';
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

/** The tablet's tab icon: the same two favicon files and links (patterns.md §19 intro). */
export const TABLET_FAVICON_LINKS = [
  '<link rel="icon" href="/favicon.ico" sizes="32x32" />',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
];

const sources = {
  master: 'level-brew-icon.svg',
  maskable: 'level-brew-icon-maskable.svg',
  monochrome: 'level-brew-icon-monochrome.svg',
  favicon: 'favicon.svg',
} as const;

const readSource = (name: string) => readFileSync(resolve(sourceDir, name), 'utf8');
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** Colours used by the markup (comments removed), uppercase, in a stable order. */
export function svgColours(svg: string): string[] {
  const markup = svg.replace(/<!--[\s\S]*?-->/g, '');
  return [
    ...new Set([...markup.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toUpperCase())),
  ].sort();
}

/** Problems with the colours in the SVG sources compared with the role tokens (empty = fine). */
export function svgColourProblems(read: (name: string) => string = readSource): string[] {
  const problems: string[] = [];
  const inv = hexOf(roleColours.surfaceInverse);
  const cup = hexOf(roleColours.textInverse);
  const gold = hexOf(roleColours.brandAccent);
  const expectFull = [inv, cup, gold].sort();
  for (const name of [sources.master, sources.maskable, sources.favicon]) {
    const svg = read(name);
    const got = svgColours(svg);
    if (got.join() !== expectFull.join())
      problems.push(`${name}: colours ${got.join(' ')} should be ${expectFull.join(' ')}`);
    const rect = /<rect[^>]*fill="(#[0-9a-fA-F]{6})"/.exec(svg.replace(/<!--[\s\S]*?-->/g, ''));
    if (!rect || rect[1]!.toUpperCase() !== inv)
      problems.push(`${name}: background rect fill should be ${inv} (--color-surface-inverse)`);
    if (!new RegExp(`<g[^>]*stroke="${cup}"`, 'i').test(svg))
      problems.push(`${name}: cup stroke should be ${cup} (--color-text-inverse)`);
    if (!new RegExp(`<path[^>]*stroke="${gold}"`, 'i').test(svg))
      problems.push(`${name}: level line stroke should be ${gold} (--color-brand-accent)`);
  }
  const mono = svgColours(read(sources.monochrome));
  if (mono.join() !== '#000000')
    problems.push(`${sources.monochrome}: should use only #000000, found ${mono.join(' ')}`);
  return problems;
}

/** Every file that can be generated without a browser (text, copies and the source hashes). */
export async function generateTextFiles(): Promise<GeneratedFile[]> {
  const pageHex = hexOf(roleColours.bgPage);
  const manifest = {
    id: './',
    name: phoneCopy['app.name'],
    short_name: phoneCopy['app.short_name'],
    start_url: './',
    scope: './',
    display: 'standalone',
    theme_color: pageHex,
    background_color: pageHex,
    lang: 'en-US',
    dir: 'ltr',
    icons: MANIFEST_ICONS,
  };
  const lucideNotice = readFileSync(
    resolve(repoRoot, 'packages/design-system/ICONS-LICENSE.md'),
    'utf8',
  );
  const licence = [
    '# Icon licences (phone app)',
    '',
    "The app icon, Apple touch icon, Android notification badge and favicons in this folder are LEVEL Brew's own artwork (sources in `docs/brand/level-brew/icon/`, exported by `apps/phone/scripts/generate-icons.ts`). They are not Lucide icons, so no Lucide notice is needed for them (design system 0.8.0 patterns.md §19.5).",
    '',
    'The in-app icons (inside the app, not in this folder) are Lucide, used through the pinned `lucide-react` package; their notices, copied from `packages/design-system/ICONS-LICENSE.md`, follow. The two fonts are under the SIL Open Font License 1.1: see `NOTICE` and `packages/design-system/src/fonts/`.',
    '',
    lucideNotice.slice(lucideNotice.indexOf('```text')),
  ].join('\n');
  const lock = Object.fromEntries(
    Object.values(sources).map((name) => [name, sha256(readSource(name))]),
  );
  const favicon = readSource(sources.favicon);
  const html = readFileSync(resolve(phoneRoot, 'index.html'), 'utf8');
  const tabletHtml = readFileSync(resolve(repoRoot, 'apps/tablet/index.html'), 'utf8');
  return [
    { path: 'public/favicon.svg', content: favicon },
    { path: '../tablet/public/favicon.svg', content: favicon },
    { path: 'public/manifest.webmanifest', content: JSON.stringify(manifest, null, 2) + '\n' },
    { path: 'public/ICONS-LICENSE.md', content: licence },
    {
      path: 'scripts/icons.lock.json',
      content: JSON.stringify({ sourceSha256: lock }, null, 2) + '\n',
    },
    { path: 'index.html', content: withHeadBlock(html, pageHex) },
    { path: '../tablet/index.html', content: withTabletFavicon(tabletHtml) },
  ];
}

/** The tablet's index.html with the two favicon links present exactly once, after <title>. */
export function withTabletFavicon(html: string): string {
  const stripped = html
    .split('\n')
    .filter((l) => !TABLET_FAVICON_LINKS.includes(l.trim()))
    .join('\n');
  return stripped.replace(
    /(\n[ \t]*<title>[^\n]*<\/title>)/,
    `$1\n${TABLET_FAVICON_LINKS.map((l) => `    ${l}`).join('\n')}`,
  );
}

/** Render an SVG to PNG pixels with Chromium (deterministic for one browser build). */
async function render(
  jobs: { svg: string; size: number; transparent: boolean }[],
): Promise<Buffer[]> {
  const browser = await chromium.launch();
  try {
    const out: Buffer[] = [];
    for (const job of jobs) {
      const page = await browser.newPage({
        viewport: { width: job.size, height: job.size },
        deviceScaleFactor: 1,
      });
      const src = `data:image/svg+xml;base64,${Buffer.from(job.svg).toString('base64')}`;
      await page.setContent(
        `<!doctype html><html><body style="margin:0;background:transparent"><img id="i" alt="" src="${src}" style="display:block;width:${job.size}px;height:${job.size}px"></body></html>`,
      );
      await page.evaluate(() => (document.getElementById('i') as HTMLImageElement).decode());
      const png = await page.screenshot({
        omitBackground: job.transparent,
        clip: { x: 0, y: 0, width: job.size, height: job.size },
      });
      await page.close();
      const px = decodePng(png);
      out.push(
        job.transparent ? encodePng(rgbaOf(px), job.size, 4) : encodePng(rgbOf(px), job.size, 3),
      );
    }
    return out;
  } finally {
    await browser.close();
  }
}

type Decoded = ReturnType<typeof decodePng>;
function rgbaOf(px: Decoded): Buffer {
  if (px.channels === 4) return px.data;
  const out = Buffer.alloc(px.width * px.height * 4, 255);
  for (let i = 0; i < px.width * px.height; i++) px.data.copy(out, i * 4, i * 3, i * 3 + 3);
  return out;
}
function rgbOf(px: Decoded): Buffer {
  if (px.channels === 3) return px.data;
  const out = Buffer.alloc(px.width * px.height * 3);
  for (let i = 0; i < px.width * px.height; i++) px.data.copy(out, i * 3, i * 4, i * 4 + 3);
  return out;
}

/** The PNG and ICO files (needs Chromium: `pnpm test:e2e:install` once). */
export async function generateRasterFiles(): Promise<GeneratedFile[]> {
  const master = readSource(sources.master);
  const maskable = readSource(sources.maskable);
  const mono = readSource(sources.monochrome);
  const fav = readSource(sources.favicon);
  const [a180, a192, a512, m512, badge, f32, f16] = await render([
    { svg: master, size: 180, transparent: false },
    { svg: master, size: 192, transparent: false },
    { svg: master, size: 512, transparent: false },
    { svg: maskable, size: 512, transparent: false },
    { svg: mono, size: 96, transparent: true },
    { svg: fav, size: 32, transparent: false },
    { svg: fav, size: 16, transparent: false },
  ]);
  return [
    { path: 'public/apple-touch-icon.png', content: a180! },
    { path: 'public/icon-192.png', content: a192! },
    { path: 'public/icon-512.png', content: a512! },
    { path: 'public/icon-maskable-512.png', content: m512! },
    { path: 'public/badge-96.png', content: badge! },
    {
      path: 'public/favicon.ico',
      content: encodeIco([
        { png: f32!, size: 32 },
        { png: f16!, size: 16 },
      ]),
    },
    {
      path: '../tablet/public/favicon.ico',
      content: encodeIco([
        { png: f32!, size: 32 },
        { png: f16!, size: 16 },
      ]),
    },
  ];
}

export async function generateIcons(): Promise<GeneratedFile[]> {
  return [...(await generateTextFiles()), ...(await generateRasterFiles())];
}

const near = (a: number, b: number, tol = 2) => Math.abs(a - b) <= tol;

/** Checks on the exported pixels: sizes, opacity and the role colours actually drawn. */
export function pixelProblems(read: (path: string) => Buffer | null): string[] {
  const problems: string[] = [];
  const inv = hexToRgb(hexOf(roleColours.surfaceInverse));
  const cup = hexToRgb(hexOf(roleColours.textInverse));
  const gold = hexToRgb(hexOf(roleColours.brandAccent));
  const has = (px: Decoded, c: [number, number, number]) => {
    for (let i = 0; i < px.width * px.height; i++) {
      const o = i * px.channels;
      if (near(px.data[o]!, c[0]) && near(px.data[o + 1]!, c[1]) && near(px.data[o + 2]!, c[2]))
        return true;
    }
    return false;
  };
  const opaque = (path: string, size: number, png: Buffer | null) => {
    if (!png) return problems.push(`${path}: missing`);
    const px = decodePng(png);
    if (px.width !== size || px.height !== size)
      return problems.push(`${path}: is ${px.width}x${px.height}, should be ${size}x${size}`);
    for (const [x, y] of [
      [0, 0],
      [size - 1, 0],
      [0, size - 1],
      [size - 1, size - 1],
    ] as const) {
      const o = (y * size + x) * px.channels;
      if (px.channels === 4 && px.data[o + 3] !== 255)
        problems.push(`${path}: corner pixel is not opaque`);
      if (
        !near(px.data[o]!, inv[0]) ||
        !near(px.data[o + 1]!, inv[1]) ||
        !near(px.data[o + 2]!, inv[2])
      )
        problems.push(`${path}: background is not ${hexOf(roleColours.surfaceInverse)}`);
    }
    if (!has(px, cup))
      problems.push(`${path}: no pixel of the cup colour ${hexOf(roleColours.textInverse)}`);
    if (size >= 96 && !has(px, gold))
      problems.push(`${path}: no pixel of the level-line colour ${hexOf(roleColours.brandAccent)}`);
    return undefined;
  };
  for (const [p, s] of [
    ['public/apple-touch-icon.png', 180],
    ['public/icon-192.png', 192],
    ['public/icon-512.png', 512],
    ['public/icon-maskable-512.png', 512],
  ] as const)
    opaque(p, s, read(p));
  // Badge: transparent, one colour, clear margin.
  const badge = read('public/badge-96.png');
  if (!badge) problems.push('public/badge-96.png: missing');
  else {
    const px = decodePng(badge);
    if (px.channels !== 4 || px.width !== 96 || px.height !== 96)
      problems.push('public/badge-96.png: must be 96x96 RGBA');
    else {
      let solid = 0;
      let edge = 0;
      for (let y = 0; y < 96; y++)
        for (let x = 0; x < 96; x++) {
          const o = (y * 96 + x) * 4;
          const a = px.data[o + 3]!;
          if (a === 255) solid++;
          if (a > 0 && (x < 7 || y < 7 || x >= 89 || y >= 89)) edge++;
          if (a > 0 && (px.data[o] !== 0 || px.data[o + 1] !== 0 || px.data[o + 2] !== 0))
            problems.push('public/badge-96.png: not one colour');
        }
      if (solid === 0) problems.push('public/badge-96.png: has no opaque pixel');
      if (solid > 96 * 96 * 0.6) problems.push('public/badge-96.png: looks like a filled square');
      if (edge > 0) problems.push('public/badge-96.png: art closer than 7 px to the edge');
    }
  }
  // ICO: 32 and 16 images, in that order.
  for (const path of ['public/favicon.ico', '../tablet/public/favicon.ico']) {
    const ico = read(path);
    if (!ico) {
      problems.push(`${path}: missing`);
      continue;
    }
    const count = ico.readUInt16LE(4);
    const sizes: number[] = [];
    for (let i = 0; i < count; i++) {
      const size = ico[6 + i * 16]!;
      sizes.push(size);
      const len = ico.readUInt32LE(6 + i * 16 + 8);
      const off = ico.readUInt32LE(6 + i * 16 + 12);
      opaque(`${path} (${size}px image)`, size, ico.subarray(off, off + len));
    }
    if (sizes.join() !== '32,16') problems.push(`${path}: images are ${sizes.join()}, need 32,16`);
  }
  return problems;
}

/**
 * Everything that has drifted (empty = none):
 *  - generated text files that differ from a fresh generation (manifest colours and names,
 *    meta theme-color, favicon links, favicon.svg copies, licence note, source hashes);
 *  - the hex colours in the SVG sources against the role tokens;
 *  - exported pixels (sizes, background, cup, level line, badge alpha) against the role tokens;
 *  - exported files with no recorded source hash (the lock file covers a changed source).
 * No browser is needed: the PNG and ICO bytes are checked by decoding them, not re-rendered, so
 * the check does not depend on one machine's Chromium build.
 */
export async function iconDrift(): Promise<string[]> {
  const out: string[] = [];
  const read = (p: string): Buffer | null => {
    try {
      return readFileSync(resolve(phoneRoot, p));
    } catch {
      return null;
    }
  };
  for (const f of await generateTextFiles()) {
    const current = read(f.path);
    const want = typeof f.content === 'string' ? Buffer.from(f.content, 'utf8') : f.content;
    if (!current || !current.equals(want)) out.push(f.path);
  }
  out.push(...svgColourProblems());
  out.push(...pixelProblems(read));
  return out;
}

export { publicDir };
