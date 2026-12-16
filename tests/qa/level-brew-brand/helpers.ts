import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import { repoRoot } from '../lib/checks';

// Helpers for the LEVEL Brew brand boards in docs/brand/level-brew/. lib/checks.ts `designUrl`
// only maps docs/ui/<feature>/, so this folder has its own file:// helper.

export const brandDir = join(repoRoot, 'docs', 'brand', 'level-brew');
export const qaOut = join(repoRoot, 'docs', 'qa', 'level-brew-brand');
export const shotsDir = join(qaOut, 'shots');
export const contrastDir = join(qaOut, 'contrast');

export function ensureDir(d: string) {
  mkdirSync(d, { recursive: true });
  return d;
}

export function brandUrl(file: string): string {
  return pathToFileURL(join(brandDir, file)).href;
}

export const BOARDS = [
  { key: 'a', file: 'direction-a-roast.html', name: 'Direction A Roast' },
  { key: 'b', file: 'direction-b-graphite.html', name: 'Direction B Graphite' },
  { key: 'c', file: 'direction-c-sunshine.html', name: 'Direction C Sunshine' },
] as const;
export const PAGES = [{ key: 'index', file: 'index.html', name: 'Index' }, ...BOARDS];

// ---- WCAG 2.x contrast ----
export type RGB = [number, number, number];
export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '').trim();
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function luminance([r, g, b]: RGB): number {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function ratioRgb(a: RGB, b: RGB): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
export function ratioHex(a: string, b: string): number {
  return ratioRgb(hexToRgb(a), hexToRgb(b));
}
export const trunc2 = (n: number) => Math.floor(n * 100 + 1e-9) / 100;
export const toHex = ([r, g, b]: RGB) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
