import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brandDir, ensureDir, qaOut, ratioHex } from './helpers';

// Source: docs/brand/level-brew/icon/*.svg (UI, 2026-12-14), direction-a-final-values.md (icon section),
// Chief of Staff brief of 2026-12-14: viewBox 1024; master drawn within 40% radius; maskable within the
// central 80% circle (40% radius, W3C safe zone) and, per the brief, 32%; monochrome one colour on transparent;
// favicon renders at 16 and 32 px; cup/steam/gold contrast against Espresso (WCAG 1.4.11, 3:1 for non-text).
// Geometry is measured from rendered pixels (SVG drawn as an image on a canvas), not from the path data.
// Output: docs/qa/level-brew-brand/icon/*.json and *.png

const iconDir = join(brandDir, 'icon');
const outDir = ensureDir(join(qaOut, 'icon'));
const files = readdirSync(iconDir).filter((f) => f.toLowerCase().endsWith('.svg')).sort();
const kind = (f: string) => (/maskable/i.test(f) ? 'maskable' : /mono/i.test(f) ? 'monochrome' : /favicon/i.test(f) ? 'favicon' : 'master');
const ESPRESSO = '#281810';

async function measure(page: import('@playwright/test').Page, svg: string, size: number) {
  // If the file is not well-formed XML (for example "--" inside a comment), an <img> cannot decode it.
  // The spec reports that separately (xmlProblems) and measures a copy with comments removed.
  const b64 = Buffer.from(svg.replace(/<!--[\s\S]*?-->/g, '')).toString('base64');
  await page.setContent('<html><body style="margin:0"></body></html>');
  return page.evaluate(async ({ b64, size }) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;base64,' + b64;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, size, size);
    const d = ctx.getImageData(0, 0, size, size).data;
    const px = (x: number, y: number) => { const i = (y * size + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
    const corner = px(0, 0);
    const cx = size / 2, cy = size / 2;
    let maxR = 0, minX = size, minY = size, maxX = -1, maxY = -1, nonBg = 0, transparent = 0, opaque = 0;
    const colors = new Map<string, number>();
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const a = d[i + 3];
      if (a === 0) transparent++;
      if (a > 250) opaque++;
      const dist = Math.abs(d[i] - corner[0]) + Math.abs(d[i + 1] - corner[1]) + Math.abs(d[i + 2] - corner[2]) + Math.abs(a - corner[3]);
      if (dist > 24) {
        nonBg++;
        const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (r > maxR) maxR = r;
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      if (a > 250) {
        const k = [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
        colors.set(k, (colors.get(k) || 0) + 1);
      }
    }
    const total = size * size;
    const topColors = [...colors.entries()].filter(([, n]) => n / total > 0.0005).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ hex: '#' + k.toUpperCase(), share: +(n / total).toFixed(4) }));
    // any pixel with alpha>128 and a colour different from the most common opaque colour (monochrome check)
    return { corner, maxRadiusFrac: maxR / size, bbox: [minX, minY, maxX, maxY], nonBgShare: nonBg / total, transparentShare: transparent / total, opaqueShare: opaque / total, topColors };
  }, { b64, size });
}

test.describe('Icons (design)', () => {
  test('files present', () => {
    const kinds = files.map(kind);
    for (const k of ['master', 'maskable', 'monochrome', 'favicon']) expect.soft(kinds, `a ${k} icon exists in docs/brand/level-brew/icon/`).toContain(k);
    writeFileSync(join(outDir, 'files.json'), JSON.stringify(files.map((f) => ({ f, kind: kind(f) })), null, 2));
  });

  for (const f of files) {
    const k = kind(f);
    test(`${f} (${k}): markup, geometry, colours`, async ({ page }, testInfo) => {
      const svg = readFileSync(join(iconDir, f), 'utf8');
      const root = svg.match(/<svg\b[^>]*>/i)![0];
      const attr = (n: string) => root.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1];
      const viewBox = attr('viewBox');
      const info: Record<string, unknown> = { file: f, kind: k, width: attr('width'), height: attr('height'), viewBox };
      // Brief says 1024; UI's own file header says the monochrome badge is 96 x 96 (Android notification badge, 24 dp at xxxhdpi).
      // Master and maskable must be 1024; monochrome is checked against its documented 96; favicon must be square.
      if (k === 'monochrome') expect.soft(viewBox, `${f} viewBox (documented 96 x 96 badge)`).toBe('0 0 96 96');
      else if (k !== 'favicon') expect.soft(viewBox, `${f} viewBox`).toBe('0 0 1024 1024');
      else expect.soft(viewBox, `${f} viewBox is square`).toMatch(/^0 0 (\d+) \1$/);
      // XML well-formedness: "--" is not allowed inside a comment, and a strict parser (rsvg, sharp, resvg, an <img>) rejects the file.
      const xmlProblems: string[] = [];
      for (const c of svg.match(/<!--[\s\S]*?-->/g) || []) if (c.slice(4, -3).includes('--')) xmlProblems.push('"--" inside a comment: ' + (c.slice(4, -3).match(/.{0,20}--.{0,20}/)?.[0] ?? '').replace(/\s+/g, ' '));
      info.xmlProblems = xmlProblems;
      expect.soft(xmlProblems, `${f} is well-formed XML (an <img> or a PNG exporter can read it)`).toEqual([]);
      if (xmlProblems.length) {
        const raw = await page.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/svg+xml;base64,' + b; try { await i.decode(); return 'decodes'; } catch (e) { return 'does NOT decode: ' + (e as Error).name; } }, Buffer.from(svg).toString('base64'));
        info.asShippedAsImage = raw;
      }
      expect.soft(svg, `${f} has no var()/currentColor (resolved hex only)`).not.toMatch(/var\(|currentColor/i);
      expect.soft(svg, `${f} loads nothing external`).not.toMatch(/(?:href|src)="(?!#|data:)/i);
      expect.soft(svg, `${f} has no script`).not.toMatch(/<script/i);
      info.hasTitle = /<title>/i.test(svg);
      info.hexInMarkup = [...new Set((svg.match(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/g) || []).map((s) => s.toUpperCase()))];
      info.hasText = /<text\b/i.test(svg);

      const size = k === 'favicon' ? 256 : k === 'monochrome' ? 384 : 1024;
      const m = await measure(page, svg, size);
      info.measured = m;
      if (k === 'master') {
        expect.soft(m.maxRadiusFrac, `${f} master drawn within 40% radius`).toBeLessThanOrEqual(0.4);
      }
      if (k === 'maskable') {
        expect.soft(m.maxRadiusFrac, `${f} maskable shapes within the central 80% circle (40% radius)`).toBeLessThanOrEqual(0.4);
        // The brief's 32% comes from UI's header ("about 332 px = 32%"); "about" is read as 32% plus 1 point of rounding.
        expect.soft(m.maxRadiusFrac, `${f} maskable within about 32% radius (UI's claim, 1 point tolerance)`).toBeLessThanOrEqual(0.33);
        expect.soft(m.transparentShare, `${f} maskable is full-bleed (no transparent pixels)`).toBe(0);
        const bgHex = '#' + (m.corner as number[]).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
        expect.soft(bgHex, `${f} maskable background is Espresso`).toBe(ESPRESSO);
      }
      if (k === 'master') {
        const bgHex = '#' + (m.corner as number[]).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
        info.cornerHex = bgHex;
      }
      if (k === 'monochrome') {
        expect.soft((m.corner as number[])[3], `${f} corner pixel is transparent`).toBe(0);
        expect.soft(m.transparentShare, `${f} has a transparent background`).toBeGreaterThan(0.3);
        expect.soft(m.topColors.length, `${f} has one opaque colour: ${JSON.stringify(m.topColors)}`).toBeLessThanOrEqual(1);
        expect.soft(info.hexInMarkup, `${f} markup uses one colour`).toHaveLength(1);
      }
      // contrast of every colour in the markup vs Espresso (non-text UI 3:1 where on Espresso)
      const vs = (info.hexInMarkup as string[]).filter((h) => h.length === 7).map((h) => ({ hex: h, vsEspresso: +ratioHex(h, ESPRESSO).toFixed(4) }));
      info.contrastVsEspresso = vs;
      if (k !== 'monochrome') {
        for (const v of vs) if (v.hex !== ESPRESSO) info[`note_${v.hex}`] = v.vsEspresso >= 3 ? 'meets 3:1 on Espresso' : 'BELOW 3:1 on Espresso';
      }
      writeFileSync(join(outDir, f.replace(/\.svg$/i, '') + '.json'), JSON.stringify(info, null, 2));
      testInfo.annotations.push({ type: 'icon', description: `${f} ${k}: max radius ${(m.maxRadiusFrac * 100).toFixed(1)}% bbox ${m.bbox}; colours in markup ${(info.hexInMarkup as string[]).join(' ')}` });
    });
  }

  for (const f of files.filter((x) => kind(x) === 'favicon')) {
    for (const px of [16, 32]) {
      test(`${f} renders at ${px} px`, async ({ page }) => {
        const svg = readFileSync(join(iconDir, f), 'utf8');
        const b64 = Buffer.from(svg).toString('base64');
        await page.setViewportSize({ width: 200, height: 200 });
        await page.setContent(`<html><body style="margin:0;background:#fff"><img id="i" alt="" src="data:image/svg+xml;base64,${b64}" width="${px}" height="${px}"></body></html>`);
        const el = page.locator('#i');
        await expect(el).toBeVisible();
        const name = f.replace(/\.svg$/i, '') + `-${px}`;
        await el.screenshot({ path: join(outDir, name + '.png') });
        // enlarged copy (nearest neighbour) for viewing
        await page.setContent(`<html><body style="margin:0;background:#fff"><img id="i" alt="" src="data:image/svg+xml;base64,${b64}" width="${px}" height="${px}" style="width:${px * 8}px;height:${px * 8}px;image-rendering:pixelated"></body></html>`);
        const m = await measure(page, svg, px);
        writeFileSync(join(outDir, name + '.json'), JSON.stringify(m, null, 2));
        expect.soft(m.nonBgShare, `${f} at ${px}px has a drawn shape distinct from its background`).toBeGreaterThan(0.05);
        expect.soft(m.topColors.length, `${f} at ${px}px has at least 2 colours`).toBeGreaterThanOrEqual(2);
        await page.setViewportSize({ width: px * 8, height: px * 8 });
        await page.setContent(`<html><body style="margin:0;background:#fff"><img alt="" src="data:image/svg+xml;base64,${b64}" style="width:${px * 8}px;height:${px * 8}px;image-rendering:pixelated;display:block"></body></html>`);
        await page.screenshot({ path: join(outDir, name + '-x8.png') });
      });
    }
  }
});
