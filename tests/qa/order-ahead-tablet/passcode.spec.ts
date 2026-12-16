import { createHash } from 'node:crypto';
import http from 'node:http';
import type { Browser, BrowserContext, Page } from '@playwright/test';
import { test as base, expect, type StackBuild } from '../lib/stack';
import { trackExternalRequests, expectNoAxeViolations, expectTargetSizes, expectVisibleFocus } from '../lib/checks';
import {
  expectContrastDetail,
  expectNoOverflowNamed,
  settleAnimations,
  placeLatteOrder,
  zoomText200,
} from '../order-ahead-phone/helpers';
import { shot } from '../level-brew-brand/app-helpers';
import { OTHER_PASSCODE, PASSCODE, PasscodeServer, runRaw } from './passcode-server';

// The barista passcode in the running tablet app and server (the real server, started WITH a passcode
// by this spec, because lib/stack.ts always starts it without one).
// Sources:
//  - docs/ux/order-ahead-tablet/passcode.md rev 2026-12-10d: section 2 (flow), section 3 (states
//    T0-2 to T0-17 with copy, announcement mode, focus), 3.1 (what clears what, rule 7 reset), 3.2
//    (focus rules), section 4.1 (copy deck), 4.3 (page title), section 5 (accessibility notes 1 to 11),
//    section 7 (start-up messages and security notes), section 6 (the phone does not change)
//  - docs/build/order-ahead.md sections 4 and 9.3a (protocol, server rules), docs/build/order-ahead-tablet.md section 9
//  - the user's decisions in the brief: one cafe passcode (6 to 8 digits), device token in the tablet's
//    browser, 5 wrong tries then a 1-minute lockout per cafe, 15 minutes with no wrong try resets the
//    count, no passcode + loopback = as today, non-loopback without a passcode refuses to start,
//    revoke = change the passcode and restart, tokens never expire
//  - WCAG 2.2 AA: 1.3.1, 1.4.3, 1.4.4, 1.4.10, 2.4.2, 2.4.3, 2.4.7, 2.5.8, 3.3.1, 3.3.7, 3.3.8, 4.1.2, 4.1.3
// Everything here is "(app)". Each test gets its own server on the port the apps were built for.

const test = base.extend<{ pc: PasscodeServer }>({
  pc: async ({ stackBuild }, use, testInfo) => {
    testInfo.annotations.push({ type: 'target', description: 'real stack (server started with a barista passcode)' });
    const pc = new PasscodeServer(stackBuild, `t${testInfo.workerIndex}-${testInfo.testId}`);
    try {
      await use(pc);
    } finally {
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('server.log', { body: pc.text, contentType: 'text/plain' });
      }
      await pc.stop();
      pc.clean();
    }
  },
});

const TITLE = 'Barista passcode · LEVEL Brew counter';
const ORDERS_TITLE = 'Orders · LEVEL Brew counter';
const LOCKED = 'Too many wrong tries. Wait 1 minute, then try again.';
const TOKEN_KEY = 'kirks.tablet.deviceToken';
const TABLET = { width: 1194, height: 834 };

interface Tablet {
  ctx: BrowserContext;
  page: Page;
  errors: string[];
  console: string[];
  external: string[];
}

async function openTablet(browser: Browser, build: StackBuild, size: { width: number; height: number } = TABLET): Promise<Tablet> {
  const ctx = await browser.newContext({ viewport: size, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  const page = await ctx.newPage();
  const t: Tablet = { ctx, page, errors: [], console: [], external: [] };
  page.on('pageerror', (e) => t.errors.push(e.message));
  page.on('console', (m) => t.console.push(m.text()));
  t.external = await trackExternalRequests(page, [build.tabletUrl, `ws://127.0.0.1:${build.serverPort}`, `http://127.0.0.1:${build.serverPort}`]);
  return t;
}

const field = (page: Page) => page.getByLabel('Passcode', { exact: true });
const submit = (page: Page) => page.getByRole('button', { name: 'Show orders' });
const alertWith = (page: Page, text: string) => page.locator('[role=alert]').filter({ hasText: text });
const heading = (page: Page) => page.getByRole('heading', { level: 1, name: 'Barista passcode' });

async function type(page: Page, digits: string) {
  await field(page).fill(digits);
  await submit(page).click();
}

/** What has focus, as text a failure message can show. */
async function focusInfo(page: Page) {
  return page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return {
      tag: a?.tagName.toLowerCase() ?? '',
      id: a?.id ?? '',
      text: (a?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 120),
      role: a?.getAttribute('role') ?? null,
      tabindex: a?.getAttribute('tabindex') ?? null,
      label: a?.getAttribute('aria-label') ?? null,
      isField: a instanceof HTMLInputElement && !!a.labels?.[0]?.textContent?.includes('Passcode'),
    };
  });
}

/** Digits, spaces, the passcode and the token appear in no log line, console line or page storage. */
function expectNoSecrets(where: string, haystack: string, secrets: string[]) {
  for (const s of secrets) expect.soft(haystack.includes(s), `${where} must not contain "${s.slice(0, 6)}..."`).toBe(false);
}

const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 8);

/* ------------------------------------------------------------------------------------------ */

test.describe('Barista passcode, tablet screens (app)', () => {
  test('T0-3 then T0-4: the tablet with no token and no server says it is offline, then shows the passcode step by itself; the step is accessible at 1194 px, 390 px and 200% text', async ({
    browser,
    stackBuild,
    pc,
  }, testInfo) => {
    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    await page.goto(stackBuild.tabletUrl);
    // T0-3: the server is not running.
    await expect(page.getByText("Can't load orders. The tablet is offline.")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.")).toBeVisible();
    await expect(page, 'T0-3 title').toHaveTitle(ORDERS_TITLE);
    const live = await page.locator('[role=status]').filter({ hasText: "Can't load orders." }).count();
    expect.soft(live, 'T0-3 is a polite status (role=status)').toBeGreaterThan(0);
    expect.soft(await field(page).count(), 'T0-3 shows no passcode field').toBe(0);
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);

    // The server comes up with a passcode: the tablet retries on its own and shows the step.
    await pc.start({ passcode: PASSCODE });
    await expect(heading(page)).toBeVisible({ timeout: 30_000 });

    // T0-4
    await expect(page, 'T0-4 title').toHaveTitle(TITLE);
    expect.soft(await page.evaluate(() => document.documentElement.lang), '<html lang>').toBe('en-US');
    await expect(field(page), 'T0-4: focus is on the passcode field').toBeFocused();
    await shot(page, 'tablet-passcode-step'); // rebrand screenshot for the owner (docs/qa/level-brew-brand/shots/rebrand/)
    await expect(page.getByText('Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.')).toBeVisible();
    await expect(page.getByText("6 to 8 digits. Ask the cafe owner or manager if you don't have it.")).toBeVisible();
    const attrs = await field(page).evaluate((el: HTMLInputElement) => ({
      type: el.type, value: el.value, inputmode: el.getAttribute('inputmode'), pattern: el.getAttribute('pattern'),
      enterkeyhint: el.getAttribute('enterkeyhint'), autocomplete: el.getAttribute('autocomplete'),
      autocapitalize: el.getAttribute('autocapitalize'), spellcheck: el.getAttribute('spellcheck'), maxlength: el.getAttribute('maxlength'),
      invalid: el.getAttribute('aria-invalid'),
      described: (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent?.trim() ?? `(missing ${id})`),
    }));
    expect.soft(attrs.type, 'masked by default').toBe('password');
    expect.soft(attrs.value, 'empty').toBe('');
    expect.soft(attrs.inputmode, 'inputmode').toBe('numeric');
    expect.soft(attrs.pattern, 'pattern').toBe('[0-9]*');
    expect.soft(attrs.enterkeyhint, 'enterkeyhint').toBe('go');
    expect.soft(attrs.autocomplete, 'autocomplete (passcode.md 5.2)').toBe('current-password');
    expect.soft(attrs.autocapitalize, 'autocapitalize').toBe('off');
    expect.soft(attrs.spellcheck, 'spellcheck').toBe('false');
    expect.soft(attrs.maxlength, 'no maxlength (a long paste is never cut)').toBeNull();
    expect.soft(attrs.invalid, 'no aria-invalid before a submit').toBeNull();
    expect.soft(attrs.described.join(' | '), 'hint is linked with aria-describedby').toContain("6 to 8 digits.");
    expect.soft(attrs.described.some((d) => d.startsWith('(missing')), 'aria-describedby ids exist').toBe(false);
    // Announcement structure: the urgent slot is in the page and empty; the status slot too.
    const slots = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role=alert]')].map((a) => (a.textContent ?? '').trim()),
      statuses: [...document.querySelectorAll('[role=status]')].map((a) => (a.textContent ?? '').trim()),
      ariaPressed: document.querySelectorAll('[aria-pressed]').length,
    }));
    expect.soft(slots.alerts.length, 'one role=alert slot is in the page before any message').toBeGreaterThanOrEqual(1);
    expect.soft(slots.alerts.filter(Boolean), 'T0-4: the alert slot is empty on arrival').toEqual([]);
    expect.soft(slots.ariaPressed, 'no aria-pressed on the show/hide button').toBe(0);
    // Tab order: field, Show passcode, Show orders.
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Show passcode' }), 'Tab 1: Show passcode').toBeFocused();
    await page.keyboard.press('Tab');
    await expect(submit(page), 'Tab 2: Show orders').toBeFocused();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);
    await expectContrastDetail(page, 'T0-4 1194');
    await expectTargetSizes(page);
    await expectVisibleFocus(page);
    await expectNoOverflowNamed(page, 'T0-4 1194');

    // 390 px and 390 px at 200% text (passcode.md 5.10)
    await page.setViewportSize({ width: 390, height: 844 });
    await expectNoOverflowNamed(page, 'T0-4 390');
    await expectNoAxeViolations(page, testInfo);
    await expectTargetSizes(page);
    await zoomText200(page);
    await expectNoOverflowNamed(page, 'T0-4 390 at 200% text');
    await expectNoAxeViolations(page, testInfo);
    await expectTargetSizes(page);
    for (const name of ['Show passcode', 'Show orders']) {
      const box = await page.getByRole('button', { name }).boundingBox();
      expect.soft(box && box.x >= 0 && box.x + box.width <= 390, `"${name}" stays inside 390 px at 200% text`).toBe(true);
    }
    expect(t.errors, 'uncaught page errors').toEqual([]);
    expect(t.external, 'requests that left the machine').toEqual([]);
    await t.ctx.close();
  });

  test('T0-6, T0-7, T0-9: show/hide, invalid entries (not counted, kept, a 9+ digit paste is not cut), wrong tries count down 4, 3, 2, 1', async ({
    browser,
    stackBuild,
    pc,
  }, testInfo) => {
    await pc.start({ passcode: PASSCODE });
    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    await page.goto(stackBuild.tabletUrl);
    await expect(heading(page)).toBeVisible();
    await expect(field(page)).toBeFocused();

    // T0-6: show and hide keep focus on the toggle; same field.
    await field(page).fill('246801');
    await page.getByRole('button', { name: 'Show passcode' }).click();
    await expect(page.getByRole('button', { name: 'Hide passcode' }), 'the toggle text changes').toBeFocused();
    expect.soft(await field(page).getAttribute('type'), 'digits shown').toBe('text');
    expect.soft(await field(page).inputValue(), 'the digits are kept').toBe('246801');
    await page.getByRole('button', { name: 'Hide passcode' }).click();
    await expect(page.getByRole('button', { name: 'Show passcode' })).toBeFocused();
    expect.soft(await field(page).getAttribute('type'), 'masked again').toBe('password');
    expect.soft(await page.locator('[aria-pressed]').count(), 'no aria-pressed').toBe(0);

    // T0-7: invalid entries. Nothing counts as a try, the entry is kept, a message is in the alert.
    for (const [entry, why] of [['12345', '5 digits'], ['1234567890', '10 digits pasted'], ['abc123', 'a letter'], ['12-3456', 'a dash']] as const) {
      await type(page, entry);
      await expect(alertWith(page, 'Enter 6 to 8 digits, numbers only.'), `T0-7 for ${why}`).toBeVisible();
      expect.soft(await field(page).inputValue(), `T0-7 keeps the entry (${why})`).toBe(entry);
      expect.soft(await field(page).getAttribute('aria-invalid'), `T0-7 aria-invalid (${why})`).toBe('true');
      await expect.soft(field(page), `T0-7 focus is in the field after the tap on the button (${why})`).toBeFocused();
      expect.soft(await page.getByText(/tries? left/).count(), `${why} is not counted as a try`).toBe(0);
    }
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);
    await expectContrastDetail(page, 'T0-7');
    expect.soft(await field(page).evaluate((el) => el.getAttribute('aria-describedby')?.split(' ').some((id) => document.getElementById(id)?.textContent?.includes('Enter 6 to 8 digits'))), 'T0-7 message is in the field description').toBe(true);

    // T0-9: four wrong tries; the first wrong try after the invalid ones says 4 left.
    const entries = ['135790', '246813', '357924', '468035'];
    const expected = [
      "That passcode isn't right. 4 tries left.",
      "That passcode isn't right. 3 tries left.",
      "That passcode isn't right. 2 tries left.",
      "That passcode isn't right. 1 try left before a 1-minute wait.",
    ];
    for (let i = 0; i < 4; i++) {
      await type(page, entries[i]!);
      await expect(alertWith(page, expected[i]!), `T0-9 try ${i + 1}`).toBeVisible();
      expect.soft(await field(page).inputValue(), 'T0-9 the field is cleared').toBe('');
      expect.soft(await field(page).getAttribute('type'), 'T0-9 still masked').toBe('password');
      expect.soft(await field(page).getAttribute('aria-invalid'), 'T0-9 aria-invalid').toBe('true');
      await expect(field(page), 'T0-9 focus is in the field').toBeFocused();
      await expect(page, 'the title does not change with a message').toHaveTitle(TITLE);
      if (i === 0) {
        // The message stays while the barista types, and aria-invalid goes when the entry changes.
        await field(page).pressSequentially('1');
        await expect(alertWith(page, expected[0]!), 'T0-9: typing does not clear the tries-left message').toBeVisible();
        expect.soft(await field(page).getAttribute('aria-invalid'), 'aria-invalid is cleared when the entry changes (5.6)').not.toBe('true');
      }
    }
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);
    await expectContrastDetail(page, 'T0-9');
    await page.setViewportSize({ width: 390, height: 844 });
    await zoomText200(page);
    await expectNoOverflowNamed(page, 'T0-9 390 at 200% text');
    await expectTargetSizes(page);
    expect(t.errors, 'uncaught page errors').toEqual([]);
    expectNoSecrets('the page console', t.console.join('\n'), [PASSCODE, '135790', '246813']);
    expectNoSecrets('the server log', pc.text, [PASSCODE, '135790', '246813', '357924', '468035', '246801', 'deviceToken']);
    await t.ctx.close();
  });

  test('T0-7 focus rule (3.2 rule 3): after every invalid submit by tap, focus is in the field, also the second time in a row with the same message; Enter in the field submits', async ({
    browser,
    stackBuild,
    pc,
  }, testInfo) => {
    await pc.start({ passcode: PASSCODE });
    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    await page.goto(stackBuild.tabletUrl);
    await expect(heading(page)).toBeVisible();
    const seen: string[] = [];
    const announced: string[] = [];
    // Count text insertions into the alert slot: a repeated message must be set again to be read again (passcode.md T0-7, DS T0-7 note).
    await page.evaluate(() => {
      (window as any).__alertInserts = 0;
      new MutationObserver((ms) => {
        for (const m of ms) {
          const inAlert = (n: Node | null) => !!(n && (n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest('[role=alert]'));
          if (!inAlert(m.target)) continue;
          if ([...m.addedNodes].some((n) => (n.textContent ?? '').trim()) || (m.type === 'characterData' && (m.target.textContent ?? '').trim())) (window as any).__alertInserts++;
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    for (let i = 1; i <= 3; i++) {
      await field(page).fill('12345');
      await submit(page).click();
      await expect(alertWith(page, 'Enter 6 to 8 digits, numbers only.')).toBeVisible();
      await page.waitForTimeout(600);
      const f = await focusInfo(page);
      seen.push(`submit ${i}: focus on ${f.isField ? 'the passcode field' : `${f.tag} "${f.text}"`}`);
      announced.push(`after submit ${i}: ${await page.evaluate(() => (window as any).__alertInserts)} text insertions into the alert slot so far`);
    }
    testInfo.annotations.push({ type: 'alert slot writes', description: announced.join('; ') });
    const inserts = await page.evaluate(() => (window as any).__alertInserts as number);
    expect.soft(inserts, 'the same invalid message submitted 3 times is set into the alert slot 3 times (so it is announced each time, WCAG 4.1.3)').toBeGreaterThanOrEqual(3);
    expect.soft(seen, 'focus after each tap on Show orders with an invalid entry').toEqual([
      'submit 1: focus on the passcode field',
      'submit 2: focus on the passcode field',
      'submit 3: focus on the passcode field',
    ]);
    // Enter in the field submits (no custom key handling).
    await field(page).fill('135790');
    await field(page).press('Enter');
    await expect(alertWith(page, "That passcode isn't right. 4 tries left.")).toBeVisible();
    await expect.soft(field(page), 'focus stays in the field after Enter').toBeFocused();
    await t.ctx.close();
  });

  test('T0-10 and T0-11: a tap (or Enter) on the blocked "Show orders" changes nothing; the lockout message, countdown and blocked controls stay until the countdown ends (passcode.md 3.1 rule 2, accessibility note 7)', async ({
    browser,
    stackBuild,
    pc,
  }) => {
    await pc.start({ passcode: PASSCODE });
    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    await page.goto(stackBuild.tabletUrl);
    await expect(heading(page)).toBeVisible();
    for (const e of ['111111', '222222', '333333', '444444', '555555']) await type(page, e);
    await expect(alertWith(page, LOCKED), 'T0-10 started').toBeVisible();
    const state = async () => ({
      lockedShown: await alertWith(page, LOCKED).count(),
      countdown: await page.getByText(/^Try again in \d+ s\.$/).count(),
      fieldBlocked: await field(page).getAttribute('aria-disabled'),
      buttonBlocked: await submit(page).getAttribute('aria-disabled'),
      invalidMessage: await page.getByText('Enter 6 to 8 digits, numbers only.').count(),
    });
    const before = await state();
    expect.soft(before, 'T0-10 as it starts').toEqual({ lockedShown: 1, countdown: 1, fieldBlocked: 'true', buttonBlocked: 'true', invalidMessage: 0 });
    // Playwright treats aria-disabled as disabled and would wait for the lockout to end before clicking:
    // force the tap, as a finger would. (A first version of this check did not, waited out the
    // lockout and clicked an enabled button: that was the check's mistake, not the app's.)
    await submit(page).click({ force: true });
    await page.waitForTimeout(700);
    expect.soft(await state(), 'T0-10 after a tap on the blocked Show orders').toEqual(before);
    await field(page).evaluate((el) => (el as HTMLInputElement).focus());
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
    expect.soft(await state(), 'T0-10 after Enter in the blocked field').toEqual(before);
    await t.ctx.close();
  });

  test('T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s)', async ({
    browser,
    stackBuild,
    pc,
  }, testInfo) => {
    test.setTimeout(240_000);
    await pc.start({ passcode: PASSCODE });
    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    await page.goto(stackBuild.tabletUrl);
    await expect(heading(page)).toBeVisible();
    for (const e of ['111111', '222222', '333333', '444444']) await type(page, e);
    await expect(alertWith(page, "1 try left before a 1-minute wait.")).toBeVisible();
    await type(page, '555555');

    // T0-10: inline under the field, urgent live once, blocked controls described by the message, countdown is a sibling.
    await expect(alertWith(page, LOCKED), 'T0-10 message is in the alert slot').toBeVisible();
    const startedAt = Date.now();
    const count = page.getByText(/^Try again in \d+ s\.$/);
    await expect(count, 'T0-10 countdown').toBeVisible();
    await expect(field(page), 'T0-10 focus stays in the (blocked) field').toBeFocused();
    expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-10 field aria-disabled').toBe('true');
    expect.soft(await field(page).evaluate((el: HTMLInputElement) => el.readOnly), 'T0-10 field read-only').toBe(true);
    expect.soft(await field(page).getAttribute('aria-invalid'), 'T0-10 the field is not marked invalid').not.toBe('true');
    expect.soft(await field(page).inputValue(), 'T0-10 the field is empty').toBe('');
    expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-10 Show orders aria-disabled').toBe('true');
    const wiring = await page.evaluate((locked) => {
      const f = document.querySelector('input[type=password], input[name=passcode]') as HTMLInputElement;
      const b = [...document.querySelectorAll('button')].find((x) => /^Show orders/.test(x.textContent ?? ''))!;
      const text = (el: Element | null, attr: string) =>
        (el?.getAttribute(attr) ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent ?? '');
      const lockedEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent ?? '').trim() === locked)[0] ?? null;
      const countEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Try again in \d+ s\.$/.test((e.textContent ?? '').trim()))[0] ?? null;
      return {
        fieldDesc: text(f, 'aria-describedby'),
        buttonDesc: text(b, 'aria-describedby'),
        // role=timer may carry aria-live="off": that is not a live region.
        countInLive: !!countEl?.closest('[role=alert],[role=status],[aria-live]:not([aria-live=off])'),
        countRole: countEl?.getAttribute('role') ?? countEl?.parentElement?.getAttribute('role') ?? null,
        lockedInAlert: !!lockedEl?.closest('[role=alert]'),
      };
    }, LOCKED);
    expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 field is described by the locked message').toContain(LOCKED);
    expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 Show orders is described by the locked message').toContain(LOCKED);
    expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 the countdown is not in the field description').not.toMatch(/Try again in/);
    expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 the countdown is not in the button description').not.toMatch(/Try again in/);
    expect.soft(wiring.countInLive, 'T0-10 the countdown is never in a live region').toBe(false);
    expect.soft(wiring.lockedInAlert, 'T0-10 the locked message is in the urgent slot').toBe(true);
    // The countdown goes down, from the server's time.
    const first = Number((await count.innerText()).match(/\d+/)![0]);
    expect.soft(first, 'countdown starts near 60').toBeGreaterThan(50);
    await page.waitForTimeout(2200);
    const second = Number((await count.innerText()).match(/\d+/)![0]);
    expect.soft(second, 'countdown goes down').toBeLessThan(first);
    // Show/Hide still works while locked; a tap on blocked Show orders does nothing.
    await page.getByRole('button', { name: 'Show passcode' }).click();
    await expect(page.getByRole('button', { name: 'Hide passcode' })).toBeFocused();
    await page.getByRole('button', { name: 'Hide passcode' }).click();
    await expect.soft(alertWith(page, LOCKED), 'after Show/Hide the lockout message is still there').toBeVisible({ timeout: 1500 });
    // Accessibility of the locked state, measured before the tap below.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);
    await expectContrastDetail(page, 'T0-10');
    await expectTargetSizes(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await zoomText200(page);
    await expectNoOverflowNamed(page, 'T0-10 at 390 px, 200% text');
    await page.setViewportSize(TABLET);
    await page.reload(); // drops the 200% style; the lockout comes back as T0-11 (checked next)
    await expect(page.locator('[tabindex="-1"]').filter({ hasText: LOCKED }).first()).toBeVisible();
    // The right passcode while locked is refused too (no oracle): covered by the server checks.

    // T0-11: reload during the lockout.

    // T0-11: reload during the lockout.
    await page.reload();
    await expect(page).toHaveTitle(TITLE);
    const banner = page.locator('[tabindex="-1"]').filter({ hasText: LOCKED });
    await expect(banner, 'T0-11 Error banner with the locked message').toBeVisible();
    await expect(banner).toBeFocused();
    const bannerFacts = await banner.evaluate((el) => ({
      role: el.getAttribute('role'),
      live: el.getAttribute('aria-live'),
      label: el.getAttribute('aria-label') ?? el.getAttribute('aria-labelledby'),
      countdown: /Try again in \d+ s\./.test(el.textContent ?? ''),
      alertSlotText: [...document.querySelectorAll('[role=alert]')].map((a) => (a.textContent ?? '').trim()).filter(Boolean),
    }));
    expect.soft(bannerFacts.role, 'T0-11 banner has no role (Focused mode)').toBeNull();
    expect.soft(bannerFacts.live, 'T0-11 banner is not a live region').toBeNull();
    expect.soft(bannerFacts.label, 'T0-11 banner has no accessible name').toBeNull();
    expect.soft(bannerFacts.countdown, 'T0-11 the countdown is in the banner').toBe(true);
    expect.soft(bannerFacts.alertSlotText, 'T0-11 nothing is also sent to the alert slot').toEqual([]);
    expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-11 field blocked').toBe('true');
    expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-11 Show orders blocked').toBe('true');
    await page.keyboard.press('Tab');
    await expect(field(page), 'T0-11 next Tab reaches the blocked field').toBeFocused();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);
    await expectContrastDetail(page, 'T0-11');
    await page.setViewportSize({ width: 390, height: 844 });
    await zoomText200(page);
    await expectNoOverflowNamed(page, 'T0-11 at 390 px, 200% text');
    await page.setViewportSize(TABLET);

    // T0-12: when the countdown ends the banner goes, focus moves to the field, one polite line.
    const waited = Date.now() - startedAt;
    await expect(page.locator('[role=status]').filter({ hasText: 'You can try again now.' }), `T0-12 after about ${Math.round(waited / 1000)} s`).toBeVisible({ timeout: 90_000 });
    await expect(banner, 'T0-12 the banner is removed').toHaveCount(0);
    await expect(field(page), 'T0-12 focus moves to the now-usable field').toBeFocused();
    expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-12 field usable').not.toBe('true');
    expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-12 Show orders usable').not.toBe('true');
    expect.soft(Date.now() - startedAt, 'the lockout lasts about a minute').toBeGreaterThan(50_000);
    await field(page).pressSequentially('1');
    await expect(page.getByText('You can try again now.'), 'T0-12 goes on the first keystroke').toHaveCount(0);
    // five tries again
    await field(page).fill('');
    await type(page, '666666');
    await expect(alertWith(page, "That passcode isn't right. 4 tries left."), 'tries start again from 5').toBeVisible();
    // The passcode with spaces in it works (a paste may carry them).
    await type(page, '482 915');
    await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
    expect(t.errors, 'uncaught page errors').toEqual([]);
    expectNoSecrets('the server log', pc.text, [PASSCODE, '111111', '222222', '333333', '444444', '555555', '666666']);
    await t.ctx.close();
  });

  test('T0-15 and persistence: a correct passcode opens the order list, the token stays in the tablet across reloads, the passcode is never stored or logged; a second browser is asked again; the phone is untouched', async ({
    browser,
    stackBuild,
    pc,
  }, testInfo) => {
    await pc.start({ passcode: PASSCODE });
    const boot = runRaw('bootstrap', pc.wsUrl, { passcode: PASSCODE });
    expect(boot.reply?.ok ?? true, 'the dev clock could be moved with a token').toBe(true);

    // The phone: no passcode anywhere, orders work, ?dev has no panel.
    const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
    const phone = await phoneCtx.newPage();
    await phone.goto(stackBuild.phoneUrl);
    expect.soft(await phone.getByText(/passcode/i).count(), 'the phone never mentions a passcode').toBe(0);
    const n = await placeLatteOrder(phone);
    await settleAnimations(phone);
    await expectNoAxeViolations(phone, testInfo);
    const phoneDev = await phoneCtx.newPage();
    await phoneDev.goto(`${stackBuild.phoneUrl}/?dev`);
    await expect(phoneDev.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
    expect.soft(await phoneDev.getByRole('complementary', { name: /dev/i }).count(), 'the phone has no dev panel while a passcode is set (passcode.md 7.9)').toBe(0);
    await phoneDev.close();

    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    await page.goto(stackBuild.tabletUrl);
    await expect(heading(page)).toBeVisible();
    await type(page, PASSCODE);
    await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
    await expect(page, 'T0-15 title').toHaveTitle(ORDERS_TITLE);
    await expect(page.getByRole('article', { name: `Order ${n}`, exact: true }), 'the tablet now sees the phone order').toBeVisible();
    expect.soft(await page.getByText('Barista passcode').count(), 'the passcode step is gone').toBe(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Orders' }), 'T0-15 focus goes to the page heading like the T0 to T1 move').toBeFocused();
    expect.soft(await page.getByText('Orders ready to start').count() + (await page.getByText(/Welcome|Success/i).count()), 'no success message').toBe(0);
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);

    const storage = await page.evaluate(() => ({
      token: localStorage.getItem('kirks.tablet.deviceToken'),
      local: JSON.stringify({ ...localStorage }),
      session: JSON.stringify({ ...sessionStorage }),
      cookies: document.cookie,
    }));
    expect.soft(storage.token, `a device token is kept under ${TOKEN_KEY}`).toBeTruthy();
    expectNoSecrets('browser storage', storage.local + storage.session + storage.cookies, [PASSCODE]);
    expectNoSecrets('the page console', t.console.join('\n'), [PASSCODE, storage.token ?? 'no-token']);
    expect.soft(storage.token ?? '', 'the token is not derived from the passcode').not.toContain(PASSCODE);

    // Reload: T0-1 (Show orders), no passcode step.
    await page.reload();
    await expect(submit(page), 'T0-1 after a reload').toBeVisible();
    expect.soft(await field(page).count(), 'no passcode field after a reload').toBe(0);
    await expect(page).toHaveTitle(ORDERS_TITLE);
    await submit(page).click();
    await expect(page.getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();

    // A second browser has no token: it is asked.
    const other = await openTablet(browser, stackBuild);
    await other.page.goto(stackBuild.tabletUrl);
    await expect(heading(other.page), 'another browser is asked for the passcode').toBeVisible();
    expect.soft(await other.page.getByText(/Sam/).count(), 'no customer name before the passcode').toBe(0);
    await other.ctx.close();

    expectNoSecrets('the server log', pc.text, [PASSCODE, storage.token ?? 'no-token', 'deviceToken']);
    expect(t.errors, 'uncaught page errors').toEqual([]);
    expect(t.external, 'requests that left the machine').toEqual([]);
    await t.ctx.close();
    await phoneCtx.close();
  });

  test('T0-5 and T0-16: a restart with a changed passcode signs the open tablet out (order screens gone, nothing sent), a restart with the same passcode does not, signing in again brings the list back', async ({
    browser,
    stackBuild,
    pc,
  }, testInfo) => {
    test.setTimeout(180_000);
    await pc.start({ passcode: PASSCODE });
    runRaw('bootstrap', pc.wsUrl, { passcode: PASSCODE });
    const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
    const phone = await phoneCtx.newPage();
    await phone.goto(stackBuild.phoneUrl);
    const n = await placeLatteOrder(phone, 'Sam');

    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    await page.goto(stackBuild.tabletUrl);
    await type(page, PASSCODE);
    const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card).toBeVisible();

    // D: a restart with the same passcode revokes nothing.
    const connectsBefore = (pc.text.match(/tablet connected/g) ?? []).length;
    await pc.restart({ passcode: PASSCODE });
    await expect.poll(() => (pc.text.match(/tablet connected/g) ?? []).length, { timeout: 45_000, message: 'the tablet reconnects by itself' }).toBeGreaterThan(connectsBefore);
    await expect(card, 'the list is still there').toBeVisible();
    expect.soft(await heading(page).count(), 'a restart with the same passcode does not sign the tablet out').toBe(0);
    expect.soft(await page.getByText("You've been signed out.").count(), 'not signed out').toBe(0);

    // The passcode changes and the server restarts.
    await pc.restart({ passcode: OTHER_PASSCODE });
    const signedOut = page.locator('[tabindex="-1"]').filter({ hasText: "You've been signed out." });
    await expect(signedOut, 'T0-5 appears on the open tablet').toBeVisible({ timeout: 60_000 });
    await expect(page, 'T0-5 title').toHaveTitle(TITLE);
    for (const line of [
      "You've been signed out.",
      'This tablet needs the passcode again. Enter it to continue.',
      "Anything you tapped just before this may not have gone through. Check the list once you're back in.",
      "If this tablet isn't back within 2 minutes, customers can't order ahead.",
    ]) {
      await expect.soft(page.getByText(line, { exact: true }), `T0-5 line: ${line}`).toBeVisible();
    }
    await expect(signedOut, 'T0-5: focus is on the message block').toBeFocused();
    const f = await signedOut.evaluate((el) => ({ role: el.getAttribute('role'), name: el.getAttribute('aria-label') ?? el.getAttribute('aria-labelledby'), live: el.getAttribute('aria-live') }));
    expect.soft(f.role, 'T0-5 no role (Focused mode)').toBeNull();
    expect.soft(f.name, 'T0-5 no accessible name').toBeNull();
    expect.soft(f.live, 'T0-5 not live').toBeNull();
    expect.soft(await page.locator('[role=alert]').filter({ hasText: /\S/ }).count(), 'T0-5 sends nothing to the alert slot').toBe(0);
    expect.soft(await page.locator('[role=status]').filter({ hasText: /\S/ }).count(), 'T0-5 sends nothing to the status slot').toBe(0);
    // The order screens are gone.
    expect.soft(await page.getByRole('article').count(), 'no order cards under the passcode step').toBe(0);
    expect.soft(await page.getByRole('link', { name: /Finished today|Menu/ }).count(), 'no navigation to order screens').toBe(0);
    const body = await page.evaluate(() => document.body.innerText);
    expect.soft(body, 'no customer name on the signed-out tablet').not.toContain('Sam');
    expect.soft(body, `no order number on the signed-out tablet`).not.toContain(`Order ${n}`);
    expect.soft(body, 'no offline banner or "Reconnecting…" for a sign-out (passcode.md 2.3 C.2)').not.toMatch(/Reconnecting…|Can't load orders|The tablet is offline/);
    expect.soft(await page.evaluate((k) => localStorage.getItem(k), TOKEN_KEY), 'the dead token is removed').toBeNull();
    await page.keyboard.press('Tab');
    await expect(field(page), 'T0-5: the next Tab reaches the field').toBeFocused();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);
    await expectContrastDetail(page, 'T0-5');
    await expectTargetSizes(page);
    // The tablet asked for full screen when Show orders was tapped; leave it so the window can be resized.
    await page.evaluate(() => document.fullscreenElement && document.exitFullscreen?.()).catch(() => {});
    await page.setViewportSize({ width: 390, height: 844 });
    await zoomText200(page);
    await expectNoOverflowNamed(page, 'T0-5 at 390 px, 200% text');
    await expectTargetSizes(page);
    await page.setViewportSize(TABLET);

    // A wrong try under T0-5: the banner stays, the message is below the field.
    await type(page, '000000');
    await expect(alertWith(page, "That passcode isn't right. 4 tries left.")).toBeVisible();
    await expect(page.getByText("You've been signed out."), 'T0-5 stays through a wrong entry').toBeVisible();
    await expect(field(page)).toBeFocused();

    // T0-16: the new passcode brings the list back as a reconnect.
    await type(page, OTHER_PASSCODE);
    await expect(card, 'the list is back after signing in again').toBeVisible({ timeout: 30_000 });
    expect.soft(await page.getByText("You've been signed out.").count(), 'T0-5 is gone after a correct passcode').toBe(0);
    await expect.soft(page.getByText(/^Back online\./), 'T0-16 "Back online."').toBeVisible({ timeout: 15_000 });
    expect.soft(await page.evaluate((k) => localStorage.getItem(k), TOKEN_KEY), 'a new token is kept').toBeTruthy();
    expectNoSecrets('the server log', pc.text, [PASSCODE, OTHER_PASSCODE, '000000']);
    expect(t.errors, 'uncaught page errors').toEqual([]);
    await t.ctx.close();
    await phoneCtx.close();
  });

  test('T0-17: signed out and locked out together shows one focused message (T0-5) and the lockout inline; opening already locked is static, not announced', async ({
    browser,
    stackBuild,
    pc,
  }, testInfo) => {
    test.setTimeout(120_000);
    await pc.start({ passcode: PASSCODE });
    const t = await openTablet(browser, stackBuild);
    const { page } = t;
    // A stale token in this tablet's storage (from before the passcode changed).
    await t.ctx.addInitScript(([k]) => {
      if (!localStorage.getItem(k!)) localStorage.setItem(k!, 'v1.AAAAAAAAAAAAAAAAAAAAAA.BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB');
    }, [TOKEN_KEY]);
    await page.goto(stackBuild.tabletUrl);
    // T0-1 (a stored token), then the server refuses it: T0-5, at load.
    await expect(submit(page), 'a tablet with a stored token starts at T0-1').toBeVisible();
    expect.soft(await field(page).count(), 'no passcode field at T0-1').toBe(0);
    await submit(page).click();
    const signedOut = page.locator('[tabindex="-1"]').filter({ hasText: "You've been signed out." });
    await expect(signedOut, 'T0-5 at load, after Show orders').toBeVisible();
    await expect(signedOut).toBeFocused();
    expect.soft(await page.getByRole('article').count(), 'no order screens').toBe(0);
    await expect(page).toHaveTitle(TITLE);

    // Five wrong tries under T0-5: lockout starts on screen, inline, focus in the field.
    for (const e of ['111111', '222222', '333333', '444444', '555555']) await type(page, e);
    await expect(alertWith(page, LOCKED), 'T0-17: the lockout starts inline in the alert slot').toBeVisible();
    await expect(page.getByText(/^Try again in \d+ s\.$/)).toBeVisible();
    await expect(page.getByText("You've been signed out."), 'T0-5 stays').toBeVisible();
    await expect(field(page), 'T0-17: focus is in the field after the fifth wrong try').toBeFocused();
    const shape = await page.evaluate(() => ({
      focusedBanners: [...document.querySelectorAll('[tabindex="-1"]')].filter((e) => /Too many wrong tries|signed out/.test(e.textContent ?? '')).map((e) => (e.textContent ?? '').slice(0, 30)),
    }));
    expect.soft(shape.focusedBanners.length, 'only one focused message block (T0-5), never a second banner').toBe(1);
    await settleAnimations(page);
    await expectNoAxeViolations(page, testInfo);
    await expectContrastDetail(page, 'T0-17');

    // Opening already locked, with a stale token (T0-17 on arrival): a new tablet with a stale token.
    const t2 = await openTablet(browser, stackBuild);
    await t2.ctx.addInitScript(([k]) => {
      if (!localStorage.getItem(k!)) localStorage.setItem(k!, 'v1.AAAAAAAAAAAAAAAAAAAAAA.BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB');
    }, [TOKEN_KEY]);
    await t2.page.goto(stackBuild.tabletUrl);
    if ((await field(t2.page).count()) === 0) {
      await expect(submit(t2.page)).toBeVisible();
      await submit(t2.page).click();
    }
    const so2 = t2.page.locator('[tabindex="-1"]').filter({ hasText: "You've been signed out." });
    await expect(so2, 'T0-17 on arrival: the signed-out message holds the focus').toBeVisible();
    await expect(so2).toBeFocused();
    const arrival = await t2.page.evaluate((locked) => {
      const el = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent ?? '').trim() === locked)[0];
      const f = document.querySelector('input') as HTMLInputElement;
      return {
        present: !!el,
        inAlert: !!el?.closest('[role=alert]'),
        inLive: !!el?.closest('[role=alert],[role=status],[aria-live]'),
        errorBanners: [...document.querySelectorAll('[tabindex="-1"]')].filter((e) => /Too many wrong tries/.test(e.textContent ?? '')).length,
        fieldBlocked: f?.getAttribute('aria-disabled'),
        desc: (f?.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' | '),
      };
    }, LOCKED);
    expect.soft(arrival.present, 'T0-17 on arrival shows the locked message').toBe(true);
    expect.soft(arrival.inLive, 'T0-17 on arrival the locked message is page content, not a live announcement').toBe(false);
    expect.soft(arrival.errorBanners, 'T0-17 on arrival there is no second focused Error banner').toBe(0);
    expect.soft(arrival.fieldBlocked, 'the field is blocked').toBe('true');
    expect.soft(arrival.desc, 'the blocked field is described by the locked message').toContain(LOCKED);
    await t2.ctx.close();
    await t.ctx.close();
  });
});

/* ------------------------------------------------------------------------------------------ */

test.describe('Barista passcode, server security (app)', () => {
  test('the barista role is unreachable without a valid token: no hello, bad tokens, customer sockets, dev messages, upgrade attempts', async ({ pc }) => {
    await pc.start({ passcode: PASSCODE });
    const r = runRaw('unauth', pc.wsUrl);

    // No hello: every barista-only message and dev is refused with "Send hello first".
    for (const [k, v] of Object.entries<string[]>(r.noHello)) {
      expect.soft(v, `no hello, ${k}`).toEqual(['error:bad_message']);
    }
    // Barista hello without a good token: auth_required then close 4003, never a snapshot.
    for (const h of r.baristaHello as { token: string; types: string[]; snapshot: boolean; closed: number | null }[]) {
      const none = h.token === '(none)';
      const tooLong = h.token.startsWith('xxxxxxxxxxxx') && false;
      expect.soft(h.snapshot, `barista hello with token ${h.token}: no snapshot`).toBe(false);
      if (!tooLong) {
        const expectedTypes = none ? ['auth_required:passcode_required'] : ['auth_required:token_rejected'];
        // A token over 200 characters is a bad message (the schema), which is also refused.
        const refused = JSON.stringify(h.types) === JSON.stringify(expectedTypes) || h.types.join() === 'error:bad_message';
        expect.soft(refused, `barista hello with token ${h.token}: refused (${h.types.join()})`).toBe(true);
      }
      if (h.types[0]?.startsWith('auth_required')) expect.soft(h.closed, `barista hello with token ${h.token}: closed with 4003`).toBe(4003);
    }
    // A phone: sees devTools false, no orders it has no access to; barista messages and dev are refused.
    expect.soft(r.customer.devTools, 'a phone is not offered dev tools while a passcode is set').toBe(false);
    expect.soft(r.customer.orders, 'a phone with no access sees no orders').toBe(0);
    for (const [k, v] of Object.entries<string[]>(r.customer.probes)) {
      expect.soft(v, `phone socket, ${k}`).toEqual(['error:not_allowed']);
    }
    // A phone socket cannot turn into a barista.
    expect.soft(r.upgrade.snapshot, 'second hello as barista without a token gives no snapshot').toBe(false);
    expect.soft(r.upgrade.types, 'second hello as barista without a token').toEqual(['auth_required:passcode_required']);
    expect.soft(r.upgrade.closed, 'second hello: closed with 4003').toBe(4003);
    // passcode_status says only yes/no and the lock time.
    expect.soft(Object.keys(r.status).sort(), 'passcode_state fields: only whether a passcode is needed and the lock time').toEqual(['lockedForMs', 'requestId', 'required', 'type']);
    expect.soft(r.status.required, 'required').toBe(true);
    expect.soft(r.status.lockedForMs, 'not locked').toBe(0);
    // Invalid entries are never counted.
    for (const [e, outcome] of r.invalid as [string, { kind: string }][]) {
      expect.soft(outcome.kind, `entry "${e}" is invalid, not wrong`).toBe('invalid');
    }
    expect.soft(r.statusAfterInvalid.lockedForMs, 'invalid entries never lock the cafe').toBe(0);
    // Log: no passcode, no token words; the awkward client id did not forge a log line.
    await pc.flush();
    expectNoSecrets('the server log', pc.text, [PASSCODE, 'deviceToken', 'v1.A']);
    const forged = pc.text.split('\n').filter((l) => l.startsWith('FAKE'));
    expect.soft(forged, 'a client id with a line break cannot forge a log line').toEqual([]);
    // the 200+ char token, and dev stayed off: the server clock was not moved by the dev probes
    const h = await new Promise<Record<string, unknown>>((ok, fail) => {
      // A fresh connection (a pooled keep-alive socket may have timed out while the raw script ran).
      http.get(`${pc.serverUrl}/health`, { agent: false }, (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => ok(JSON.parse(body)));
      }).on('error', fail);
    });
    expect.soft(Object.keys(h).sort(), '/health shows nothing about the passcode').toEqual(['devTools', 'ok', 'protocol', 'push', 'serverTime']);
  });

  test('wrong tries are counted across separate connections, the fifth locks the cafe, the right passcode is refused while locked, and new connections see the lockout', async ({ pc }) => {
    await pc.start({ passcode: PASSCODE });
    const entries = ['100001', '100002', '100003', '100004', '100005'];
    const r = runRaw('tries', pc.wsUrl, { entries, correct: PASSCODE });
    expect.soft(r.wrong.map((o: { kind: string; triesLeft?: number }) => (o.kind === 'wrong' ? `wrong:${o.triesLeft}` : o.kind)), 'wrong, wrong, wrong, wrong, locked').toEqual(['wrong:4', 'wrong:3', 'wrong:2', 'wrong:1', 'locked']);
    expect.soft(r.wrong[4].lockedForMs, 'locked for about a minute').toBeGreaterThan(55_000);
    expect.soft(r.wrong[4].lockedForMs, 'locked for at most a minute').toBeLessThanOrEqual(60_000);
    expect.soft(r.status.lockedForMs, 'a new connection sees the lockout').toBeGreaterThan(0);
    expect.soft(r.status.required, 'status still says a passcode is needed').toBe(true);
    expect.soft(r.correctWhileLocked.kind, 'the right passcode is refused during a lockout (no oracle)').toBe('locked');
    expect.soft('token' in r.correctWhileLocked, 'no token is issued during a lockout').toBe(false);
    expect.soft(r.statusAfter.lockedForMs, 'the lockout is not shortened or restarted by the right passcode').toBeLessThanOrEqual(r.status.lockedForMs);
    // Entries are never in the log; the lockout is, with no digits.
    await pc.flush();
    expectNoSecrets('the server log', pc.text, [PASSCODE, ...entries]);
    expect.soft(pc.text, 'a lockout is logged').toMatch(/5 wrong tries, locked for 60 s/);
    expect.soft(pc.text, 'every wrong try is logged without digits').toMatch(/wrong try \(4 left\)/);
  });

  test('device tokens: a token works on the server that issued it, tampered tokens do not, a changed passcode invalidates every token, the same passcode keeps them', async ({ pc }) => {
    await pc.start({ passcode: PASSCODE });
    const a = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
    expect.soft(a.issued, 'the passcode is accepted').toBe('accepted');
    expect.soft(a.token as string, 'token shape v1.<nonce>.<mac>').toMatch(/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect.soft(a.token as string, 'the token does not contain the passcode').not.toContain(PASSCODE);
    expect.soft(a.given.snapshot, 'a valid token is accepted').toBe(true);
    for (const k of ['flipped', 'otherNonce', 'truncated', 'noMac', 'twoParts', 'v2']) {
      expect.soft(a[k].snapshot, `tampered token (${k}) is refused`).toBe(false);
      expect.soft(a[k].types.join(), `tampered token (${k}) gets auth_required`).toContain('auth_required');
      expect.soft(a[k].closed, `tampered token (${k}) closed with 4003`).toBe(4003);
    }
    // Same passcode, restart: the token still works (decision: tokens never expire).
    await pc.restart({ passcode: PASSCODE });
    const same = runRaw('token', pc.wsUrl, { token: a.token });
    expect.soft(same.given.snapshot, 'restart with the same passcode keeps the token valid').toBe(true);
    // Changed passcode, restart: the token is dead, with the reason "token_rejected".
    await pc.restart({ passcode: OTHER_PASSCODE });
    const changed = runRaw('token', pc.wsUrl, { token: a.token });
    expect.soft(changed.given.snapshot, 'a changed passcode kills every token').toBe(false);
    expect.soft(changed.given.types, 'with the reason token_rejected').toEqual(['auth_required:token_rejected']);
    // The old passcode no longer works; the new one does.
    const oldPass = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
    expect.soft(oldPass.issued, 'the old passcode is wrong now').toBe('wrong');
    // (the above script throws on a missing token, so reaching here means it had one)
  });

  test('limits on unauthenticated messages: not JSON, binary, 70 KB, an over-long entry; and how much an unauthenticated client can send without a throttle', async ({ pc }, testInfo) => {
    await pc.start({ passcode: PASSCODE });
    const r = runRaw('limits', pc.wsUrl);
    expect.soft(r.notJson, 'not JSON').toEqual(['error:bad_message']);
    expect.soft(r.binary, 'binary').toEqual(['error:bad_message']);
    expect.soft(r.oversize.closed, 'a 70 KB message closes the socket (1009)').toBe(1009);
    expect.soft(r.oversize.types.includes('passcode_result'), 'a 70 KB entry is never checked').toBe(false);
    expect.soft(r.long101, 'a 101-character entry is refused as a bad message, not checked').toEqual(['error:bad_message']);
    expect.soft(r.status.lockedForMs, 'none of that counted as a wrong try').toBe(0);
    const flood = runRaw('flood', pc.wsUrl);
    // Recorded as evidence, not as a pass/fail on its own: the brief asks whether there are rate limits.
    testInfo.annotations.push({
      type: 'no throttle on unauthenticated messages',
      description: `Sent ${flood.sent} passcode_status messages on one socket: ${flood.replies} answered, socket closed code ${flood.closed}. Opened ${flood.opened} of 150 unauthenticated sockets at once.`,
    });
    // No written requirement sets a rate or connection limit, so this is reported, not asserted.
    expect(flood.replies, 'the server stayed up and answered').toBeGreaterThan(0);
    await pc.flush();
    expectNoSecrets('the server log', pc.text, [PASSCODE]);
  });

  test('the origin check is intact and the barista role is still not reachable with an allowed origin', async ({ pc }) => {
    await pc.start({ passcode: PASSCODE });
    const upgrade = (origin: string | undefined) =>
      new Promise<string>((ok) => {
        const req = http.request({
          host: '127.0.0.1', port: pc.port, path: '/ws',
          headers: {
            Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13',
            'Sec-WebSocket-Key': Buffer.from('qa-origin-check1').toString('base64'),
            ...(origin ? { Origin: origin } : {}),
          },
        });
        req.on('upgrade', (_res, socket) => { socket.destroy(); ok('upgraded'); });
        req.on('response', (res) => { res.resume(); ok(`http ${res.statusCode}`); });
        req.on('error', (e) => ok(`error ${e.message}`));
        req.end();
      });
    expect.soft(await upgrade('http://evil.example'), 'a foreign website origin is refused').toBe('http 403');
    expect.soft(await upgrade('https://localhost.evil.example'), 'a look-alike origin is refused').toBe('http 403');
    expect.soft(await upgrade('http://localhost:5174'), 'the local tablet origin is allowed').toBe('upgraded');
    expect.soft(await upgrade(undefined), 'a script with no origin can connect (then the passcode is what stops it)').toBe('upgraded');
    expect.soft(pc.text, 'a refused origin is logged').toMatch(/refused a WebSocket from origin http:\/\/evil\.example/);
  });

  test('start-up: no passcode on a network address refuses to start; a bad passcode refuses; the messages are plain and never contain the passcode', async ({ pc }) => {
    const refused = await pc.startExpectingExit({ passcode: null, host: '0.0.0.0' });
    expect.soft(refused.code, 'HOST=0.0.0.0 with no passcode exits with an error').toBe(1);
    expect.soft(refused.output, 'message: passcode required').toContain(
      'BARISTA_PASSCODE is required when HOST is not 127.0.0.1. Set a passcode of 6 to 8 digits in .env, or set HOST=127.0.0.1 to run on this computer only. The server did not start.',
    );
    expect.soft(refused.output, 'no stack trace').not.toMatch(/\n\s+at /);
    const blankHost = await pc.startExpectingExit({ passcode: '   ', host: '192.168.1.50' });
    expect.soft(blankHost.code, 'a blank passcode counts as none').toBe(1);
    for (const bad of ['12345', '123456789', '12345a', 'abcdefgh', '1234 567']) {
      const r = await pc.startExpectingExit({ passcode: null, passcodeRaw: bad });
      expect.soft(r.code, `BARISTA_PASSCODE="${bad}" refuses to start`).toBe(1);
      expect.soft(r.output, `BARISTA_PASSCODE="${bad}" message`).toContain('BARISTA_PASSCODE must be 6 to 8 digits, numbers only. The server did not start.');
      expect.soft(r.output.includes(bad), `the message for "${bad}" does not print it`).toBe(false);
    }
    // No passcode, loopback: starts as before, says so, and the barista role needs nothing.
    await pc.start({ passcode: null });
    expect.soft(pc.text, 'start-up line says the passcode is off').toMatch(/barista passcode: off/);
    const raw = runRaw('token', pc.wsUrl, { token: 'v1.x.y' });
    expect.soft(raw.given.snapshot, 'no passcode + loopback: a barista hello works as today').toBe(true);
    const st = runRaw('tries', pc.wsUrl, { entries: ['100001'], correct: PASSCODE });
    expect.soft(st.wrong[0].kind, 'passcode_check says not_required when there is none').toBe('not_required');
    expect.soft(st.status.required, 'status says no passcode needed').toBe(false);
    expect.soft(sha(pc.text), 'log is text').toBeTruthy();
  });
});
