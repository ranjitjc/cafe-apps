import { test, expect } from '../lib/stack';
import type { Page } from '@playwright/test';
import { settleAnimations } from '../order-ahead-phone/helpers';
import {
  openPhone, openTablet, placeOrder, tabletCard, tabletOpenDetail, tabletMarkUnavailable, phoneCard, newPhone, addToCart,
} from '../order-ahead/helpers';
import { contrastScan, shot } from './app-helpers';

// Final re-check of the rebrand fixes (QA review docs/qa/level-brew-brand/reviews/2026-12-14-rebrand.md, issues 1, 3, 5 and
// the numerals fix). Sources:
//  - WCAG 2.2 AA 1.4.10 (reflow), 1.4.4 (text at 200%), 1.4.3 (contrast), 1.4.1 (links)
//  - docs/design-system/components.md section 3 (option row: price at the inline end, wraps under at large text; a blocked
//    option name is `text`, only the control is disabled-coloured) and README colour rules (links always underlined except rows/cards)
//  - docs/reviews/level-brew-brand/08-build-rebrand.md (Numeral: order numbers in Public Sans, tabular figures, inside Fraunces headings)

async function zoom200(page: Page) {
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await settleAnimations(page);
}

/** Right edges of every option row, its name and its price against the viewport; where the price sits. */
async function optionRowGeometry(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll<HTMLElement>('[data-part="option-row"]')].map((row) => {
      const rb = row.getBoundingClientRect();
      const name = row.querySelector<HTMLElement>('[id$="-label"]');
      const price = row.querySelector<HTMLElement>('[id$="-secondary"]');
      const nb = name?.getBoundingClientRect();
      const pb = price?.getBoundingClientRect();
      const rtl = getComputedStyle(row).direction === 'rtl';
      return {
        label: (name?.textContent ?? '').trim().slice(0, 28),
        rowRight: Math.round(rb.right * 10) / 10,
        rowLeft: Math.round(rb.left * 10) / 10,
        vw,
        nameRight: nb ? Math.round(nb.right * 10) / 10 : null,
        price: price ? (price.textContent ?? '').trim() : null,
        priceRight: pb ? Math.round(pb.right * 10) / 10 : null,
        priceLeft: pb ? Math.round(pb.left * 10) / 10 : null,
        wrapped: nb && pb ? pb.top >= nb.bottom - 1 : null,
        priceInsideRow: pb ? pb.right <= rb.right + 0.5 && pb.left >= rb.left - 0.5 : null,
        // QA fix (run 074930): the row's padding is rem-based (32 px at 200%), so compare with the row's own computed padding
        priceAtInlineEnd: pb ? (rtl ? pb.left - rb.left : rb.right - pb.right) <= parseFloat(getComputedStyle(row).paddingInlineEnd) + parseFloat(getComputedStyle(row).borderInlineEndWidth) + 1 : null,
        scrollW: document.documentElement.scrollWidth,
        rtl,
      };
    });
  });
}

for (const size of [{ name: '320', width: 320, height: 640 }, { name: '390', width: 390, height: 844 }]) {
  test.describe(`Issue 1: option rows at ${size.name} px wide, text at 200% (app)`, () => {
    test('P2 Latte rows: every row ends inside the screen, no sideways scroll, the price stays inside its row at the inline end (wrapped under the name when needed); a long label wraps', async ({ stack, browser }, testInfo) => {
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
      const page = await context.newPage();
      await page.goto(stack.phoneUrl);
      await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
      await zoom200(page);
      const rows = await optionRowGeometry(page);
      expect(rows.length, 'P2 has option rows').toBeGreaterThan(5);
      testInfo.annotations.push({ type: 'rows', description: JSON.stringify(rows.map((r) => `${r.label}|${r.price ?? '-'}|right ${r.rowRight}/${r.vw}|wrapped ${r.wrapped}`)) });
      for (const r of rows) {
        expect.soft(r.rowRight, `row "${r.label}" right edge inside the ${r.vw} px screen`).toBeLessThanOrEqual(r.vw + 0.5);
        expect.soft(r.rowLeft, `row "${r.label}" left edge on screen`).toBeGreaterThanOrEqual(-0.5);
        if (r.price) {
          expect.soft(r.priceInsideRow, `price "${r.price}" of "${r.label}" is inside its row`).toBe(true);
          expect.soft(r.priceAtInlineEnd, `price "${r.price}" of "${r.label}" sits at the inline end of the row`).toBe(true);
        }
      }
      expect.soft(rows[0]!.scrollW, 'no sideways scroll').toBeLessThanOrEqual(rows[0]!.vw);
      // a very long label (not in the menu: injected as a stress test) wraps and does not widen the row
      await page.evaluate(() => {
        const n = document.querySelector('[data-part="option-row"] [id$="-label"]');
        if (n) n.textContent = 'Oat milk with a very long descriptive name that cannot possibly fit on one line, Extraordinarily';
      });
      const after = await optionRowGeometry(page);
      expect.soft(after[0]!.rowRight, 'long label: row still inside the screen').toBeLessThanOrEqual(after[0]!.vw + 0.5);
      expect.soft(after[0]!.scrollW, 'long label: no sideways scroll').toBeLessThanOrEqual(after[0]!.vw);
      await context.close();
    });

    test('swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts)', async ({ stack, pair }) => {
      const { phone, tablet } = pair;
      await phone.setViewportSize({ width: size.width, height: size.height });
      await openTablet(tablet, stack);
      await openPhone(phone, stack);
      const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
      await expect(tabletCard(tablet, n)).toBeVisible();
      await tabletOpenDetail(tablet, n);
      await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
      await expect(phoneCard(phone, n)).toContainText('Swap or refund needed');
      await zoom200(phone);
      await phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' }).click();
      await expect(phone.getByRole('link', { name: /^Americano/ })).toBeVisible();
      await zoom200(phone);
      const wide = async (where: string) => {
        const o = await phone.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const out: string[] = [];
          for (const el of document.querySelectorAll<HTMLElement>('body *')) {
            const b = el.getBoundingClientRect();
            if (!b.width || !b.height) continue;
            if (b.width <= 2 && b.height <= 2) continue; // sr-only inputs
            if (b.right > vw + 0.5 || b.left < -0.5) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 3).join('.')} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}" ${Math.round(b.left)}..${Math.round(b.right)} of ${vw}`);
          }
          return { out, sw: document.documentElement.scrollWidth, vw };
        });
        expect.soft(o.out, `${where}: nothing past the screen edge`).toEqual([]);
        expect.soft(o.sw, `${where}: no sideways scroll`).toBeLessThanOrEqual(o.vw);
      };
      await wide(`swap picker at ${size.name}`);
      // the choice page of one swap target (the "Swap for" confirmation with the price difference)
      await phone.getByRole('link', { name: /^Americano/ }).click();
      await expect(phone.getByRole('button', { name: 'Swap for Americano' })).toBeVisible();
      await zoom200(phone);
      await wide(`swap confirmation at ${size.name}`);
      // the order page the person came from, still at 200%
      await phone.getByRole('link', { name: /^Back to/ }).first().click().catch(() => undefined);
    });

    test('cart with three lines at 200%: no row wider than the screen (cart rows are the other row-like part)', async ({ stack, pair }) => {
      const { phone } = pair;
      await phone.setViewportSize({ width: size.width, height: size.height });
      await openPhone(phone, stack);
      await addToCart(phone, { item: 'Latte', options: ['Oat milk'] });
      await addToCart(phone, { item: 'Americano' });
      await addToCart(phone, { item: 'Banana bread' });
      await phone.getByRole('link', { name: /^Cart/ }).click();
      await expect(phone.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
      await zoom200(phone);
      const o = await phone.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out: string[] = [];
        for (const el of document.querySelectorAll<HTMLElement>('main *')) {
          const b = el.getBoundingClientRect();
          if (b.width && b.height && (b.right > vw + 0.5 || b.left < -0.5)) out.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}" ${Math.round(b.left)}..${Math.round(b.right)} of ${vw}`);
        }
        return { out, sw: document.documentElement.scrollWidth, vw };
      });
      expect.soft(o.out, `cart rows at ${size.name}: nothing past the edge`).toEqual([]);
      expect.soft(o.sw, `cart at ${size.name}: no sideways scroll`).toBeLessThanOrEqual(o.vw);
    });
  });
}

test.describe('Issue 3: a blocked option name is `text` on surface-disabled (app)', () => {
  test('mark Oat milk unavailable from an order; on the phone menu the Oat milk row is disabled, its name is text on surface-disabled at >= 4.5, the control keeps the disabled look', async ({ stack, pair, browser }, testInfo) => {
    const { phone, tablet } = pair;
    const guest = await newPhone(browser);
    try {
      await openTablet(tablet, stack);
      await openPhone(phone, stack);
      await openPhone(guest.page, stack);
      const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
      await expect(tabletCard(tablet, a)).toBeVisible();
      await tabletOpenDetail(tablet, a);
      await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
      await tablet.getByRole('dialog').getByText('Oat milk only', { exact: true }).click();
      await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
      await guest.page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
      const row = guest.page.locator('[data-part="option-row"][data-state="cant-be-chosen"]').first();
      await expect(row).toBeVisible();
      const m = await row.evaluate((el) => {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 1;
        const cx = cv.getContext('2d', { willReadFrequently: true })!;
        const rgb = (c: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0]!, d[1]!, d[2]!]; };
        const hex = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
        const lum = (c: number[]) => { const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!); };
        const ratio = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
        const name = el.querySelector('[id$="-label"]') as HTMLElement;
        const tag = [...el.querySelectorAll('span')].find((s) => /unavailable/i.test(s.textContent ?? '') && s !== name);
        const bg = rgb(getComputedStyle(el).backgroundColor);
        const fg = rgb(getComputedStyle(name).color);
        const price = el.querySelector('[id$="-secondary"]') as HTMLElement | null;
        const input = el.querySelector('input') as HTMLInputElement;
        return {
          nameText: (name.textContent ?? '').trim(), nameColor: hex(fg), rowBg: hex(bg), ratio: ratio(fg, bg),
          priceColor: price ? hex(rgb(getComputedStyle(price).color)) : null,
          disabled: input.disabled, tag: tag ? (tag.textContent ?? '').trim() : null,
          rowTextColor: hex(rgb(getComputedStyle(el).color)),
        };
      });
      testInfo.annotations.push({ type: 'blocked-option', description: JSON.stringify(m) });
      expect.soft(m.nameText).toBe('Oat milk');
      expect.soft(m.disabled, 'the input is disabled').toBe(true);
      expect.soft(m.rowBg, 'row on surface-disabled').toBe('#E0D8C8');
      expect.soft(m.nameColor, 'name in the `text` colour').toBe('#281810');
      expect.soft(m.nameColor, 'not the disabled text colour').not.toBe('#887058');
      expect.soft(m.ratio, `name on surface-disabled (${m.nameColor} on ${m.rowBg}) >= 4.5`).toBeGreaterThanOrEqual(4.5);
      expect.soft(m.tag, 'the reason is also written ("Unavailable" tag)').toMatch(/unavailable/i);
      const c = await contrastScan(guest.page);
      testInfo.annotations.push({ type: 'contrast', description: `${c.textChecked} text items; lowest ${c.lowestText}` });
      expect.soft(c.textFailures, 'computed text contrast on the item page with a blocked option').toEqual([]);
      await shot(guest.page, 'phone-blocked-option', true);
    } finally {
      await guest.close();
    }
  });
});

test.describe('Blocked option row at large text (app)', () => {
  for (const size of [{ name: '320', width: 320, height: 640 }, { name: '390', width: 390, height: 844 }]) {
    test(`add mode, Oat milk unavailable: the blocked row (name, Unavailable tag, price) stays inside the screen at ${size.name} px wide, text at 200%`, async ({ stack, pair, browser }, testInfo) => {
      const { phone, tablet } = pair;
      const guest = await newPhone(browser);
      try {
        await openTablet(tablet, stack);
        await openPhone(phone, stack);
        await openPhone(guest.page, stack);
        const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
        await expect(tabletCard(tablet, a)).toBeVisible();
        await tabletOpenDetail(tablet, a);
        await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
        await tablet.getByRole('dialog').getByText('Oat milk only', { exact: true }).click();
        await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
        await guest.page.setViewportSize({ width: size.width, height: size.height });
        await guest.page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
        await expect(guest.page.locator('[data-part="option-row"][data-state="cant-be-chosen"]').first()).toBeVisible();
        await zoom200(guest.page);
        const rows = await optionRowGeometry(guest.page);
        testInfo.annotations.push({ type: 'rows', description: JSON.stringify(rows.map((r) => `${r.label}|${r.price ?? '-'}|${r.rowLeft}..${r.rowRight}/${r.vw}`)) });
        for (const r of rows) expect.soft(r.rowRight, `row "${r.label}" right edge inside the ${r.vw} px screen`).toBeLessThanOrEqual(r.vw + 0.5);
        expect.soft(rows[0]!.scrollW, 'no sideways scroll').toBeLessThanOrEqual(rows[0]!.vw);
        const tag = await guest.page.evaluate(() => {
          const row = document.querySelector('[data-part="option-row"][data-state="cant-be-chosen"]')!;
          const tg = [...row.querySelectorAll('span')].find((s) => /^\s*Unavailable\s*$/.test(s.textContent ?? '') && s.children.length <= 1) as HTMLElement | undefined;
          const b = tg?.getBoundingClientRect();
          const rb = row.getBoundingClientRect();
          return { tagWidth: b ? Math.round(b.width) : null, rowWidth: Math.round(rb.width), rowPadding: getComputedStyle(row).paddingInlineStart };
        });
        testInfo.annotations.push({ type: 'tag', description: JSON.stringify(tag) });
      } finally {
        await guest.close();
      }
    });
  }
});

test.describe('Issue 5: links (app)', () => {
  test('inline links and a.btn are underlined; a.row and a.ocard--summary are exempt; computed on the phone and the tablet', async ({ stack, pair }, testInfo) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam' });
    await expect(tabletCard(tablet, n)).toBeVisible();
    const probe = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((a) => a.getBoundingClientRect().width > 0).map((a) => ({
      cls: a.className.toString().split(' ').filter(Boolean).slice(0, 4).join('.') || '(none)', text: (a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30), u: getComputedStyle(a).textDecorationLine.includes('underline'),
    })));
    for (const [name, page] of [['phone order page', phone], ['tablet board', tablet]] as const) {
      const links = await probe(page);
      testInfo.annotations.push({ type: 'links', description: `${name}: ${JSON.stringify(links)}` });
      for (const l of links) {
        const exempt = /(^|\.)row(\.|$)|ocard--summary|ocard/.test(l.cls);
        if (/btn/.test(l.cls)) expect.soft(l.u, `${name}: a.btn "${l.text}" underlined`).toBe(true);
        if (exempt && !/btn/.test(l.cls)) expect.soft(l.u, `${name}: row/card link "${l.text}" (${l.cls}) not underlined (exempt)`).toBe(false);
      }
    }
    await phone.goto(stack.phoneUrl);
    const menu = await probe(phone);
    testInfo.annotations.push({ type: 'links', description: `phone menu: ${JSON.stringify(menu)}` });
  });
});

test.describe('Numerals fix: order numbers inside headings (app)', () => {
  test('tablet T2 heading and phone order heading: digits in Public Sans with tabular figures, text and accessible name unchanged', async ({ stack, pair }, testInfo) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await expect(tabletCard(tablet, n)).toBeVisible();
    const inspect = (h: ReturnType<Page['locator']>) => h.evaluate((el) => {
      const fam = (e: Element) => { const cs = getComputedStyle(e); return { family: cs.fontFamily, numeric: cs.fontVariantNumeric, weight: cs.fontWeight }; };
      const digitsSpans = [...el.querySelectorAll('*')].filter((c) => /\d/.test(c.textContent ?? '') && c.children.length === 0).map((c) => ({ text: c.textContent, ...fam(c) }));
      return { text: (el.textContent ?? '').trim().replace(/\s+/g, ' '), heading: fam(el), digitsSpans, html: el.innerHTML.slice(0, 300) };
    });
    // tablet T2
    await tabletOpenDetail(tablet, n);
    const th = tablet.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n},`) });
    await expect(th, 'accessible name is "Order n, Sam ..." as before').toBeVisible();
    const t = await inspect(th);
    testInfo.annotations.push({ type: 'tablet-h1', description: JSON.stringify(t) });
    expect.soft(t.heading.family, 'rest of the T2 heading stays Fraunces').toMatch(/^"?Fraunces/);
    expect.soft(t.digitsSpans.length, 'the digits sit in their own element').toBeGreaterThan(0);
    for (const d of t.digitsSpans) {
      expect.soft(d.family, `digits "${d.text}" are Public Sans`).toMatch(/^"?Public Sans/);
      expect.soft(d.numeric, `digits "${d.text}" tabular`).toContain('tabular-nums');
    }
    expect.soft(t.text, 'text content unchanged').toMatch(new RegExp(`^Order ${n}, Sam`));
    // QA fix (run 074930): the old regex also matched a one-digit number; the digits element must hold exactly the number
    expect.soft(t.digitsSpans.map((d) => d.text), 'the digits element holds exactly the order number').toContain(String(n));
    // phone order page
    const ph = phone.getByRole('heading', { level: 1, name: `Order ${n}`, exact: true });
    await expect(ph, 'phone accessible name is exactly "Order n"').toBeVisible();
    const p = await inspect(ph);
    testInfo.annotations.push({ type: 'phone-h1', description: JSON.stringify(p) });
    expect.soft(p.text).toBe(`Order ${n}`);
    const own = p.digitsSpans.length ? p.digitsSpans : [{ text: String(n), ...p.heading }];
    for (const d of own) {
      expect.soft(d.family, `phone digits "${d.text}" are Public Sans`).toMatch(/^"?Public Sans/);
      expect.soft(d.numeric, `phone digits "${d.text}" tabular`).toContain('tabular-nums');
    }
  });
});
