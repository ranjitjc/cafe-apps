# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/icon.spec.ts >> Icons (design) >> level-brew-icon.svg (master): markup, geometry, colours
- Location: level-brew-brand/icon.spec.ts:71:5

# Error details

```
Error: level-brew-icon.svg is well-formed XML (an <img> or a PNG exporter can read it)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "\"--\" inside a comment: ackground #281810 --palette-espresso-900",
+ ]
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
  20  |   // If the file is not well-formed XML (for example "--" inside a comment), an <img> cannot decode it.
  21  |   // The spec reports that separately (xmlProblems) and measures a copy with comments removed.
  22  |   const b64 = Buffer.from(svg.replace(/<!--[\s\S]*?-->/g, '')).toString('base64');
  23  |   await page.setContent('<html><body style="margin:0"></body></html>');
  24  |   return page.evaluate(async ({ b64, size }) => {
  25  |     const img = new Image();
  26  |     img.src = 'data:image/svg+xml;base64,' + b64;
  27  |     await img.decode();
  28  |     const c = document.createElement('canvas');
  29  |     c.width = size; c.height = size;
  30  |     const ctx = c.getContext('2d', { willReadFrequently: true })!;
  31  |     ctx.drawImage(img, 0, 0, size, size);
  32  |     const d = ctx.getImageData(0, 0, size, size).data;
  33  |     const px = (x: number, y: number) => { const i = (y * size + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  34  |     const corner = px(0, 0);
  35  |     const cx = size / 2, cy = size / 2;
  36  |     let maxR = 0, minX = size, minY = size, maxX = -1, maxY = -1, nonBg = 0, transparent = 0, opaque = 0;
  37  |     const colors = new Map<string, number>();
  38  |     for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
  39  |       const i = (y * size + x) * 4;
  40  |       const a = d[i + 3];
  41  |       if (a === 0) transparent++;
  42  |       if (a > 250) opaque++;
  43  |       const dist = Math.abs(d[i] - corner[0]) + Math.abs(d[i + 1] - corner[1]) + Math.abs(d[i + 2] - corner[2]) + Math.abs(a - corner[3]);
  44  |       if (dist > 24) {
  45  |         nonBg++;
  46  |         const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
  47  |         if (r > maxR) maxR = r;
  48  |         if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  49  |       }
  50  |       if (a > 250) {
  51  |         const k = [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
  52  |         colors.set(k, (colors.get(k) || 0) + 1);
  53  |       }
  54  |     }
  55  |     const total = size * size;
  56  |     const topColors = [...colors.entries()].filter(([, n]) => n / total > 0.0005).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ hex: '#' + k.toUpperCase(), share: +(n / total).toFixed(4) }));
  57  |     // any pixel with alpha>128 and a colour different from the most common opaque colour (monochrome check)
  58  |     return { corner, maxRadiusFrac: maxR / size, bbox: [minX, minY, maxX, maxY], nonBgShare: nonBg / total, transparentShare: transparent / total, opaqueShare: opaque / total, topColors };
  59  |   }, { b64, size });
  60  | }
  61  | 
  62  | test.describe('Icons (design)', () => {
  63  |   test('files present', () => {
  64  |     const kinds = files.map(kind);
  65  |     for (const k of ['master', 'maskable', 'monochrome', 'favicon']) expect.soft(kinds, `a ${k} icon exists in docs/brand/level-brew/icon/`).toContain(k);
  66  |     writeFileSync(join(outDir, 'files.json'), JSON.stringify(files.map((f) => ({ f, kind: kind(f) })), null, 2));
  67  |   });
  68  | 
  69  |   for (const f of files) {
  70  |     const k = kind(f);
  71  |     test(`${f} (${k}): markup, geometry, colours`, async ({ page }, testInfo) => {
  72  |       const svg = readFileSync(join(iconDir, f), 'utf8');
  73  |       const root = svg.match(/<svg\b[^>]*>/i)![0];
  74  |       const attr = (n: string) => root.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1];
  75  |       const viewBox = attr('viewBox');
  76  |       const info: Record<string, unknown> = { file: f, kind: k, width: attr('width'), height: attr('height'), viewBox };
  77  |       // Brief says 1024; UI's own file header says the monochrome badge is 96 x 96 (Android notification badge, 24 dp at xxxhdpi).
  78  |       // Master and maskable must be 1024; monochrome is checked against its documented 96; favicon must be square.
  79  |       if (k === 'monochrome') expect.soft(viewBox, `${f} viewBox (documented 96 x 96 badge)`).toBe('0 0 96 96');
  80  |       else if (k !== 'favicon') expect.soft(viewBox, `${f} viewBox`).toBe('0 0 1024 1024');
  81  |       else expect.soft(viewBox, `${f} viewBox is square`).toMatch(/^0 0 (\d+) \1$/);
  82  |       // XML well-formedness: "--" is not allowed inside a comment, and a strict parser (rsvg, sharp, resvg, an <img>) rejects the file.
  83  |       const xmlProblems: string[] = [];
  84  |       for (const c of svg.match(/<!--[\s\S]*?-->/g) || []) if (c.slice(4, -3).includes('--')) xmlProblems.push('"--" inside a comment: ' + (c.slice(4, -3).match(/.{0,20}--.{0,20}/)?.[0] ?? '').replace(/\s+/g, ' '));
  85  |       info.xmlProblems = xmlProblems;
> 86  |       expect.soft(xmlProblems, `${f} is well-formed XML (an <img> or a PNG exporter can read it)`).toEqual([]);
      |                                                                                                    ^ Error: level-brew-icon.svg is well-formed XML (an <img> or a PNG exporter can read it)
  87  |       if (xmlProblems.length) {
  88  |         const raw = await page.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/svg+xml;base64,' + b; try { await i.decode(); return 'decodes'; } catch (e) { return 'does NOT decode: ' + (e as Error).name; } }, Buffer.from(svg).toString('base64'));
  89  |         info.asShippedAsImage = raw;
  90  |       }
  91  |       expect.soft(svg, `${f} has no var()/currentColor (resolved hex only)`).not.toMatch(/var\(|currentColor/i);
  92  |       expect.soft(svg, `${f} loads nothing external`).not.toMatch(/(?:href|src)="(?!#|data:)/i);
  93  |       expect.soft(svg, `${f} has no script`).not.toMatch(/<script/i);
  94  |       info.hasTitle = /<title>/i.test(svg);
  95  |       info.hexInMarkup = [...new Set((svg.match(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/g) || []).map((s) => s.toUpperCase()))];
  96  |       info.hasText = /<text\b/i.test(svg);
  97  | 
  98  |       const size = k === 'favicon' ? 256 : k === 'monochrome' ? 384 : 1024;
  99  |       const m = await measure(page, svg, size);
  100 |       info.measured = m;
  101 |       if (k === 'master') {
  102 |         expect.soft(m.maxRadiusFrac, `${f} master drawn within 40% radius`).toBeLessThanOrEqual(0.4);
  103 |       }
  104 |       if (k === 'maskable') {
  105 |         expect.soft(m.maxRadiusFrac, `${f} maskable shapes within the central 80% circle (40% radius)`).toBeLessThanOrEqual(0.4);
  106 |         // The brief's 32% comes from UI's header ("about 332 px = 32%"); "about" is read as 32% plus 1 point of rounding.
  107 |         expect.soft(m.maxRadiusFrac, `${f} maskable within about 32% radius (UI's claim, 1 point tolerance)`).toBeLessThanOrEqual(0.33);
  108 |         expect.soft(m.transparentShare, `${f} maskable is full-bleed (no transparent pixels)`).toBe(0);
  109 |         const bgHex = '#' + (m.corner as number[]).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  110 |         expect.soft(bgHex, `${f} maskable background is Espresso`).toBe(ESPRESSO);
  111 |       }
  112 |       if (k === 'master') {
  113 |         const bgHex = '#' + (m.corner as number[]).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  114 |         info.cornerHex = bgHex;
  115 |       }
  116 |       if (k === 'monochrome') {
  117 |         expect.soft((m.corner as number[])[3], `${f} corner pixel is transparent`).toBe(0);
  118 |         expect.soft(m.transparentShare, `${f} has a transparent background`).toBeGreaterThan(0.3);
  119 |         expect.soft(m.topColors.length, `${f} has one opaque colour: ${JSON.stringify(m.topColors)}`).toBeLessThanOrEqual(1);
  120 |         expect.soft(info.hexInMarkup, `${f} markup uses one colour`).toHaveLength(1);
  121 |       }
  122 |       // contrast of every colour in the markup vs Espresso (non-text UI 3:1 where on Espresso)
  123 |       const vs = (info.hexInMarkup as string[]).filter((h) => h.length === 7).map((h) => ({ hex: h, vsEspresso: +ratioHex(h, ESPRESSO).toFixed(4) }));
  124 |       info.contrastVsEspresso = vs;
  125 |       if (k !== 'monochrome') {
  126 |         for (const v of vs) if (v.hex !== ESPRESSO) info[`note_${v.hex}`] = v.vsEspresso >= 3 ? 'meets 3:1 on Espresso' : 'BELOW 3:1 on Espresso';
  127 |       }
  128 |       writeFileSync(join(outDir, f.replace(/\.svg$/i, '') + '.json'), JSON.stringify(info, null, 2));
  129 |       testInfo.annotations.push({ type: 'icon', description: `${f} ${k}: max radius ${(m.maxRadiusFrac * 100).toFixed(1)}% bbox ${m.bbox}; colours in markup ${(info.hexInMarkup as string[]).join(' ')}` });
  130 |     });
  131 |   }
  132 | 
  133 |   for (const f of files.filter((x) => kind(x) === 'favicon')) {
  134 |     for (const px of [16, 32]) {
  135 |       test(`${f} renders at ${px} px`, async ({ page }) => {
  136 |         const svg = readFileSync(join(iconDir, f), 'utf8');
  137 |         const b64 = Buffer.from(svg).toString('base64');
  138 |         await page.setViewportSize({ width: 200, height: 200 });
  139 |         await page.setContent(`<html><body style="margin:0;background:#fff"><img id="i" alt="" src="data:image/svg+xml;base64,${b64}" width="${px}" height="${px}"></body></html>`);
  140 |         const el = page.locator('#i');
  141 |         await expect(el).toBeVisible();
  142 |         const name = f.replace(/\.svg$/i, '') + `-${px}`;
  143 |         await el.screenshot({ path: join(outDir, name + '.png') });
  144 |         // enlarged copy (nearest neighbour) for viewing
  145 |         await page.setContent(`<html><body style="margin:0;background:#fff"><img id="i" alt="" src="data:image/svg+xml;base64,${b64}" width="${px}" height="${px}" style="width:${px * 8}px;height:${px * 8}px;image-rendering:pixelated"></body></html>`);
  146 |         const m = await measure(page, svg, px);
  147 |         writeFileSync(join(outDir, name + '.json'), JSON.stringify(m, null, 2));
  148 |         expect.soft(m.nonBgShare, `${f} at ${px}px has a drawn shape distinct from its background`).toBeGreaterThan(0.05);
  149 |         expect.soft(m.topColors.length, `${f} at ${px}px has at least 2 colours`).toBeGreaterThanOrEqual(2);
  150 |         await page.setViewportSize({ width: px * 8, height: px * 8 });
  151 |         await page.setContent(`<html><body style="margin:0;background:#fff"><img alt="" src="data:image/svg+xml;base64,${b64}" style="width:${px * 8}px;height:${px * 8}px;image-rendering:pixelated;display:block"></body></html>`);
  152 |         await page.screenshot({ path: join(outDir, name + '-x8.png') });
  153 |       });
  154 |     }
  155 |   }
  156 | });
  157 | 
```