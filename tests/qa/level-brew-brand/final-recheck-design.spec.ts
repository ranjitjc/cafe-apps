import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot, designUrl } from '../lib/checks';

// Final re-check of the rebrand fixes in the DESIGN files (issues 3, 6).
// Sources: docs/design-system/README.md 0.8.0 (colour rules: a blocked option name is `text` on surface-disabled),
// docs/design-system/components.md section 3, team rule "each frame names the design-system version".

test.describe('Issue 6: frame headers name design system 0.8.0 (design)', () => {
  for (const feature of ['order-ahead-phone', 'order-ahead-tablet']) {
    test(`${feature}: every frame header and preview.css name 0.8.0`, async () => {
      const dir = join(repoRoot, 'docs', 'ui', feature);
      const files = readdirSync(dir).filter((f) => f.endsWith('.html') && f !== 'index.html');
      expect(files.length, 'frames exist').toBeGreaterThan(3);
      const old: string[] = [];
      for (const f of files) {
        const src = readFileSync(join(dir, f), 'utf8');
        const m = src.match(/<dt>Design system<\/dt>\s*<dd>([^<]*)/i);
        if (!m) { old.push(`${f}: no "Design system" header line`); continue; }
        if (!/^\s*0\.8\.0/.test(m[1]!)) old.push(`${f}: "${m[1]!.trim().slice(0, 70)}"`);
      }
      expect.soft(old, 'frames whose header does not start with 0.8.0').toEqual([]);
      const css = readFileSync(join(dir, 'preview.css'), 'utf8').slice(0, 600);
      expect.soft(css, 'preview.css header').toContain('0.8.0');
    });
  }
});

test.describe('Issue 3: blocked option name in the P2 frame (design)', () => {
  test('every blocked option row (surface-disabled) draws its name in `text` (#281810) at >= 4.5', async ({ page }, testInfo) => {
    await page.goto(designUrl('order-ahead-phone', 'p2-item-options'));
    const res = await page.evaluate(() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1;
      const cx = cv.getContext('2d', { willReadFrequently: true })!;
      const rgb = (c: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0]!, d[1]!, d[2]!]; };
      const hex = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
      const lum = (c: number[]) => { const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!); };
      const ratio = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
      const out: { name: string; fg: string; bg: string; ratio: number }[] = [];
      for (const el of document.querySelectorAll<HTMLElement>('.option__name')) {
        let bgEl: HTMLElement | null = el;
        let bg = rgb('rgba(0,0,0,0)');
        for (; bgEl; bgEl = bgEl.parentElement) {
          const c = getComputedStyle(bgEl).backgroundColor;
          if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') { bg = rgb(c); break; }
        }
        if (hex(bg) !== '#E0D8C8') continue;
        const fg = rgb(getComputedStyle(el).color);
        out.push({ name: (el.textContent ?? '').trim().slice(0, 30), fg: hex(fg), bg: hex(bg), ratio: ratio(fg, bg) });
      }
      return out;
    });
    testInfo.annotations.push({ type: 'blocked-rows', description: JSON.stringify(res) });
    expect(res.length, 'the frame has blocked option rows').toBeGreaterThan(0);
    for (const r of res) {
      expect.soft(r.fg, `"${r.name}" colour`).toBe('#281810');
      expect.soft(r.ratio, `"${r.name}" ${r.fg} on ${r.bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
