import { expect, type Locator, type Page } from '@playwright/test';

// Helpers for the closeout checks on wrapping text (DS 0.6.9 badges, 0.6.10 button labels).
// Source: docs/design-system/components.md section 1 and section 9 (a button label wraps between
// words only), section 8 (a badge label wraps between words only).

export interface LineReport {
  /** The text of each rendered line, found by measuring every letter. */
  lines: string[];
  /** Words that the browser split across two lines (a break with no space between the two letters). */
  midWord: string[];
  /** Number of letters measured (a sanity check that the element had text). */
  letters: number;
}

/**
 * Measures every letter of the element's text with a Range and groups them into lines. A line
 * break between two letters with no white space between them in the text is a mid-word break.
 */
export async function letterLines(loc: Locator): Promise<LineReport> {
  return loc.evaluate((el) => {
    type Box = { ch: string; top: number; bottom: number; space: boolean };
    const boxes: Box[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.textContent ?? '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]!;
        if (/\s/.test(ch)) {
          boxes.push({ ch, top: 0, bottom: 0, space: true });
          continue;
        }
        const r = document.createRange();
        r.setStart(n, i);
        r.setEnd(n, i + 1);
        const b = r.getClientRects()[0];
        if (!b || (b.width === 0 && b.height === 0)) continue;
        boxes.push({ ch, top: b.top, bottom: b.bottom, space: false });
      }
    }
    const lines: string[] = [];
    const midWord: string[] = [];
    let prev: Box | null = null;
    let sawSpace = false;
    let lineTop = Number.NaN;
    let current = '';
    let word = '';
    for (const b of boxes) {
      if (b.space) {
        sawSpace = true;
        word = '';
        continue;
      }
      if (prev) {
        const newLine = b.top > prev.top + (prev.bottom - prev.top) * 0.5;
        if (newLine) {
          lines.push(current.trim());
          current = '';
          if (!sawSpace) midWord.push(`${word}|${b.ch}`);
        } else if (sawSpace) current += ' ';
      }
      if (Number.isNaN(lineTop) || !prev) lineTop = b.top;
      current += b.ch;
      word += b.ch;
      prev = b;
      sawSpace = false;
    }
    if (current) lines.push(current.trim());
    return { lines, midWord, letters: boxes.filter((x) => !x.space).length };
  });
}

/** The label of a button: its `button-label` part when it has one, else the element itself. */
export function labelOf(button: Locator): Locator {
  return button.locator('[data-part="button-label"]').first();
}

/** Asserts a visible label breaks between words only, and the control stays inside the viewport. */
export async function expectBreaksBetweenWordsOnly(
  page: Page,
  label: Locator,
  box: Locator,
  where: string,
): Promise<LineReport> {
  await expect(label, `${where}: the label is visible`).toBeVisible();
  const report = await letterLines(label);
  expect.soft(report.letters, `${where}: letters were measured`).toBeGreaterThan(2);
  expect.soft(report.midWord, `${where}: a word was split across lines. Lines: ${JSON.stringify(report.lines)}`).toEqual([]);
  const geo = await box.evaluate((el) => {
    const b = el.getBoundingClientRect();
    return { left: b.left, right: b.right, vw: document.documentElement.clientWidth };
  });
  expect.soft(geo.left, `${where}: control starts on screen`).toBeGreaterThanOrEqual(-0.5);
  expect.soft(geo.right, `${where}: control ends on screen (viewport ${geo.vw})`).toBeLessThanOrEqual(geo.vw + 0.5);
  const clipped = await label.evaluate((el) => {
    const parent = el.closest('button, a') as HTMLElement | null;
    if (!parent) return 0;
    const l = el.getBoundingClientRect();
    const p = parent.getBoundingClientRect();
    return Math.max(0, l.right - p.right, p.left - l.left);
  });
  expect.soft(clipped, `${where}: the label stays inside its button`).toBeLessThanOrEqual(1);
  test_info_annotate(where, report);
  return report;
}

import { test } from '@playwright/test';
function test_info_annotate(where: string, report: LineReport) {
  test.info().annotations.push({ type: 'label lines', description: `${where}: ${JSON.stringify(report.lines)}` });
}

/** Document scroll width minus viewport width (0 means no sideways scroll). */
export async function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}
