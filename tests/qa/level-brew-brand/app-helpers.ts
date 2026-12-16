import { expect, type Page, type TestInfo } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { qaOut } from './helpers';
import { expectNoAxeViolations, expectTargetSizes, expectVisibleFocus } from '../lib/checks';
import { expectFocusNotObscured, expectTargetSizeDetail, settleAnimations } from '../order-ahead-phone/helpers';

// Shared parts of the rebrand checks on the RUNNING apps (rebrand-app.spec.ts).

export const shotsRebrand = join(qaOut, 'shots', 'rebrand');

export async function shot(page: Page, name: string, fullPage = false) {
  mkdirSync(shotsRebrand, { recursive: true });
  await settleAnimations(page);
  await page.screenshot({ path: join(shotsRebrand, `${name}.jpg`), type: 'jpeg', quality: 72, fullPage });
}

export interface ContrastResult {
  textChecked: number;
  textFailures: string[];
  nonTextChecked: number;
  nonTextFailures: string[];
  lowestText: string;
  successTextMisuse: string[];
  linksNotUnderlined: string[];
}

/**
 * Computed contrast of what is really rendered. Walks every visible text node, takes the element's computed
 * colour (with the opacity of its ancestors) and composites the backgrounds of its ancestors to get the
 * colour behind it; checks 4.5:1 (3:1 for large text: 24 px, or 18.66 px bold) per WCAG 1.4.3; disabled
 * controls are exempt (1.4.3). Non-text: svg icons (stroke or fill) and the borders of text fields, 3:1 (1.4.11).
 * Also: --color-success-text (#307028) never sits on selected-bg or surface-disabled (README colour rule),
 * and inline links in running text are underlined (design system: links are ALWAYS underlined, 1.4.1).
 */
export async function contrastScan(page: Page): Promise<ContrastResult> {
  return page.evaluate(() => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    const cx = cv.getContext('2d', { willReadFrequently: true })!;
    const rgba = (c: string): [number, number, number, number] => {
      cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = '#000';
      cx.fillStyle = c;
      cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
    };
    const lum = (r: number, g: number, b: number) => {
      const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const ratio = (a: number[], b: number[]) => {
      const x = lum(a[0]!, a[1]!, a[2]!), y = lum(b[0]!, b[1]!, b[2]!);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
    const hex = (c: number[]) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
    const over = (top: number[], under: number[]) => {
      const a = top[3]!;
      return [top[0]! * a + under[0]! * (1 - a), top[1]! * a + under[1]! * (1 - a), top[2]! * a + under[2]! * (1 - a), 1];
    };
    /** Colour behind an element: its own and its ancestors' background colours, painted bottom to top. null when an image or gradient is in the way. */
    const backdrop = (el: Element | null): number[] | null => {
      const layers: number[][] = [];
      for (let n: Element | null = el; n; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.backgroundImage !== 'none') return null;
        const c = rgba(cs.backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      let acc: number[] = [255, 255, 255, 1];
      for (const l of layers.reverse()) acc = over(l, acc);
      return acc;
    };
    const opacityOf = (el: Element) => {
      let o = 1;
      for (let n: Element | null = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
      return o;
    };
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      if (r.width <= 2 && r.height <= 2) return false; // sr-only
      for (let n: Element | null = el; n; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') return false;
      }
      return true;
    };
    const name = (el: Element) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.classList.length ? '.' + [...el.classList].slice(0, 3).join('.') : ''}`;
    const disabledEl = (el: Element) => !!el.closest('[disabled], [aria-disabled="true"], fieldset:disabled');

    const textFailures: string[] = [];
    const successTextMisuse: string[] = [];
    const seen = new Set<Element>();
    let textChecked = 0;
    let lowest = { r: 99, d: '' };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const el = t.parentElement;
      if (!el || seen.has(el) || !(t.textContent ?? '').trim()) continue;
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
      seen.add(el);
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      const fg0 = rgba(cs.color);
      fg0[3] *= opacityOf(el);
      const bg = backdrop(el);
      if (!bg) continue;
      const fg = over(fg0, bg);
      const size = parseFloat(cs.fontSize);
      const large = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
      const need = large ? 3 : 4.5;
      const r = ratio(fg, bg);
      const text = (t.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30);
      if (disabledEl(el)) continue;
      // README pair T57: text-disabled #887058 on surface-disabled #E0D8C8 is the documented exempt pair (1.4.3,
      // inactive component). Frames mark a blocked option by class, not by the disabled attribute.
      if (hex(fg) === '#887058' && hex(bg) === '#E0D8C8') continue;
      textChecked++;
      const d = `${name(el)} "${text}" ${hex(fg)} on ${hex(bg)} = ${r.toFixed(2)} (needs ${need}${large ? ', large' : ''})`;
      if (r < lowest.r) lowest = { r, d };
      if (r + 1e-9 < need) textFailures.push(d);
      if (hex(fg0) === '#307028' && ['#F0D8B8', '#E0D8C8'].includes(hex(bg))) successTextMisuse.push(d);
    }

    const nonTextFailures: string[] = [];
    let nonTextChecked = 0;
    for (const svg of document.querySelectorAll('svg')) {
      if (!visible(svg)) continue;
      const cs = getComputedStyle(svg);
      const paint = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 ? cs.stroke : cs.fill;
      if (!paint || paint === 'none') continue;
      const bg = backdrop(svg.parentElement);
      if (!bg) continue;
      const fg = over(rgba(paint), bg);
      nonTextChecked++;
      const r = ratio(fg, bg);
      if (r < 3) nonTextFailures.push(`icon ${name(svg)} in ${name(svg.parentElement!)}: ${hex(fg)} on ${hex(bg)} = ${r.toFixed(2)} (needs 3)`);
    }
    for (const f of document.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=hidden]), select, textarea')) {
      if (!visible(f)) continue;
      const cs = getComputedStyle(f);
      if (parseFloat(cs.borderTopWidth) === 0) { nonTextFailures.push(`field ${name(f)} has no border`); continue; }
      const bg = backdrop(f.parentElement);
      if (!bg) continue;
      nonTextChecked++;
      const bc = over(rgba(cs.borderTopColor), bg);
      const r = ratio(bc, bg);
      if (r < 3) nonTextFailures.push(`field border ${name(f)}: ${hex(bc)} on ${hex(bg)} = ${r.toFixed(2)} (needs 3)`);
    }

    const linksNotUnderlined: string[] = [];
    for (const a of document.querySelectorAll('a[href]')) {
      if (!visible(a)) continue;
      const cs = getComputedStyle(a);
      const parentText = (a.parentElement?.textContent ?? '').replace(a.textContent ?? '', '').trim();
      const inline = cs.display === 'inline' && parentText.length > 0;
      if (inline && !cs.textDecorationLine.includes('underline')) linksNotUnderlined.push(`${name(a)} "${(a.textContent ?? '').trim().slice(0, 30)}"`);
    }
    return { textChecked, textFailures, nonTextChecked, nonTextFailures, lowestText: lowest.d, successTextMisuse, linksNotUnderlined };
  });
}

export interface AuditOptions {
  /** Skip the Tab walk (slow) on screens where it adds nothing new. */
  focus?: boolean;
  /** Also run the target-size and axe checks (default true). */
  axe?: boolean;
}

/** The set of checks the brief asks for on each screen: axe 2.2 AA, targets, focus, computed contrast, links. */
export async function auditScreen(page: Page, testInfo: TestInfo, where: string, o: AuditOptions = {}) {
  await settleAnimations(page);
  if (o.axe !== false) {
    // axe's target-size rule reads the page at the current scroll position, where a sticky bar can cover a link;
    // the target-size part runs through the scroll-aware check the phone and tablet specs use (see its doc comment).
    await expectNoAxeViolations(page, testInfo, { disableRules: ['target-size'] });
    await expectTargetSizeDetail(page, where);
    await expectTargetSizes(page);
  }
  const c = await contrastScan(page);
  testInfo.annotations.push({ type: 'contrast', description: `${where}: ${c.textChecked} text items, ${c.nonTextChecked} icons/borders; lowest ${c.lowestText}` });
  expect.soft(c.textFailures, `${where}: rendered text contrast (WCAG 1.4.3)`).toEqual([]);
  expect.soft(c.nonTextFailures, `${where}: rendered icons and field borders (WCAG 1.4.11)`).toEqual([]);
  expect.soft(c.successTextMisuse, `${where}: success-text (#307028) never on selected-bg or surface-disabled`).toEqual([]);
  expect.soft(c.linksNotUnderlined, `${where}: inline links are underlined (1.4.1, design system)`).toEqual([]);
  if (o.focus !== false) {
    await expectVisibleFocus(page);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectFocusNotObscured(page);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  return c;
}
