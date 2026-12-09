import { test, expect } from '@playwright/test';
import { letterLines } from './labels';

// Self-test of the per-letter line check used by button-labels.spec.ts and the tablet sound-banner
// spec: it must flag a word that the browser splits, and stay quiet when the break is between words.
// (A check that cannot fail proves nothing.) No app needed: the page is built here.

test.describe('Per-letter line check (self-test)', () => {
  test('flags a mid-word break and reports the lines', async ({ page }) => {
    await page.setContent(
      '<p id="x" style="width:4ch;font:16px monospace;overflow-wrap:anywhere;margin:0">Try again</p>',
    );
    const r = await letterLines(page.locator('#x'));
    expect(r.letters).toBe(8);
    expect(r.midWord.length, `lines: ${JSON.stringify(r.lines)}`).toBeGreaterThan(0);
  });

  test('stays quiet when the label breaks between words only', async ({ page }) => {
    await page.setContent('<p id="x" style="width:6ch;font:16px monospace;margin:0">Try again</p>');
    const r = await letterLines(page.locator('#x'));
    expect(r.lines).toEqual(['Try', 'again']);
    expect(r.midWord).toEqual([]);
  });

  test('stays quiet for one line', async ({ page }) => {
    await page.setContent('<p id="x" style="font:16px monospace;margin:0">Turn on sounds</p>');
    const r = await letterLines(page.locator('#x'));
    expect(r.lines).toEqual(['Turn on sounds']);
    expect(r.midWord).toEqual([]);
  });
});
