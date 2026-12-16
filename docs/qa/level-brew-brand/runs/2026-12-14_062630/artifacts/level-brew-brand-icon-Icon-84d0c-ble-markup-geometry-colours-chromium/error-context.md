# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/icon.spec.ts >> Icons (design) >> level-brew-icon-maskable.svg (maskable): markup, geometry, colours
- Location: level-brew-brand/icon.spec.ts:69:5

# Error details

```
Error: level-brew-icon-maskable.svg maskable within 32% radius (brief)

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0.32
Received:    0.3239340393835416
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
  3   | import { join } from 'node:path';
  4   | import { brandDir, ensureDir, qaOut, ratioHex } from './helpers';
  5   | 
  6   | // Source: docs/brand/level-brew/icon/*.svg (UI, 2026-12-14), direction-a-final-values.md (icon section),
  7   | // Chief of Staff brief of 2026-12-14: viewBox 1024; master drawn within 40% radius; maskable within the
  8   | // central 80% circle (40% radius, W3C safe zone) and, per the brief, 32%; monochrome one colour on transparent;
  9   | // favicon renders at 16 and 32 px; cup/steam/gold contrast against Espresso (WCAG 1.4.11, 3:1 for non-text).
  10  | // Geometry is measured from rendered pixels (SVG drawn as an image on a canvas), not from the path data.
  11  | // Output: docs/qa/level-brew-brand/icon/*.json and *.png
  12  | 
  13  | const iconDir = join(brandDir, 'icon');
  14  | const outDir = ensureDir(join(qaOut, 'icon'));
  15  | const files = readdirSync(iconDir).filter((f) => f.toLowerCase().endsWith('.svg')).sort();
  16  | const kind = (f: string) => (/maskable/i.test(f) ? 'maskable' : /mono/i.test(f) ? 'monochrome' : /favicon/i.test(f) ? 'favicon' : 'master');
  17  | const ESPRESSO = '#281810';
  18  | 
  19  | async function measure(page: import('@playwright/test').Page, svg: string, size: number) {
  20  |   const b64 = Buffer.from(svg).toString('base64');
  21  |   await page.setContent('<html><body style="margin:0"></body></html>');
  22  |   return page.evaluate(async ({ b64, size }) => {
  23  |     const img = new Image();
  24  |     img.src = 'data:image/svg+xml;base64,' + b64;
  25  |     await img.decode();
  26  |     const c = document.createElement('canvas');
  27  |     c.width = size; c.height = size;
  28  |     const ctx = c.getContext('2d', { willReadFrequently: true })!;
  29  |     ctx.drawImage(img, 0, 0, size, size);
  30  |     const d = ctx.getImageData(0, 0, size, size).data;
  31  |     const px = (x: number, y: number) => { const i = (y * size + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  32  |     const corner = px(0, 0);
  33  |     const cx = size / 2, cy = size / 2;
  34  |     let maxR = 0, minX = size, minY = size, maxX = -1, maxY = -1, nonBg = 0, transparent = 0, opaque = 0;
  35  |     const colors = new Map<string, number>();
  36  |     for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
  37  |       const i = (y * size + x) * 4;
  38  |       const a = d[i + 3];
  39  |       if (a === 0) transparent++;
  40  |       if (a > 250) opaque++;
  41  |       const dist = Math.abs(d[i] - corner[0]) + Math.abs(d[i + 1] - corner[1]) + Math.abs(d[i + 2] - corner[2]) + Math.abs(a - corner[3]);
  42  |       if (dist > 24) {
  43  |         nonBg++;
  44  |         const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
  45  |         if (r > maxR) maxR = r;
  46  |         if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  47  |       }
  48  |       if (a > 250) {
  49  |         const k = [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
  50  |         colors.set(k, (colors.get(k) || 0) + 1);
  51  |       }
  52  |     }
  53  |     const total = size * size;
  54  |     const topColors = [...colors.entries()].filter(([, n]) => n / total > 0.0005).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ hex: '#' + k.toUpperCase(), share: +(n / total).toFixed(4) }));
  55  |     // any pixel with alpha>128 and a colour different from the most common opaque colour (monochrome check)
  56  |     return { corner, maxRadiusFrac: maxR / size, bbox: [minX, minY, maxX, maxY], nonBgShare: nonBg / total, transparentShare: transparent / total, opaqueShare: opaque / total, topColors };
  57  |   }, { b64, size });
  58  | }
  59  | 
  60  | test.describe('Icons (design)', () => {
  61  |   test('files present', () => {
  62  |     const kinds = files.map(kind);
  63  |     for (const k of ['master', 'maskable', 'monochrome', 'favicon']) expect.soft(kinds, `a ${k} icon exists in docs/brand/level-brew/icon/`).toContain(k);
  64  |     writeFileSync(join(outDir, 'files.json'), JSON.stringify(files.map((f) => ({ f, kind: kind(f) })), null, 2));
  65  |   });
  66  | 
  67  |   for (const f of files) {
  68  |     const k = kind(f);
  69  |     test(`${f} (${k}): markup, geometry, colours`, async ({ page }, testInfo) => {
  70  |       const svg = readFileSync(join(iconDir, f), 'utf8');
  71  |       const root = svg.match(/<svg\b[^>]*>/i)![0];
  72  |       const attr = (n: string) => root.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1];
  73  |       const viewBox = attr('viewBox');
  74  |       const info: Record<string, unknown> = { file: f, kind: k, width: attr('width'), height: attr('height'), viewBox };
  75  |       if (k !== 'favicon') expect.soft(viewBox, `${f} viewBox`).toBe('0 0 1024 1024');
  76  |       else expect.soft(viewBox, `${f} viewBox is square`).toMatch(/^0 0 (\d+) \1$/);
  77  |       expect.soft(svg, `${f} has no var()/currentColor (resolved hex only)`).not.toMatch(/var\(|currentColor/i);
  78  |       expect.soft(svg, `${f} loads nothing external`).not.toMatch(/(?:href|src)="(?!#|data:)/i);
  79  |       expect.soft(svg, `${f} has no script`).not.toMatch(/<script/i);
  80  |       info.hasTitle = /<title>/i.test(svg);
  81  |       info.hexInMarkup = [...new Set((svg.match(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/g) || []).map((s) => s.toUpperCase()))];
  82  |       info.hasText = /<text\b/i.test(svg);
  83  | 
  84  |       const size = k === 'favicon' ? 256 : 1024;
  85  |       const m = await measure(page, svg, size);
  86  |       info.measured = m;
  87  |       if (k === 'master') {
  88  |         expect.soft(m.maxRadiusFrac, `${f} master drawn within 40% radius`).toBeLessThanOrEqual(0.4);
  89  |       }
  90  |       if (k === 'maskable') {
  91  |         expect.soft(m.maxRadiusFrac, `${f} maskable shapes within the central 80% circle (40% radius)`).toBeLessThanOrEqual(0.4);
> 92  |         expect.soft(m.maxRadiusFrac, `${f} maskable within 32% radius (brief)`).toBeLessThanOrEqual(0.32);
      |                                                                                 ^ Error: level-brew-icon-maskable.svg maskable within 32% radius (brief)
  93  |         expect.soft(m.transparentShare, `${f} maskable is full-bleed (no transparent pixels)`).toBe(0);
  94  |         const bgHex = '#' + (m.corner as number[]).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  95  |         expect.soft(bgHex, `${f} maskable background is Espresso`).toBe(ESPRESSO);
  96  |       }
  97  |       if (k === 'master') {
  98  |         const bgHex = '#' + (m.corner as number[]).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  99  |         info.cornerHex = bgHex;
  100 |       }
  101 |       if (k === 'monochrome') {
  102 |         expect.soft((m.corner as number[])[3], `${f} corner pixel is transparent`).toBe(0);
  103 |         expect.soft(m.transparentShare, `${f} has a transparent background`).toBeGreaterThan(0.3);
  104 |         expect.soft(m.topColors.length, `${f} has one opaque colour: ${JSON.stringify(m.topColors)}`).toBeLessThanOrEqual(1);
  105 |         expect.soft(info.hexInMarkup, `${f} markup uses one colour`).toHaveLength(1);
  106 |       }
  107 |       // contrast of every colour in the markup vs Espresso (non-text UI 3:1 where on Espresso)
  108 |       const vs = (info.hexInMarkup as string[]).filter((h) => h.length === 7).map((h) => ({ hex: h, vsEspresso: +ratioHex(h, ESPRESSO).toFixed(4) }));
  109 |       info.contrastVsEspresso = vs;
  110 |       if (k !== 'monochrome') {
  111 |         for (const v of vs) if (v.hex !== ESPRESSO) info[`note_${v.hex}`] = v.vsEspresso >= 3 ? 'meets 3:1 on Espresso' : 'BELOW 3:1 on Espresso';
  112 |       }
  113 |       writeFileSync(join(outDir, f.replace(/\.svg$/i, '') + '.json'), JSON.stringify(info, null, 2));
  114 |       testInfo.annotations.push({ type: 'icon', description: `${f} ${k}: max radius ${(m.maxRadiusFrac * 100).toFixed(1)}% bbox ${m.bbox}; colours in markup ${(info.hexInMarkup as string[]).join(' ')}` });
  115 |     });
  116 |   }
  117 | 
  118 |   for (const f of files.filter((x) => kind(x) === 'favicon')) {
  119 |     for (const px of [16, 32]) {
  120 |       test(`${f} renders at ${px} px`, async ({ page }) => {
  121 |         const svg = readFileSync(join(iconDir, f), 'utf8');
  122 |         const b64 = Buffer.from(svg).toString('base64');
  123 |         await page.setViewportSize({ width: 200, height: 200 });
  124 |         await page.setContent(`<html><body style="margin:0;background:#fff"><img id="i" alt="" src="data:image/svg+xml;base64,${b64}" width="${px}" height="${px}"></body></html>`);
  125 |         const el = page.locator('#i');
  126 |         await expect(el).toBeVisible();
  127 |         const name = f.replace(/\.svg$/i, '') + `-${px}`;
  128 |         await el.screenshot({ path: join(outDir, name + '.png') });
  129 |         // enlarged copy (nearest neighbour) for viewing
  130 |         await page.setContent(`<html><body style="margin:0;background:#fff"><img id="i" alt="" src="data:image/svg+xml;base64,${b64}" width="${px}" height="${px}" style="width:${px * 8}px;height:${px * 8}px;image-rendering:pixelated"></body></html>`);
  131 |         const m = await measure(page, svg, px);
  132 |         writeFileSync(join(outDir, name + '.json'), JSON.stringify(m, null, 2));
  133 |         expect.soft(m.nonBgShare, `${f} at ${px}px has a drawn shape distinct from its background`).toBeGreaterThan(0.05);
  134 |         expect.soft(m.topColors.length, `${f} at ${px}px has at least 2 colours`).toBeGreaterThanOrEqual(2);
  135 |         await page.setViewportSize({ width: px * 8, height: px * 8 });
  136 |         await page.setContent(`<html><body style="margin:0;background:#fff"><img alt="" src="data:image/svg+xml;base64,${b64}" style="width:${px * 8}px;height:${px * 8}px;image-rendering:pixelated;display:block"></body></html>`);
  137 |         await page.screenshot({ path: join(outDir, name + '-x8.png') });
  138 |       });
  139 |     }
  140 |   }
  141 | });
  142 | 
```