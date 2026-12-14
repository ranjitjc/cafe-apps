import { test, expect } from '@playwright/test';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '../lib/checks';
import { decodePng, readIco, hex2, tokenValues, type Png } from './png';
import { ratioHex } from './helpers';

// PWA assets as committed (files, no app needed). The same idea as Build's `icons:check`, written
// independently from the requirements.
// Sources: docs/design-system/tokens.css 0.8.0 (surface-inverse, text-inverse, brand-accent, bg-page),
// docs/brand/level-brew/direction-a-final-values.md (icon section), docs/design-system/patterns.md
// (app icon), the rebrand brief of 2026-12-14: sizes 180/192/512 (any and maskable), badge 96 with alpha,
// favicon.ico with 16 and 32, colours from the tokens, maskable safe zone, monochrome badge one colour.

const tok = tokenValues();
const ESPRESSO = tok['--color-surface-inverse']!;
const CREAM = tok['--color-text-inverse']!;
const GOLD = tok['--color-brand-accent']!;
const phonePublic = join(repoRoot, 'apps', 'phone', 'public');
const tabletPublic = join(repoRoot, 'apps', 'tablet', 'public');
const load = (f: string) => readFileSync(join(phonePublic, f));

const near = (a: number[], b: number[], tol = 24) => Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) + Math.abs(a[2]! - b[2]!) <= tol;
const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function stats(png: Png, bgHex: string) {
  const bg = rgbOf(bgHex);
  const cx = png.w / 2, cy = png.h / 2;
  let maxR = 0, nonBg = 0, transparent = 0, opaque = 0;
  const exact = new Map<string, number>();
  for (let y = 0; y < png.h; y++) for (let x = 0; x < png.w; x++) {
    const p = png.px(x, y);
    if (p[3] === 0) transparent++;
    if (p[3] === 255) opaque++;
    if (p[3] > 0 && !near(p, bg)) {
      nonBg++;
      maxR = Math.max(maxR, Math.hypot(x + 0.5 - cx, y + 0.5 - cy));
    }
    if (p[3] === 255) exact.set(hex2(p), (exact.get(hex2(p)) ?? 0) + 1);
  }
  const total = png.w * png.h;
  return { maxRadiusFrac: maxR / png.w, nonBgShare: nonBg / total, transparentShare: transparent / total, opaqueShare: opaque / total, exactShare: (hex: string) => (exact.get(hex.toUpperCase()) ?? 0) / total };
}
const corners = (png: Png) => [png.px(0, 0), png.px(png.w - 1, 0), png.px(0, png.h - 1), png.px(png.w - 1, png.h - 1)];

test.describe('PWA assets, files (design)', () => {
  test('the three colour roles the icons use exist in tokens.css and are the brand values', () => {
    expect(ESPRESSO).toBe('#281810');
    expect(CREAM).toBe('#F8F0E0');
    expect(GOLD).toBe('#E8A838');
    expect(tok['--color-bg-page']).toBe('#F8F0E0');
  });

  for (const [file, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['icon-maskable-512.png', 512], ['apple-touch-icon.png', 180]] as const) {
    test(`${file}: ${size}x${size}, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle`, () => {
      const png = decodePng(load(file));
      expect.soft([png.w, png.h], `${file} size`).toEqual([size, size]);
      const s = stats(png, ESPRESSO);
      expect.soft(s.opaqueShare, `${file} has no transparent or translucent pixel (iOS fills transparency with black)`).toBe(1);
      for (const [i, c] of corners(png).entries()) expect.soft(hex2(c), `${file} corner ${i} is surface-inverse`).toBe(ESPRESSO);
      expect.soft(s.exactShare(CREAM), `${file} contains the text-inverse cup colour exactly`).toBeGreaterThan(0.002);
      expect.soft(s.exactShare(GOLD), `${file} contains the brand-accent level line exactly`).toBeGreaterThan(0.0005);
      expect.soft(s.exactShare(ESPRESSO), `${file} is mostly surface-inverse`).toBeGreaterThan(0.5);
      expect.soft(s.maxRadiusFrac, `${file} drawing stays within the 40% radius circle (W3C maskable safe zone, also fine for 'any')`).toBeLessThanOrEqual(0.4);
      if (file.includes('maskable')) expect.soft(s.maxRadiusFrac, `${file} drawing within about 32% radius (UI's claim, 1 point tolerance)`).toBeLessThanOrEqual(0.33);
      test.info().annotations.push({ type: 'icon', description: `${file}: max radius ${(s.maxRadiusFrac * 100).toFixed(1)}%, cream ${(s.exactShare(CREAM) * 100).toFixed(2)}%, gold ${(s.exactShare(GOLD) * 100).toFixed(2)}%, chunks ${png.chunks.join(',')}` });
    });
  }

  test('badge-96.png: 96x96 with an alpha channel, transparent corners, one colour', () => {
    const png = decodePng(load('badge-96.png'));
    expect.soft([png.w, png.h]).toEqual([96, 96]);
    expect.soft(png.hasAlphaChannel, 'badge has an alpha channel').toBe(true);
    for (const [i, c] of corners(png).entries()) expect.soft(c[3], `badge corner ${i} is transparent`).toBe(0);
    const colours = new Set<string>();
    let visible = 0;
    for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
      const p = png.px(x, y);
      if (p[3] > 0) { visible++; colours.add(hex2(p)); }
    }
    expect.soft(colours.size, `badge uses one colour (Android tints it): ${[...colours].slice(0, 5).join(' ')}`).toBe(1);
    expect.soft(visible / 9216, 'badge is a shape, not a filled square and not empty').toBeGreaterThan(0.03);
    expect.soft(visible / 9216, 'badge is not a filled square').toBeLessThan(0.7);
  });

  test('favicon.ico holds 32 and 16 px images (PNG), each with the brand colours; the tablet copy is the same file', () => {
    const buf = load('favicon.ico');
    const entries = readIco(buf);
    expect.soft(entries.map((e) => `${e.w}x${e.h}`).sort(), 'ICO sizes').toEqual(['16x16', '32x32']);
    for (const e of entries) {
      expect.soft(e.isPng, `${e.w}px entry is PNG data`).toBe(true);
      const png = decodePng(e.bytes);
      expect.soft([png.w, png.h], `entry header matches its pixels`).toEqual([e.w, e.h]);
      const s = stats(png, ESPRESSO);
      expect.soft(s.nonBgShare, `${e.w}px favicon draws something distinct from Espresso`).toBeGreaterThan(0.05);
      expect.soft(s.exactShare(ESPRESSO) + s.transparentShare, `${e.w}px favicon background is Espresso or transparent`).toBeGreaterThan(0.3);
    }
    expect.soft(Buffer.compare(buf, readFileSync(join(tabletPublic, 'favicon.ico'))), 'tablet favicon.ico is the same bytes').toBe(0);
    expect.soft(Buffer.compare(load('favicon.svg'), readFileSync(join(tabletPublic, 'favicon.svg'))), 'tablet favicon.svg is the same bytes').toBe(0);
  });

  test('favicon.svg: resolved colours from the tokens, nothing external', () => {
    const svg = load('favicon.svg').toString('utf8');
    const hexes = [...new Set((svg.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((h) => h.toUpperCase()))];
    for (const h of hexes) expect.soft([ESPRESSO, CREAM, GOLD], `favicon.svg colour ${h} is a token value`).toContain(h);
    expect.soft(svg).not.toMatch(/var\(|currentColor|<script|href="(?!#)/i);
  });

  test('contrast of the icon parts on Espresso (WCAG 1.4.11 as a guide: 3:1)', () => {
    expect.soft(ratioHex(CREAM, ESPRESSO), 'cup on Espresso').toBeGreaterThanOrEqual(3);
    expect.soft(ratioHex(GOLD, ESPRESSO), 'gold on Espresso').toBeGreaterThanOrEqual(3);
  });

  test('manifest on disk: names, colours, three icons whose files exist at the declared sizes', () => {
    const m = JSON.parse(load('manifest.webmanifest').toString('utf8')) as Record<string, any>;
    expect.soft(m.name).toBe('LEVEL Brew');
    expect.soft(m.short_name).toBe('LEVEL Brew');
    expect.soft(String(m.theme_color).toUpperCase()).toBe(tok['--color-bg-page']);
    expect.soft(String(m.background_color).toUpperCase()).toBe(tok['--color-bg-page']);
    expect.soft(m.icons.length, 'at least 3 icons').toBeGreaterThanOrEqual(3);
    expect.soft(m.icons.some((i: any) => i.purpose === 'maskable'), 'a maskable icon').toBe(true);
    expect.soft(m.icons.some((i: any) => (i.purpose ?? 'any') === 'any' && i.sizes === '512x512'), 'an any icon at 512').toBe(true);
    for (const i of m.icons) {
      const f = join(phonePublic, String(i.src).replace(/^\//, ''));
      expect.soft(existsSync(f), `${i.src} exists`).toBe(true);
      if (!existsSync(f)) continue;
      const png = decodePng(readFileSync(f));
      expect.soft(`${png.w}x${png.h}`, `${i.src} real size vs declared`).toBe(i.sizes);
      expect.soft(i.type, `${i.src} type`).toBe('image/png');
      expect.soft(statSync(f).size, `${i.src} is small`).toBeLessThan(30_000);
    }
  });
});
