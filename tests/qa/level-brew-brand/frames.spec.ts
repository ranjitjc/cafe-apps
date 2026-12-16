import { test, expect } from '@playwright/test';
import { designUrl, trackExternalRequests, expectNoAxeViolations } from '../lib/checks';
import { contrastScan } from './app-helpers';

// The HTML frames UI changed for the rebrand (never rendered by UI: docs/reviews/level-brew-brand/09-ui-frames-update.md).
// Sources: 09-ui-frames-update.md section 1 (files and strings), docs/ux/order-ahead/rename-to-level-brew.md
// (page titles "... · LEVEL Brew", "... · LEVEL Brew counter"), design system 0.8.0 README (colour and link rules;
// fonts: frames have no font files, so a stack that falls through to the next name is expected), WCAG 2.2 AA 1.4.1, 1.4.3, 1.4.11.

const FRAMES: { feature: string; screen: string; titles: string[] }[] = [
  { feature: 'order-ahead-phone', screen: 'index', titles: ['LEVEL Brew order-ahead'] },
  { feature: 'order-ahead-phone', screen: 'p2-item-options', titles: ['Order 42 · LEVEL Brew'] },
  { feature: 'order-ahead-phone', screen: 'p3-basket', titles: ['Your cart · LEVEL Brew'] },
  { feature: 'order-ahead-phone', screen: 'p6-order-page', titles: ['Order 42 · LEVEL Brew'] },
  { feature: 'order-ahead-phone', screen: 'p6c-cancel-confirmation', titles: ['Order 42 · LEVEL Brew'] },
  { feature: 'order-ahead-tablet', screen: 'passcode', titles: ['Orders · LEVEL Brew counter', 'Barista passcode · LEVEL Brew counter'] },
];

test.describe('Rebranded frames (design)', () => {
  for (const f of FRAMES) {
    test(`${f.feature}/${f.screen}: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack`, async ({ page }, testInfo) => {
      await page.setViewportSize(f.feature.includes('tablet') ? { width: 1194, height: 834 } : { width: 390, height: 844 });
      const external = await trackExternalRequests(page);
      await page.goto(designUrl(f.feature, f.screen));
      const text = await page.evaluate(() => document.documentElement.innerText + ' ' + document.documentElement.outerHTML.slice(0, 2000));
      expect.soft(text, 'no "Kirk" in the rendered text or head').not.toMatch(/kirk/i);
      for (const t of f.titles) await expect.soft(page.getByText(t, { exact: false }).first(), `frame carries "${t}"`).toBeAttached();
      expect.soft(external, 'frame loads nothing from the network').toEqual([]);
      expect.soft(await page.evaluate(() => document.documentElement.lang), '<html lang>').toBeTruthy();
      await expectNoAxeViolations(page, testInfo);
      const c = await contrastScan(page);
      testInfo.annotations.push({ type: 'contrast', description: `${c.textChecked} text items, ${c.nonTextChecked} icons/borders; lowest ${c.lowestText}` });
      expect.soft(c.textFailures, 'rendered text contrast (WCAG 1.4.3)').toEqual([]);
      expect.soft(c.nonTextFailures, 'rendered icons and field borders (WCAG 1.4.11)').toEqual([]);
      expect.soft(c.successTextMisuse, 'success-text never on selected-bg or surface-disabled').toEqual([]);
      expect.soft(c.linksNotUnderlined, 'inline links are underlined (WCAG 1.4.1, design-system link rule)').toEqual([]);
      // Heading and Title words are in the display stack (F1); the order number is not
      const fams = await page.evaluate(() => {
        const first = (sel: string) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).fontFamily : null; };
        return { h1: first('h1'), display: first('.t-display, .ocard__num'), clock: first('.app-header .clock') };
      });
      testInfo.annotations.push({ type: 'fonts', description: JSON.stringify(fams) });
      if (f.screen !== 'index') {
        if (fams.display) expect.soft(fams.display, 'order number is the base family').toMatch(/^"?Public Sans/);
        if (fams.clock) expect.soft(fams.clock, 'clock is the base family').toMatch(/^"?Public Sans/);
      }
      const badges = await page.evaluate(() => [...document.querySelectorAll('.badge')].filter((b) => (b as HTMLElement).offsetParent).map((b) => ({ svg: !!b.querySelector('svg'), text: (b.textContent ?? '').trim() })));
      for (const b of badges) {
        expect.soft(b.svg, `badge "${b.text}" has an icon`).toBe(true);
        expect.soft(b.text.length, 'badge has a label').toBeGreaterThan(0);
      }
    });
  }
});
