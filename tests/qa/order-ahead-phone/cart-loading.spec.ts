import type { BrowserContext, Page } from '@playwright/test';
import { test, expect } from '../lib/stack';
import { addLatte, expectNoOverflowNamed, settleAnimations, zoomText200, expectUsConventions } from './helpers';
import { expectBreaksBetweenWordsOnly, labelOf } from './labels';
import { newPhone, placeOrder, tabletOpenDetail, tabletMarkUnavailable, openTablet, addToCart } from '../order-ahead/helpers';

// Closeout re-check (Checkpoint 6): the cart before the first snapshot, P3-12, P3-12a, P3-12b.
// Sources:
//  - docs/ux/order-ahead-phone/flow.md section 4.4 rows P3-12, P3-12a, P3-12b and the rules under the
//    table ("The cart before the first snapshot (2026-12-09a, QA N1)"), rev 2026-12-09a
//  - docs/ux/order-ahead-phone/flow.md F7 (the cart is still there when they return), section 3.3
//    "Exits" (no screen says something untrue), section 5.4 announcements, section 6 focus
//  - docs/design-system/components.md section 9 (Banner announce modes: `status` is polite and never
//    focused), section 1 (a blocked control: aria-disabled plus a reason tied with aria-describedby)
//  - docs/build/order-ahead-phone.md section 9
// Copy is word for word from the flow's copy column.

const COPY = {
  heading: 'Your cart',
  loading: 'Loading your cart…',
  offline: "Can't load your cart. You're offline.",
  server: "Can't load your cart right now. We'll keep trying.",
  blocked: 'You can choose a pickup time once your cart has loaded.',
  empty: 'Your cart is empty.',
  unavailableReason: 'Remove or change the items marked Unavailable to continue.',
};

const CONTEXT = { viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;

/**
 * Passes every server message of one page through, except while `held`: then none reach the page
 * (the phone has a socket but never gets its snapshot). Install before the page opens.
 */
async function holdServerMessages(page: Page) {
  const state = { held: true, flushers: [] as Array<() => void> };
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer();
    const queue: Array<string | Buffer> = [];
    state.flushers.push(() => {
      for (const m of queue.splice(0)) {
        try {
          ws.send(m);
        } catch {
          /* the page closed this socket already */
        }
      }
    });
    server.onMessage((m) => (state.held ? queue.push(m) : ws.send(m)));
    ws.onMessage((m) => server.send(m));
  });
  return {
    release() {
      state.held = false;
      for (const f of state.flushers) f();
    },
  };
}

/** Records every time the text is added to the page, and which live region it was added inside. */
async function watchAppearances(page: Page, text: string) {
  await page.addInitScript((needle: string) => {
    const w = window as unknown as { __qaSeen: Array<{ role: string | null; live: string | null; ds: boolean }> };
    w.__qaSeen = [];
    const record = (node: Node) => {
      const el = node.nodeType === 3 ? node.parentElement : (node as Element);
      if (!el || !(el.textContent ?? '').includes(needle)) return;
      // only the innermost element that holds the text counts once
      let live: Element | null = el;
      let role: string | null = null;
      let ariaLive: string | null = null;
      while (live) {
        const r = live.getAttribute('role');
        const l = live.getAttribute('aria-live');
        if (r === 'status' || r === 'alert' || l === 'polite' || l === 'assertive') {
          role = r;
          ariaLive = l;
          break;
        }
        live = live.parentElement;
      }
      w.__qaSeen.push({ role, live: ariaLive, ds: !!el.closest('[data-ds-live]') });
    };
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'childList') r.addedNodes.forEach((n) => (n.textContent ?? '').includes(needle) && record(n));
        else if (r.type === 'characterData' && (r.target.textContent ?? '').includes(needle)) record(r.target);
      }
    }).observe(document, { subtree: true, childList: true, characterData: true });
  }, text);
}

const seenOf = (page: Page) =>
  page.evaluate(() => (window as unknown as { __qaSeen: Array<{ role: string | null; live: string | null; ds: boolean }> }).__qaSeen);

/** The cart's page text must say nothing the phone cannot know: no price, no total, no list. */
async function expectNothingInvented(page: Page, where: string) {
  const text = await page.evaluate(() => document.body.innerText);
  expect.soft(text, `${where}: never "${COPY.empty}"`).not.toContain(COPY.empty);
  expect.soft(text, `${where}: no price`).not.toMatch(/\$\d/);
  expect.soft(text, `${where}: no total`).not.toMatch(/\bTotal\b/);
  expect.soft(text, `${where}: no "Last updated"`).not.toContain('Last updated');
  expect.soft(await page.locator('[data-part="item-row"]').count(), `${where}: no cart lines`).toBe(0);
  expect.soft(text, `${where}: no "Latte" (the saved line holds ids only)`).not.toContain('Latte');
}

async function expectBlockedPickup(page: Page, where: string) {
  const button = page.getByRole('button', { name: 'Choose pickup time' });
  await expect(button, `${where}: "Choose pickup time" is shown`).toBeVisible();
  await expect.soft(button, `${where}: it can't be used (aria-disabled)`).toHaveAttribute('aria-disabled', 'true');
  await expect.soft(button, `${where}: its reason is its description`).toHaveAccessibleDescription(COPY.blocked);
  await expect.soft(page.getByText(COPY.blocked, { exact: true }), `${where}: the reason is visible text`).toBeVisible();
  const before = page.url();
  await button.click({ force: true });
  await page.waitForTimeout(150);
  expect.soft(page.url(), `${where}: activating it does nothing`).toBe(before);
}

/** Moves to /basket inside the app (a screen change, so focus moves to the heading). */
async function goToCartInApp(page: Page, phoneUrl: string) {
  await page.goto(`${phoneUrl}/`);
  const link = page.getByRole('link', { name: /^Cart/ });
  if (await link.isVisible({ timeout: 1500 }).catch(() => false)) {
    await link.click();
    return 'cart link';
  }
  // Fallback: a router-style history entry, so the app sees a screen change (not a first load).
  await page.evaluate(() => {
    history.pushState({ usr: null, key: 'qa-nav', idx: 1 }, '', '/basket');
    window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
  });
  return 'history entry';
}

async function savedCartContext(stack: { phoneUrl: string; startedAt: string }, browser: import('@playwright/test').Browser) {
  const ctx = await browser.newContext(CONTEXT);
  const first = await ctx.newPage();
  await first.clock.install({ time: new Date(stack.startedAt) });
  await first.goto(stack.phoneUrl);
  await addLatte(first);
  await expect(first.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible();
  return { ctx, first };
}

/** A second page of the context, its clock `days` days off the server's day (0 = equal). */
async function secondPage(ctx: BrowserContext, stack: { startedAt: string }, days: number) {
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date(Date.parse(stack.startedAt) + days * 86_400_000) });
  return page;
}

const SKEWS = [
  { name: 'equal to the server day', days: 0 },
  { name: 'a day ahead of the server', days: 1 },
  { name: 'a day behind the server', days: -1 },
];

test.describe('Cart P3-12 loading (app)', () => {
  for (const skew of SKEWS) {
    test(`P3-12 with the phone clock ${skew.name}: loading message, no list or total, blocked "Choose pickup time", never "empty"; then P3-1`, async ({ stack, browser }) => {
      const { ctx } = await savedCartContext(stack, browser);
      const page = await secondPage(ctx, stack, skew.days);
      await watchAppearances(page, COPY.loading);
      const hold = await holdServerMessages(page);
      await page.goto(`${stack.phoneUrl}/basket`);
      await expect(page.getByRole('heading', { level: 1, name: COPY.heading })).toBeVisible();
      await expect(page.getByText(COPY.loading, { exact: true }), 'P3-12 shows "Loading your cart…"').toBeVisible();
      await expect(page).toHaveTitle("Your cart · Kirk's Cafe");
      await expectNothingInvented(page, `P3-12 (${skew.name})`);
      await expectBlockedPickup(page, `P3-12 (${skew.name})`);
      await expect(page.getByRole('link', { name: 'Back to menu' }), 'Back works as usual').toBeVisible();
      await expectUsConventions(page, 'P3-12');
      // "Nothing is announced": the loading text never goes to the app's polite or assertive region
      const seen = await seenOf(page);
      expect.soft(seen.filter((s) => s.ds), 'the loading message is not sent through the app live region').toEqual([]);
      expect.soft(seen.filter((s) => s.role === 'alert' || s.live === 'assertive'), 'the loading message is never an alert').toEqual([]);
      // the first snapshot arrives: P3-1, announced nothing, focus not taken
      hold.release();
      await expect(page.locator('[data-part="item-row"]').first(), 'the cart lines appear').toBeVisible({ timeout: 20_000 });
      await expect(page.getByText(/^Total \$\d/), 'the total appears with the lines').toBeVisible();
      await expect(page.getByText(COPY.loading, { exact: true })).toHaveCount(0);
      const go = page.getByRole('button', { name: 'Choose pickup time' });
      await expect.soft(go, 'the button can be used again').not.toHaveAttribute('aria-disabled', 'true');
      await expect.soft(go).not.toHaveAccessibleDescription(COPY.blocked);
      await expect(page.getByText(COPY.empty)).toHaveCount(0);
      await ctx.close();
    });
  }

  test('P3-12 focus: arriving from another screen puts focus on the "Your cart" heading and nothing in the state moves it', async ({ stack, browser }, testInfo) => {
    const { ctx } = await savedCartContext(stack, browser);
    const page = await secondPage(ctx, stack, 0);
    const hold = await holdServerMessages(page);
    const how = await goToCartInApp(page, stack.phoneUrl);
    testInfo.annotations.push({ type: 'how the cart was reached', description: how });
    const heading = page.getByRole('heading', { level: 1, name: COPY.heading });
    await expect(page.getByText(COPY.loading, { exact: true })).toBeVisible();
    await expect(heading, 'focus is on the heading in P3-12').toBeFocused();
    await page.waitForTimeout(1500);
    await expect(heading, 'focus stays on the heading').toBeFocused();
    hold.release();
    await expect(page.locator('[data-part="item-row"]').first()).toBeVisible({ timeout: 20_000 });
    await expect(heading, 'the menu arriving does not move focus (flow rule 2)').toBeFocused();
    await ctx.close();
  });

  test('P3-12 then P3-4: the first snapshot marks a line whose menu item is now Unavailable, and the pickup button stays blocked with the P3-4 reason', async ({ stack, pair, browser }) => {
    const { tablet } = pair;
    // a second phone saves a cart with Banana bread
    const other = await newPhone(browser);
    await other.page.clock.install({ time: new Date(stack.startedAt) });
    await pair.phone.clock.install({ time: new Date(stack.startedAt) });
    await other.page.goto(stack.phoneUrl);
    await expect(other.page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
    await addToCart(other.page, { item: 'Banana bread' });
    // the first phone places an order for it so the barista has an order to mark from
    await openTablet(tablet, stack);
    await pair.phone.goto(stack.phoneUrl);
    await expect(pair.phone.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
    const n = await placeOrder(pair.phone, { lines: [{ item: 'Banana bread' }] });
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Banana bread');
    // the other phone opens its cart with its snapshot held
    await other.page.reload();
    const hold = await holdServerMessages(other.page);
    await other.page.goto(`${stack.phoneUrl}/basket`);
    await expect(other.page.getByText(COPY.loading, { exact: true })).toBeVisible();
    hold.release();
    const row = other.page.locator('[data-part="item-row"]').first();
    await expect(row, 'the line appears').toBeVisible({ timeout: 20_000 });
    await expect(row).toContainText('Banana bread');
    await expect(row, 'it is marked Unavailable (P3-4)').toContainText('Unavailable');
    const go = other.page.getByRole('button', { name: 'Choose pickup time' });
    await expect(go).toHaveAttribute('aria-disabled', 'true');
    await expect(go).toHaveAccessibleDescription(COPY.unavailableReason);
    await other.close();
  });
});

for (const failure of [
  { id: 'P3-12a', text: COPY.offline },
  { id: 'P3-12b', text: COPY.server },
]) {
  test.describe(`Cart ${failure.id} (app)`, () => {
    test(`${failure.id}: exact message replaces the loading text once, politely (role=status), "Try again" keeps the same element, the pickup button stays blocked, never "empty"`, async ({ stack, browser }, testInfo) => {
      const { ctx } = await savedCartContext(stack, browser);
      const page = await secondPage(ctx, stack, 0);
      await watchAppearances(page, failure.text);
      if (failure.id === 'P3-12b') {
        await stack.dropConnections('all', 40_000);
        await page.goto(`${stack.phoneUrl}/basket`);
      } else {
        await holdServerMessages(page);
        await page.goto(`${stack.phoneUrl}/basket`);
        await expect(page.getByText(COPY.loading, { exact: true })).toBeVisible();
        await ctx.setOffline(true);
      }
      const message = page.getByText(failure.text, { exact: true });
      await expect(message, `${failure.id} message`).toBeVisible({ timeout: 30_000 });
      await expect(page.getByText(COPY.loading, { exact: true }), 'the loading message is replaced, not stacked').toHaveCount(0);
      await expect(page.getByRole('heading', { level: 1, name: COPY.heading })).toBeVisible();
      await expectNothingInvented(page, failure.id);
      await expectBlockedPickup(page, failure.id);
      const banner = page.locator('[data-part="banner"]').filter({ hasText: failure.text });
      await expect(banner).toHaveCount(1);
      await expect.soft(banner, 'announced politely: role=status').toHaveAttribute('role', 'status');
      await expect.soft(banner, 'never focused').not.toHaveAttribute('tabindex', /.*/);
      await expect.soft(banner).toHaveAttribute('data-announce', 'status');
      // tag the element, press "Try again" while it still fails, wait through retries: same element, same text
      await banner.evaluate((el) => el.setAttribute('data-qa-same', '1'));
      const tryAgain = banner.getByRole('button', { name: 'Try again' });
      await expect(tryAgain).toBeVisible();
      await tryAgain.click();
      await page.waitForTimeout(failure.id === 'P3-12b' ? 6000 : 3000);
      const stillThere = await page.locator('[data-part="banner"][data-qa-same="1"]').count();
      const textNow = await page.locator('[data-part="banner"]').filter({ hasText: failure.text }).count();
      expect.soft(stillThere, 'a retry that fails again leaves the same element alone (nothing announced again)').toBe(1);
      expect.soft(textNow, 'the message is not duplicated').toBe(1);
      const seen = await seenOf(page);
      testInfo.annotations.push({ type: 'appearances of the message', description: JSON.stringify(seen) });
      expect.soft(seen.length, `${failure.id} text is added to the page exactly once (announced once)`).toBe(1);
      expect.soft(seen.filter((s) => s.ds).length, 'not via the app live region (useAnnounce)').toBe(0);
      expect.soft(seen[0]?.role, 'its live region is role=status').toBe('status');
      expect.soft(seen.filter((s) => s.role === 'alert' || s.live === 'assertive').length, 'never assertive').toBe(0);
      await ctx.close();
    });

    test(`${failure.id}: focus stays on the heading when the message arrives (arriving from another screen)`, async ({ stack, browser }) => {
      const { ctx } = await savedCartContext(stack, browser);
      const page = await secondPage(ctx, stack, 0);
      await holdServerMessages(page);
      await goToCartInApp(page, stack.phoneUrl);
      const heading = page.getByRole('heading', { level: 1, name: COPY.heading });
      await expect(page.getByText(COPY.loading, { exact: true })).toBeVisible();
      await expect(heading).toBeFocused();
      if (failure.id === 'P3-12a') await ctx.setOffline(true);
      await expect(page.getByText(failure.text, { exact: true })).toBeVisible({ timeout: 45_000 });
      await expect(heading, 'focus does not move to the message').toBeFocused();
      await ctx.close();
    });

    for (const size of [
      { name: '390 wide', width: 390, height: 844 },
      { name: '320 wide', width: 320, height: 640 },
    ]) {
      test(`${failure.id} at ${size.name} with text at 200%: no sideways scroll, "Try again" breaks between words only, the blocked button stays on screen`, async ({ stack, browser }) => {
        const { ctx } = await savedCartContext(stack, browser);
        const page = await secondPage(ctx, stack, 0);
        await page.setViewportSize({ width: size.width, height: size.height });
        if (failure.id === 'P3-12b') {
          await stack.dropConnections('all', 40_000);
          await page.goto(`${stack.phoneUrl}/basket`);
        } else {
          await holdServerMessages(page);
          await page.goto(`${stack.phoneUrl}/basket`);
          await expect(page.getByText(COPY.loading, { exact: true })).toBeVisible();
          await ctx.setOffline(true);
        }
        await expect(page.getByText(failure.text, { exact: true })).toBeVisible({ timeout: 30_000 });
        await zoomText200(page);
        await settleAnimations(page);
        await expectNoOverflowNamed(page, `${failure.id} at ${size.name}, 200% text`);
        const banner = page.locator('[data-part="banner"]').filter({ hasText: failure.text });
        const button = banner.getByRole('button', { name: 'Try again' });
        await expectBreaksBetweenWordsOnly(page, labelOf(button), button, `${failure.id} "Try again" at ${size.name}`);
        const pickup = page.getByRole('button', { name: 'Choose pickup time' });
        await pickup.scrollIntoViewIfNeeded();
        const box = await pickup.boundingBox();
        expect.soft(box && box.x >= -0.5 && box.x + box.width <= size.width + 0.5, '"Choose pickup time" stays inside the viewport').toBe(true);
        await ctx.close();
      });
    }
  });
}

test.describe('Cart P3-12 layout (app)', () => {
  for (const size of [
    { name: '390 wide', width: 390, height: 844 },
    { name: '320 wide', width: 320, height: 640 },
  ]) {
    test(`P3-12 at ${size.name} with text at 200%: no sideways scroll, the loading message and the blocked button are on screen`, async ({ stack, browser }) => {
      const { ctx } = await savedCartContext(stack, browser);
      const page = await secondPage(ctx, stack, 0);
      await page.setViewportSize({ width: size.width, height: size.height });
      await holdServerMessages(page);
      await page.goto(`${stack.phoneUrl}/basket`);
      await expect(page.getByText(COPY.loading, { exact: true })).toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      await expectNoOverflowNamed(page, `P3-12 at ${size.name}, 200% text`);
      const pickup = page.getByRole('button', { name: 'Choose pickup time' });
      await pickup.scrollIntoViewIfNeeded();
      const box = await pickup.boundingBox();
      expect.soft(box && box.x >= -0.5 && box.x + box.width <= size.width + 0.5, 'the button is inside the viewport').toBe(true);
      expect.soft(box?.height ?? 0, 'the button is at least 44 px tall (design system target)').toBeGreaterThanOrEqual(44);
      await expect(page.getByText(COPY.blocked, { exact: true })).toBeVisible();
      await ctx.close();
    });
  }
});

export type _Unused = BrowserContext;
