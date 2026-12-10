import { test, expect, type Page } from '@playwright/test';
import { designUrl, trackExternalRequests, expectNoAxeViolations } from '../lib/checks';

// HTML design of the barista passcode step: docs/ui/order-ahead-tablet/passcode.html.
// Checked against:
//  - docs/ux/order-ahead-tablet/passcode.md rev 2026-12-10d: section 3 (state inventory T0-2 to
//    T0-14 and T0-17, copy, announcement mode, focus), section 4.1 (copy deck, word for word),
//    section 5 (accessibility notes 1 to 11: field attributes, aria-invalid rules, blocked
//    controls, countdown not announced, no aria-pressed), flow.md section 3.1 T0 rows
//  - docs/design-system/features/order-ahead-tablet-passcode.md (0.7.0), patterns.md section 20
//    (frames at 390 px, 200% text, keyboard up), README target size 44 px
//  - WCAG 2.2 AA: 1.3.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 2.4.7, 2.5.8, 3.3.1, 3.3.2, 4.1.2, 4.1.3
// The page is a preview sheet of many frames, so the checks are scoped to each frame's `.screen`
// (preview chrome such as the contents list is not part of the design).

const FEATURE = 'order-ahead-tablet';
const URL = designUrl(FEATURE, 'passcode');

const HEADING = 'Barista passcode';
const BODY = 'Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.';
const HINT = "6 to 8 digits. Ask the cafe owner or manager if you don't have it.";
const SIGNED_OUT = [
  "You've been signed out.",
  'This tablet needs the passcode again. Enter it to continue.',
  "Anything you tapped just before this may not have gone through. Check the list once you're back in.",
  "If this tablet isn't back within 2 minutes, customers can't order ahead.",
];
const LOCKED = 'Too many wrong tries. Wait 1 minute, then try again.';
const STEP = [HEADING, BODY, 'Passcode', HINT, 'Show orders'];

/** Frame id -> the copy-deck strings (passcode.md 4.1) that frame must show, exactly. */
const FRAMES: Record<string, string[]> = {
  'T0-2': ['Orders', 'Getting ready…'],
  'T0-3': ['Orders', "Can't load orders. The tablet is offline.", "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi."],
  'T0-4': [...STEP, 'Show passcode'],
  'T0-5': [...SIGNED_OUT, ...STEP, 'Show passcode'],
  'T0-6': [...STEP, 'Show passcode', 'Hide passcode'],
  'T0-7': [...STEP, 'Enter 6 to 8 digits, numbers only.'],
  'T0-8': [...STEP, 'Show passcode'],
  'T0-9': [...STEP, "That passcode isn't right. 3 tries left.", "That passcode isn't right. 1 try left before a 1-minute wait."],
  'T0-10': [...STEP, LOCKED, 'Try again in 57 s.'],
  'T0-11': [LOCKED, 'Try again in 38 s.', ...STEP],
  'T0-12': [...STEP, 'You can try again now.'],
  'T0-13': [...STEP, "Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again."],
  'T0-14': [...STEP, "Couldn't check the passcode. Tap Show orders to try again."],
  'T0-17': [...SIGNED_OUT, ...STEP, LOCKED, 'Try again in 57 s.'],
};
const TABLET_FRAMES = Object.keys(FRAMES);

const VARIANTS = [
  'V-T0-5-390',
  'V-T0-9-390',
  'V-T0-4-390-200',
  'V-T0-5-390-200',
  'V-T0-11-390-200',
  'V-T0-13-390-200',
  'V-T0-17-390-200',
];
const KEYBOARD = ['V-KB-T0-9', 'V-KB-T0-13'];
const ALL_FRAMES = [...TABLET_FRAMES, ...VARIANTS, ...KEYBOARD];

/** Where the focus ring is drawn (`is-focus`) in each frame, per passcode.md section 3 "Focus". */
const FOCUS_CLASS_IN: Record<string, string> = {
  'T0-4': 'input',
  'T0-5': 'banner',
  'T0-6': 'input and toggle',
  'T0-7': 'input',
  'T0-9': 'input',
  'T0-10': 'input',
  'T0-11': 'banner',
  'T0-12': 'input',
  'T0-13': 'input',
  'T0-14': 'input',
  'T0-17': 'banner',
};

const screens = (page: Page, id: string) => page.locator(`#${id} .screen`);

interface ScreenFacts {
  h1: string[];
  alerts: { text: string; ownsTimer: boolean }[];
  statuses: string[];
  input: null | {
    type: string; value: string; readonly: boolean; ariaDisabled: string | null; ariaInvalid: string | null;
    inputmode: string | null; pattern: string | null; enterkeyhint: string | null; autocomplete: string | null;
    autocapitalize: string | null; spellcheck: string | null; maxlength: string | null;
    labelText: string | null; describedByTexts: string[]; describedByMissing: string[]; describedByHasTimer: boolean;
  };
  toggle: null | { text: string; ariaDisabled: string | null; ariaPressed: string | null };
  submit: null | { ariaDisabled: string | null; ariaBusy: string | null; text: string; describedByTexts: string[] };
  banners: { cls: string; tabindex: string | null; role: string | null; ariaLabel: string | null; ariaLive: string | null; text: string; hasFocusClass: boolean }[];
  timers: { text: string; insideAlert: boolean; insideBanner: boolean }[];
  ariaPressedCount: number;
  copyNeeded: boolean;
}

async function facts(page: Page, id: string, index = 0): Promise<ScreenFacts> {
  return screens(page, id)
    .nth(index)
    .evaluate((root: Element) => {
      const txt = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
      const byIds = (ids: string | null) =>
        (ids ?? '').split(/\s+/).filter(Boolean).map((i) => ({ i, el: document.getElementById(i) }));
      const input = root.querySelector('input.pc__input') as HTMLInputElement | null;
      const labelEl = input ? root.querySelector(`label[for="${input.id}"]`) : null;
      const buttons = [...root.querySelectorAll('button')];
      const toggle = buttons.find((b) => /passcode$/i.test(txt(b)) && /^(Show|Hide) passcode$/.test(txt(b))) ?? null;
      const submit = buttons.find((b) => b.getAttribute('type') === 'submit') ?? null;
      const refs = byIds(input?.getAttribute('aria-describedby') ?? null);
      return {
        h1: [...root.querySelectorAll('h1')].map(txt),
        alerts: [...root.querySelectorAll('[role=alert]')].map((a) => ({ text: txt(a), ownsTimer: !!a.querySelector('[role=timer]') })),
        statuses: [...root.querySelectorAll('[role=status]')].map(txt),
        input: input && {
          type: input.type, value: input.getAttribute('value') ?? '', readonly: input.hasAttribute('readonly'),
          ariaDisabled: input.getAttribute('aria-disabled'), ariaInvalid: input.getAttribute('aria-invalid'),
          inputmode: input.getAttribute('inputmode'), pattern: input.getAttribute('pattern'),
          enterkeyhint: input.getAttribute('enterkeyhint'), autocomplete: input.getAttribute('autocomplete'),
          autocapitalize: input.getAttribute('autocapitalize'), spellcheck: input.getAttribute('spellcheck'),
          maxlength: input.getAttribute('maxlength'), labelText: labelEl ? txt(labelEl) : null,
          describedByTexts: refs.map((r) => txt(r.el)),
          describedByMissing: refs.filter((r) => !r.el).map((r) => r.i),
          describedByHasTimer: refs.some((r) => r.el?.querySelector('[role=timer]') || r.el?.closest('[role=timer]')),
        },
        toggle: toggle && { text: txt(toggle), ariaDisabled: toggle.getAttribute('aria-disabled'), ariaPressed: toggle.getAttribute('aria-pressed') },
        submit: submit && {
          ariaDisabled: submit.getAttribute('aria-disabled'), ariaBusy: submit.getAttribute('aria-busy'), text: txt(submit),
          describedByTexts: byIds(submit.getAttribute('aria-describedby')).map((r) => txt(r.el)),
        },
        banners: [...root.querySelectorAll('.banner')].map((b) => ({
          cls: b.className, tabindex: b.getAttribute('tabindex'), role: b.getAttribute('role'), ariaLabel: b.getAttribute('aria-label'),
          ariaLive: b.getAttribute('aria-live'), text: txt(b), hasFocusClass: b.classList.contains('is-focus'),
        })),
        timers: [...root.querySelectorAll('[role=timer]')].map((t) => ({
          text: txt(t), insideAlert: !!t.closest('[role=alert]'), insideBanner: !!t.closest('.banner'),
        })),
        ariaPressedCount: root.querySelectorAll('[aria-pressed]').length,
        copyNeeded: /\[COPY NEEDED/.test(root.textContent ?? ''),
      };
    });
}

test.describe('Passcode step (design)', () => {
  test('every frame T0-2 to T0-14 and T0-17, the 390 px / 200% variants and the keyboard frames are present', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto(URL);
    for (const id of ALL_FRAMES) {
      await expect.soft(page.locator(`figure#${id}`), `frame ${id}`).toHaveCount(1);
      await expect.soft(screens(page, id).first(), `frame ${id} has a screen`).toBeVisible();
    }
    for (const id of TABLET_FRAMES) {
      await expect.soft(page.locator(`figure#${id} .frame-id`).first(), `frame ${id} is labelled`).toHaveText(id);
    }
    // T0-15 and T0-16 are T1's states: the sheet says so and links them.
    await expect.soft(page.locator('#reused a[href="order-list.html#T1-1"], a[href="order-list.html#T1-1"]').first()).toHaveCount(1);
    expect(external, 'the design loads nothing from the network').toEqual([]);
  });

  test('page basics: lang, title, header (feature, source, design system version, assumptions) and no copy placeholders', async ({ page }) => {
    await page.goto(URL);
    expect.soft(await page.evaluate(() => document.documentElement.lang), '<html lang>').toBe('en-US');
    await expect.soft(page, 'page title').toHaveTitle(/Passcode/);
    const head = await page.locator('.doc-head').innerText();
    expect.soft(head, 'feature').toMatch(/Feature/);
    expect.soft(head, 'built from the UX doc').toMatch(/passcode\.md/);
    expect.soft(head, 'design system version').toMatch(/0\.7\.0/);
    expect.soft(head, 'assumptions').toMatch(/Assumptions/);
    expect.soft(await page.evaluate(() => /\[COPY NEEDED/.test(document.body.textContent ?? '')), 'no [COPY NEEDED] placeholder').toBe(false);
    const stylesheets = await page.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')));
    expect.soft(stylesheets.every((h) => h && !/^(https?:)?\/\//.test(h)), `stylesheets are local: ${stylesheets.join(', ')}`).toBe(true);
    expect.soft(await page.locator('script[src]').count(), 'no external scripts').toBe(0);
  });

  test('index.html links the passcode screen', async ({ page }) => {
    await page.goto(designUrl(FEATURE, 'index'));
    await expect(page.locator('a[href^="passcode.html"]').first()).toBeAttached();
  });

  test('copy deck text is shown word for word in each frame (passcode.md 4.1)', async ({ page }) => {
    await page.goto(URL);
    for (const [id, strings] of Object.entries(FRAMES)) {
      for (const s of strings) {
        // All pictures of a frame (T0-6 and T0-9 have two). The T0-8 button also holds hidden busy text, so match its label by prefix.
        const target =
          s === 'Show orders'
            ? screens(page, id).locator('button', { hasText: /^Show orders/ })
            : screens(page, id).getByText(s, { exact: true });
        await expect.soft(target.first(), `${id}: "${s}"`).toBeAttached({ timeout: 1500 });
      }
    }
    // Variants repeat the same words.
    for (const id of VARIANTS) {
      for (const s of [HEADING, BODY, HINT, 'Passcode', 'Show orders', 'Show passcode']) {
        await expect.soft(screens(page, id).first().getByText(s, { exact: true }).first(), `${id}: "${s}"`).toBeAttached();
      }
    }
    // No word from the "words not to use" list (passcode.md 4.1) in any frame's own text.
    for (const id of ALL_FRAMES) {
      const t = await screens(page, id).first().innerText();
      expect.soft(t, `${id}: no PIN / password / token / log in`).not.toMatch(/\b(PIN|password|token|log ?in|log ?out|login|authenticate|incorrect|invalid|unlock)\b/i);
      expect.soft(t, `${id}: no "carry on" (US English)`).not.toMatch(/carry on/i);
    }
    // T0-8: the busy text is screen-reader text on the button.
    await expect.soft(page.locator('#T0-8 .sr-only'), 'T0-8 hidden busy text').toHaveText('Checking…');
  });

  test('field, labels, hints and attributes follow accessibility notes 1 to 6 on every frame with a field', async ({ page }) => {
    await page.goto(URL);
    for (const id of ALL_FRAMES.filter((i) => !['T0-2', 'T0-3'].includes(i))) {
      const count = await screens(page, id).count();
      for (let n = 0; n < count; n++) {
        const f = await facts(page, id, n);
        const where = `${id}[${n}]`;
        expect.soft(f.h1, `${where}: one h1 "Barista passcode"`).toEqual([HEADING]);
        const i = f.input!;
        expect.soft(i, `${where}: has the passcode field`).not.toBeNull();
        if (!i) continue;
        expect.soft(['password', 'text'], `${where}: type`).toContain(i.type);
        expect.soft(i.inputmode, `${where}: inputmode`).toBe('numeric');
        expect.soft(i.pattern, `${where}: pattern`).toBe('[0-9]*');
        expect.soft(i.enterkeyhint, `${where}: enterkeyhint`).toBe('go');
        expect.soft(i.autocomplete, `${where}: autocomplete current-password`).toBe('current-password');
        expect.soft(i.autocapitalize, `${where}: autocapitalize`).toBe('off');
        expect.soft(i.spellcheck, `${where}: spellcheck`).toBe('false');
        expect.soft(i.maxlength, `${where}: no maxlength (a long paste must not be cut)`).toBeNull();
        expect.soft(i.labelText, `${where}: visible label tied to the field`).toBe('Passcode');
        expect.soft(i.describedByMissing, `${where}: aria-describedby ids exist`).toEqual([]);
        expect.soft(i.describedByTexts.join(' | '), `${where}: hint is in the description`).toContain(HINT);
        expect.soft(i.describedByHasTimer, `${where}: the countdown is not in the field's description`).toBe(false);
        expect.soft(f.ariaPressedCount, `${where}: no aria-pressed on the toggle`).toBe(0);
        expect.soft(f.toggle?.ariaDisabled ?? null, `${where}: Show/Hide passcode is never blocked`).toBeNull();
        expect.soft(f.timers.filter((t) => t.insideAlert), `${where}: countdown is not inside a role=alert slot`).toEqual([]);
      }
    }
  });

  test('state facts: invalid, busy, wrong, lockouts, success of lockout, offline, failure (passcode.md section 3 and 5)', async ({ page }) => {
    await page.goto(URL);
    const slot = (f: ScreenFacts) => f.alerts.map((a) => a.text).join('');

    // T0-4: empty alert and status slots, field empty.
    let f = await facts(page, 'T0-4');
    expect.soft(slot(f), 'T0-4 alert slot empty').toBe('');
    expect.soft(f.statuses.join(''), 'T0-4 status slot empty').toBe('');
    expect.soft(f.input!.value, 'T0-4 field empty').toBe('');
    expect.soft(f.banners, 'T0-4 no banner').toEqual([]);

    // T0-5: focused plain container, no role, no name, four lines.
    f = await facts(page, 'T0-5');
    expect.soft(f.banners.length, 'T0-5 one banner').toBe(1);
    expect.soft(f.banners[0]?.tabindex, 'T0-5 banner tabindex -1').toBe('-1');
    expect.soft(f.banners[0]?.role, 'T0-5 banner has no role').toBeNull();
    expect.soft(f.banners[0]?.ariaLabel, 'T0-5 banner has no accessible name').toBeNull();
    expect.soft(f.banners[0]?.ariaLive, 'T0-5 banner is not a live region').toBeNull();
    expect.soft(f.banners[0]?.text, 'T0-5 four lines in order').toBe(SIGNED_OUT.join(' '));
    expect.soft(slot(f), 'T0-5 alert slot empty').toBe('');

    // T0-7: invalid entry kept, aria-invalid, message in the alert slot.
    f = await facts(page, 'T0-7');
    expect.soft(slot(f), 'T0-7 message in alert slot').toBe('Enter 6 to 8 digits, numbers only.');
    expect.soft(f.input!.ariaInvalid, 'T0-7 aria-invalid').toBe('true');
    expect.soft(f.input!.value.length, 'T0-7 the entry is kept (5 digits)').toBe(5);
    expect.soft(f.input!.describedByTexts.join(' '), 'T0-7 message is in the description').toContain('Enter 6 to 8 digits');

    // T0-8: busy submit, readonly field, toggle usable.
    f = await facts(page, 'T0-8');
    expect.soft(f.submit!.ariaDisabled, 'T0-8 submit aria-disabled').toBe('true');
    expect.soft(f.submit!.ariaBusy, 'T0-8 submit aria-busy').toBe('true');
    expect.soft(f.submit!.text, 'T0-8 submit name carries the busy text').toContain('Checking…');
    expect.soft(f.input!.readonly, 'T0-8 field readonly').toBe(true);
    expect.soft(f.input!.value, 'T0-8 digits stay').not.toBe('');
    expect.soft(f.toggle!.ariaDisabled, 'T0-8 toggle usable').toBeNull();
    expect.soft(slot(f), 'T0-8 nothing announced').toBe('');

    // T0-9: field cleared, aria-invalid, message under the field (two pictures).
    for (const [n, text] of [[0, "That passcode isn't right. 3 tries left."], [1, "That passcode isn't right. 1 try left before a 1-minute wait."]] as const) {
      f = await facts(page, 'T0-9', n);
      expect.soft(slot(f), `T0-9[${n}] message`).toBe(text);
      expect.soft(f.input!.value, `T0-9[${n}] field cleared`).toBe('');
      expect.soft(f.input!.ariaInvalid, `T0-9[${n}] aria-invalid`).toBe('true');
      expect.soft(f.input!.type, `T0-9[${n}] still masked`).toBe('password');
    }

    // T0-10: blocked, not invalid, locked text in the alert (urgent, once), timer sibling.
    f = await facts(page, 'T0-10');
    expect.soft(slot(f), 'T0-10 locked message in alert').toBe(LOCKED);
    expect.soft(f.input!.ariaDisabled, 'T0-10 field aria-disabled').toBe('true');
    expect.soft(f.input!.readonly, 'T0-10 field readonly').toBe(true);
    expect.soft(f.input!.ariaInvalid, 'T0-10 not invalid').toBeNull();
    expect.soft(f.input!.describedByTexts.join(' | '), 'T0-10 field described by the locked text').toContain(LOCKED);
    expect.soft(f.submit!.ariaDisabled, 'T0-10 submit blocked').toBe('true');
    expect.soft(f.submit!.describedByTexts.join(' '), 'T0-10 submit described by the locked text').toBe(LOCKED);
    expect.soft(f.timers.map((t) => t.text), 'T0-10 countdown').toEqual(['Try again in 57 s.']);
    expect.soft(f.alerts.some((a) => a.ownsTimer), 'T0-10 countdown not in the alert').toBe(false);

    // T0-11: Error banner, focused container, no role, static locked text referenced by the controls.
    f = await facts(page, 'T0-11');
    expect.soft(f.banners.length, 'T0-11 one banner').toBe(1);
    expect.soft(f.banners[0]?.cls, 'T0-11 Error banner').toContain('banner--error');
    expect.soft(f.banners[0]?.tabindex, 'T0-11 banner tabindex -1').toBe('-1');
    expect.soft(f.banners[0]?.role, 'T0-11 banner has no role').toBeNull();
    expect.soft(f.banners[0]?.ariaLive, 'T0-11 banner is not live').toBeNull();
    expect.soft(slot(f), 'T0-11 alert slot stays empty').toBe('');
    expect.soft(f.timers[0]?.insideBanner, 'T0-11 countdown line is in the banner').toBe(true);
    expect.soft(f.input!.describedByTexts.join(' | '), 'T0-11 field described by the locked text').toContain(LOCKED);
    expect.soft(f.input!.describedByHasTimer, 'T0-11 countdown not in the field description').toBe(false);
    expect.soft(f.submit!.describedByTexts.join(' '), 'T0-11 submit described by the locked text').toBe(LOCKED);
    expect.soft(f.submit!.ariaDisabled, 'T0-11 submit blocked').toBe('true');

    // T0-12: usable again, one polite line.
    f = await facts(page, 'T0-12');
    expect.soft(f.statuses.join(''), 'T0-12 status slot').toBe('You can try again now.');
    expect.soft(f.input!.readonly, 'T0-12 field editable').toBe(false);
    expect.soft(f.input!.ariaDisabled, 'T0-12 field not blocked').toBeNull();
    expect.soft(f.submit!.ariaDisabled, 'T0-12 submit not blocked').toBeNull();
    expect.soft(slot(f), 'T0-12 alert slot empty').toBe('');

    // T0-13 and T0-14: the entry is not at fault, so no aria-invalid and the entry stays.
    for (const [id, text] of [
      ['T0-13', "Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again."],
      ['T0-14', "Couldn't check the passcode. Tap Show orders to try again."],
    ] as const) {
      f = await facts(page, id);
      expect.soft(slot(f), `${id} message`).toBe(text);
      expect.soft(f.input!.ariaInvalid, `${id} no aria-invalid`).toBeNull();
      expect.soft(f.input!.value, `${id} entry kept`).not.toBe('');
      expect.soft(f.submit!.ariaDisabled, `${id} submit usable`).toBeNull();
    }

    // T0-17: one focused banner (T0-5), the lockout is static page content outside the alert.
    f = await facts(page, 'T0-17');
    expect.soft(f.banners.map((b) => b.cls.includes('banner--error')), 'T0-17 no second (Error) banner').not.toContain(true);
    expect.soft(f.banners.length, 'T0-17 only the signed-out banner').toBe(1);
    expect.soft(f.banners[0]?.tabindex, 'T0-17 T0-5 banner holds the focus').toBe('-1');
    expect.soft(slot(f), 'T0-17 alert slot empty (opened already locked)').toBe('');
    expect.soft(f.input!.describedByTexts.join(' | '), 'T0-17 field described by the locked text').toContain(LOCKED);
    expect.soft(f.submit!.describedByTexts.join(' '), 'T0-17 submit described by the locked text').toBe(LOCKED);
    expect.soft(f.input!.ariaDisabled, 'T0-17 field blocked').toBe('true');
    expect.soft(f.toggle!.ariaDisabled, 'T0-17 toggle usable').toBeNull();

    // T0-6: the toggle switches the same field between password and text, with no aria-pressed.
    const a = await facts(page, 'T0-6', 0);
    const b = await facts(page, 'T0-6', 1);
    expect.soft([a.input!.type, a.toggle!.text], 'T0-6a masked, toggle says Show').toEqual(['password', 'Show passcode']);
    expect.soft([b.input!.type, b.toggle!.text], 'T0-6b shown, toggle says Hide').toEqual(['text', 'Hide passcode']);

    // T0-2 and T0-3: Orders heading, no field, no button; T0-3 offline banner is a polite status.
    f = await facts(page, 'T0-2');
    expect.soft(f.h1, 'T0-2 heading').toEqual(['Orders']);
    expect.soft(f.input, 'T0-2 no field').toBeNull();
    expect.soft(f.submit, 'T0-2 no button').toBeNull();
    f = await facts(page, 'T0-3');
    expect.soft(f.statuses.join(' '), 'T0-3 is a polite status').toContain("Can't load orders. The tablet is offline.");
    expect.soft(f.input, 'T0-3 no field').toBeNull();
  });

  test('axe (WCAG 2.2 AA) on every frame', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 1194, height: 834 });
    await page.goto(URL);
    for (const id of ALL_FRAMES) {
      await expectNoAxeViolations(page, testInfo, { include: `#${id} .screen` });
    }
  });

  test('targets are at least 24 px (WCAG 2.5.8) and 44 px (design system) in every frame', async ({ page }) => {
    await page.setViewportSize({ width: 1194, height: 834 });
    await page.goto(URL);
    const small = await page.evaluate(() => {
      const out: { id: string; el: string; w: number; h: number }[] = [];
      for (const fig of document.querySelectorAll('figure.frame')) {
        for (const el of fig.querySelectorAll('.screen button, .screen input:not([type=hidden]), .screen a[href], .screen select, .screen textarea, .screen [role=button]')) {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          if (!r.width || !r.height || s.visibility === 'hidden') continue;
          if (r.width < 44 || r.height < 44)
            out.push({ id: fig.id, el: `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${(el.textContent ?? '').trim().slice(0, 30)}"`, w: Math.round(r.width), h: Math.round(r.height) });
        }
      }
      return out;
    });
    expect.soft(small.filter((s) => s.w < 24 || s.h < 24), 'targets under 24x24 (WCAG 2.5.8)').toEqual([]);
    expect.soft(small, 'targets under 44x44 (design system)').toEqual([]);
  });

  test('focus is visible: every control shows a ring on keyboard focus, and the drawn focus frames match UX', async ({ page }) => {
    await page.setViewportSize({ width: 1194, height: 834 });
    await page.goto(URL);
    // Keyboard modality, then focus each control in each frame and read its computed outline.
    await page.keyboard.press('Shift');
    const problems: string[] = [];
    for (const id of ALL_FRAMES) {
      const controls = screens(page, id).locator('button, input.pc__input');
      const n = await controls.count();
      for (let k = 0; k < n; k++) {
        const c = controls.nth(k);
        await c.focus();
        const ring = await c.evaluate((el) => {
          const s = getComputedStyle(el);
          return { ok: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0, label: `${el.tagName.toLowerCase()} "${(el.textContent || (el as HTMLInputElement).id).trim().slice(0, 24)}"` };
        });
        if (!ring.ok) problems.push(`${id}: ${ring.label} has no visible focus ring`);
      }
    }
    expect.soft(problems, 'focus not visible (WCAG 2.4.7)').toEqual([]);

    // The ring drawn by `is-focus` in each frame is where UX says focus goes.
    for (const [id, where] of Object.entries(FOCUS_CLASS_IN)) {
      const drawn = await screens(page, id).first().evaluate((root) => {
        const out: string[] = [];
        for (const el of root.querySelectorAll('.is-focus')) {
          const s = getComputedStyle(el);
          const ring = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
          const kind = el.classList.contains('banner') ? 'banner' : el.matches('input') ? 'input' : el.matches('button') ? 'toggle' : 'other';
          out.push(`${kind}${ring ? '' : ' (no ring)'}`);
        }
        return out;
      });
      const expected = where === 'input and toggle' ? ['input'] : [where];
      expect.soft(drawn, `${id}: focus is drawn on ${where}`).toEqual(expected);
    }
    const t6b = await screens(page, 'T0-6').nth(1).evaluate((root) => !!root.querySelector('button.is-focus'));
    expect.soft(t6b, 'T0-6b: focus stays on the toggle').toBe(true);
    for (const id of ['T0-2', 'T0-3']) {
      expect.soft(await screens(page, id).first().locator('.is-focus').count(), `${id}: no focus set`).toBe(0);
    }
  });

  test('no horizontal scroll inside the 390 px frames (also at 200% text) and nothing cut off in any frame', async ({ page }) => {
    await page.setViewportSize({ width: 1194, height: 834 });
    await page.goto(URL);
    const problems = await page.evaluate((ids) => {
      const out: string[] = [];
      for (const id of ids) {
        for (const screen of document.querySelectorAll(`#${id} .screen`)) {
          const sr = screen.getBoundingClientRect();
          const scroller = screen.querySelector('.screen__scroll') as HTMLElement | null;
          if (screen.scrollWidth > screen.clientWidth + 1) out.push(`${id}: the screen scrolls sideways (${screen.scrollWidth} > ${screen.clientWidth})`);
          if (scroller && scroller.scrollWidth > scroller.clientWidth + 1) out.push(`${id}: the scroll area scrolls sideways`);
          for (const el of screen.querySelectorAll('*')) {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            if (el.closest('.kb')) continue;
            if (el.classList.contains('sr-only') || r.width <= 2) continue;
            if (r.right > sr.right + 1 || r.left < sr.left - 1)
              out.push(`${id}: <${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}> "${(el.textContent ?? '').trim().slice(0, 30)}" sticks out (${Math.round(r.left - sr.left)}..${Math.round(r.right - sr.left)} of ${Math.round(sr.width)})`);
            // text must not be clipped by its own box
            const s = getComputedStyle(el);
            if ((s.overflow === 'hidden' || s.overflowX === 'hidden') && el.scrollWidth > el.clientWidth + 1 && !el.closest('.kb-view'))
              out.push(`${id}: <${el.tagName.toLowerCase()}> clips its content`);
          }
        }
      }
      return out;
    }, ALL_FRAMES);
    expect.soft(problems, 'content wider than its frame (WCAG 1.4.10)').toEqual([]);
    // The phone frames really are 390 wide, and the 200% frames really scale text.
    for (const id of VARIANTS) {
      const w = await screens(page, id).first().evaluate((el) => Math.round(el.getBoundingClientRect().width));
      expect.soft(w, `${id} is 390 px wide`).toBe(390);
    }
    const sizes = await page.evaluate(() => {
      const px = (sel: string) => parseFloat(getComputedStyle(document.querySelector(sel)!).fontSize);
      return { normal: px('#V-T0-5-390 .pc__hint'), double: px('#V-T0-5-390-200 .pc__hint') };
    });
    expect.soft(sizes.double / sizes.normal, '200% frames double the text size').toBeCloseTo(2, 1);
  });

  test('the tries-left and keyboard frames keep field, message and button visible together', async ({ page }) => {
    await page.setViewportSize({ width: 1194, height: 834 });
    await page.goto(URL);
    for (const id of KEYBOARD) {
      const geo = await screens(page, id).first().evaluate((root) => {
        const kb = root.querySelector('.kb')!.getBoundingClientRect();
        const rect = (sel: string) => root.querySelector(sel)!.getBoundingClientRect();
        const kv = root.querySelector('.kb-view')!.getBoundingClientRect();
        const parts = { field: rect('input.pc__input'), message: rect('.pc__slot'), button: rect('button[type=submit]') };
        return Object.fromEntries(Object.entries(parts).map(([k, r]) => [k, r.top >= kv.top - 1 && r.bottom <= kb.top + 1]));
      });
      expect.soft(geo, `${id}: field, message and Show orders are above the keyboard`).toEqual({ field: true, message: true, button: true });
    }
  });
});
