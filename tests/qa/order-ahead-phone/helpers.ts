import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Helpers for the phone checks. They find everything by role and accessible name, as the phone
// build notes list them (docs/build/order-ahead-phone.md section 2 and 4).

export const APP_TITLE = 'LEVEL Brew';
export const SEP = ' · ';

/** "{screen title} · LEVEL Brew" (phone flow section 5.5 page titles; rename list docs/ux/order-ahead/rename-to-level-brew.md). */
export const phoneTitle = (screen: string) => `${screen}${SEP}${APP_TITLE}`;

export async function expectEnUsLang(page: Page) {
  expect.soft(await page.evaluate(() => document.documentElement.lang), '<html lang>').toBe('en-US');
}

/**
 * Words and formats the US conventions rule out (contract rev 5 changelog, glossary):
 * pound signs, "Cancelled" and "basket" in text a person reads, 24-hour clock times, prices
 * without a dollar sign. Reads the visible text of the page.
 */
export async function expectUsConventions(page: Page, where: string) {
  const text = await page.evaluate(() => document.body.innerText);
  expect.soft(text, `${where}: no pound sign`).not.toMatch(/£/);
  expect.soft(text, `${where}: "Canceled", never "Cancelled"`).not.toMatch(/cancelled/i);
  expect.soft(text, `${where}: "cart", never "basket"`).not.toMatch(/basket/i);
  expect
    .soft(text, `${where}: 12-hour times only`)
    .not.toMatch(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b(?!\s?[AaPp]\.?[Mm])/);
  expect.soft(text, `${where}: prices carry a dollar sign`).not.toMatch(/(?<![$\d.])\b\d+\.\d{2}\b/);
}

/**
 * Which live-region role (alert, status, or aria-live) the text sits in, if any. `null` means the
 * text is not in a live region. Used to check banner announcement modes (components.md section 9).
 */
export async function liveRoleOf(page: Page, text: string | RegExp) {
  return page.evaluate(
    ({ source, flags }) => {
      const re = new RegExp(source, flags);
      const all = [...document.body.querySelectorAll('*')];
      // innermost element whose text matches
      const hits = all.filter(
        (el) => re.test(el.textContent ?? '') && ![...el.children].some((c) => re.test(c.textContent ?? '')),
      );
      const el = hits[0];
      if (!el) return { found: false as const };
      let node: Element | null = el;
      while (node) {
        const role = node.getAttribute('role');
        const live = node.getAttribute('aria-live');
        if (role === 'alert' || role === 'status' || role === 'log' || live === 'polite' || live === 'assertive') {
          return { found: true as const, role, live, tabindex: node.getAttribute('tabindex') };
        }
        node = node.parentElement;
      }
      const own = el.closest('[tabindex]');
      return { found: true as const, role: null, live: null, tabindex: own?.getAttribute('tabindex') ?? null };
    },
    typeof text === 'string'
      ? { source: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags: '' }
      : { source: text.source, flags: text.flags },
  );
}

/**
 * WCAG 2.4.11 Focus Not Obscured: Tab through the page; the focused element's centre must be
 * the element itself (or inside it), not covered by a sticky or fixed bar.
 */
export async function expectFocusNotObscured(page: Page, maxTabs = 40) {
  const covered: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      if (!active || active === document.body) return null;
      // QA fix (run 2026-12-08_215024 named every element ""): the design system's radios and
      // checkboxes are visually hidden 1x1 px inputs, and the visible focus ring is drawn on their
      // label row (focus-ring-within). Test the row, not the clipped input, and name the element
      // by its label, aria-label, value, id or class so a failure can be found.
      const small = active.getBoundingClientRect();
      const labelEl =
        active instanceof HTMLInputElement && small.width <= 2 && small.height <= 2
          ? (active.labels?.[0] ?? active.closest('label'))
          : null;
      const el: HTMLElement = (labelEl as HTMLElement | null) ?? active;
      const box = el.getBoundingClientRect();
      const text = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ');
      const name = (
        text ||
        (active as HTMLInputElement).value ||
        active.getAttribute('placeholder') ||
        ''
      ).slice(0, 40);
      const label = `${active.tagName.toLowerCase()}${active.id ? `#${active.id}` : ''}${
        active.classList.length ? `.${[...active.classList].slice(0, 3).join('.')}` : ''
      } "${name}"`;
      const key = `${active.tagName}:${name}:${Math.round(box.top)}:${Math.round(box.left)}`;
      if (box.width === 0 || box.height === 0) return { key, label, covered: false, by: '' };
      const cx = Math.min(Math.max(box.left + box.width / 2, 0), innerWidth - 1);
      // Use the top edge plus a few pixels: a focused element is "obscured" if its top strip is covered.
      const cy = Math.min(Math.max(box.top + Math.min(box.height / 2, 8), 0), innerHeight - 1);
      const top = document.elementFromPoint(cx, cy);
      const ok = !!top && (el === top || el.contains(top) || top.contains(el) || active.contains(top));
      const by = top
        ? `${top.tagName.toLowerCase()}${top.id ? `#${top.id}` : ''}${top.classList.length ? `.${[...top.classList].slice(0, 3).join('.')}` : ''}`
        : 'nothing';
      return { key, label, covered: !ok, by };
    });
    if (!r) continue;
    if (seen.has(r.key)) break;
    seen.add(r.key);
    if (r.covered) covered.push(`${r.label} is covered by ${r.by} when focused`);
  }
  expect.soft(covered, 'focus hidden behind a sticky or fixed part (WCAG 2.4.11)').toEqual([]);
}

/**
 * QA fix: wait until every running CSS animation and transition has finished before axe reads
 * colours. The Dialog, Banner and Ready alert fade in (`enter-base`, `transition-highlight-slow`);
 * axe samples the mid-fade colours and reports a contrast failure that no person sees once the
 * element has settled. WCAG 1.4.3 applies to the settled state.
 */
export async function settleAnimations(page: Page) {
  await page.evaluate(async () => {
    const all = () => document.getAnimations();
    for (let i = 0; i < 20 && all().length; i++) {
      await Promise.allSettled(
        all().map((a) => (a.effect?.getTiming().iterations === Infinity ? Promise.resolve() : a.finished)),
      );
    }
  });
  await page.waitForTimeout(50);
}

/**
 * Colour contrast on its own, with the colours axe measured (foreground, background, ratio, the
 * required ratio and the element's HTML), so a failure can be compared with the README token pairs.
 * Settles animations first. Same rule as the shared axe scan (WCAG 1.4.3), only a richer message.
 */
export async function expectContrastDetail(page: Page, where: string) {
  await settleAnimations(page);
  const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  const lines: string[] = [];
  for (const v of results.violations) {
    for (const n of v.nodes.slice(0, 6)) {
      const d = (n.any[0]?.data ?? {}) as Record<string, unknown>;
      lines.push(
        `${n.target.join(' ')} fg ${d.fgColor} on bg ${d.bgColor} = ${d.contrastRatio} (needs ${d.expectedContrastRatio}) ${n.html.slice(0, 90)}`,
      );
    }
  }
  expect.soft(lines, `${where}: colour contrast (WCAG 1.4.3)`).toEqual([]);
}

/**
 * axe's target-size rule (WCAG 2.5.8) with its evidence. For each failing element it reports what
 * axe measured and which element covers it. It first reports what axe finds at the current scroll
 * position; a failure only counts when it is still there after the element is scrolled to the
 * middle of the screen, because a sticky bar over the page edge hides part of a target only until
 * the person scrolls (and 2.4.11 / scroll padding is checked separately). A target that is too
 * small or too close to another on its own fails in both positions and is reported.
 */
export async function expectTargetSizeDetail(page: Page, where: string) {
  const run = async () => (await new AxeBuilder({ page }).withRules(['target-size']).analyze()).violations;
  const first = await run();
  if (!first.length) return;
  const lines: string[] = [];
  for (const v of first) {
    for (const n of v.nodes.slice(0, 6)) {
      const sel = n.target[n.target.length - 1] as string;
      await page.locator(sel).first().evaluate((el) => el.scrollIntoView({ block: 'center' })).catch(() => {});
      const again = await run();
      const still = again.flatMap((x) => x.nodes).find((m) => m.target.join(' ') === n.target.join(' '));
      const d = (n.any[0]?.data ?? {}) as Record<string, unknown>;
      const rel = n.any[0]?.relatedNodes?.map((r) => r.target.join(' ')).join(', ') ?? '';
      const text = `${where}: ${n.target.join(' ')}: first scan ${JSON.stringify(d).slice(0, 160)} related [${rel}]; after scrolling it to the middle: ${still ? 'STILL FAILS' : 'fine'}`;
      if (still) lines.push(text);
      else test.info().annotations.push({ type: 'target-size covered only at the first scroll position', description: text });
    }
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  expect.soft(lines, `${where}: target size (WCAG 2.5.8, axe)`).toEqual([]);
}

/**
 * Same assertion as the shared expectNoHorizontalScroll, but the message names the elements that
 * stick out past the viewport, so the owner can find them.
 */
export async function expectNoOverflowNamed(page: Page, where: string) {
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const overflow = document.documentElement.scrollWidth - vw;
    const culprits: string[] = [];
    if (overflow > 0) {
      for (const el of document.body.querySelectorAll('*')) {
        const b = el.getBoundingClientRect();
        if (b.width > 0 && b.right > vw + 1) {
          culprits.push(
            `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.classList.length ? `.${[...el.classList].slice(0, 3).join('.')}` : ''} right=${Math.round(b.right)} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`,
          );
        }
      }
    }
    return { overflow, culprits: culprits.slice(0, 6) };
  });
  expect
    .soft(r.overflow, `${where}: page is wider than the viewport (WCAG 1.4.10): ${r.culprits.join(' | ')}`)
    .toBeLessThanOrEqual(0);
}

/** Roughly what a person gets with the browser's text size at 200%: the root font size doubled. */
export async function zoomText200(page: Page) {
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
}

/** Menu to the order page: one Latte with oat milk, ASAP, first name, pay. Returns the order number. */
export async function placeLatteOrder(page: Page, name = 'Sam'): Promise<number> {
  await addLatte(page);
  await page.getByRole('link', { name: 'Cart' }).click();
  await page.getByRole('button', { name: 'Choose pickup time' }).click();
  await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('textbox', { name: 'Your first name' }).fill(name);
  await page.getByRole('button', { name: 'Pay and place order' }).click();
  const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  await expect(heading).toBeVisible();
  return Number((await heading.innerText()).replace('Order ', ''));
}

export async function addLatte(page: Page) {
  await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  await page.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
}
