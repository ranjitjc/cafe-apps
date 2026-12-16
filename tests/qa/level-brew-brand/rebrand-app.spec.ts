import { test, expect } from '../lib/stack';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot, expectNoAxeViolations, expectTargetSizes, expectVisibleFocus, trackExternalRequests } from '../lib/checks';
import { expectNoOverflowNamed, settleAnimations } from '../order-ahead-phone/helpers';
import {
  openPhone, openTablet, placeOrder, phoneCard, tabletCard, tabletGroup, tabletTap, phoneCancelOrder,
} from '../order-ahead/helpers';
import { auditScreen, contrastScan, shot } from './app-helpers';
import { decodePng, readIco, hex2, tokenValues } from './png';

// The LEVEL Brew rebrand (design system 0.8.0, direction A "Roast") in the RUNNING apps.
// Sources:
//  - docs/ux/order-ahead/rename-to-level-brew.md (name rules, page titles, manifest names)
//  - docs/design-system/tokens.css 0.8.0 and README.md 0.8.0 "Typography", "Color" (contrast table, colour rules),
//    patterns.md (fonts self-hosted, icons, manifest, links always underlined)
//  - docs/reviews/level-brew-brand/08-build-rebrand.md (what Build changed and what it reported)
//  - WCAG 2.2 AA: 1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 2.4.2, 2.4.7, 2.4.11, 2.5.8, 4.1.2
// Screenshots go to docs/qa/level-brew-brand/shots/rebrand/.

const tok = tokenValues();
const STATUS_FILL: Record<string, string> = {
  received: tok['--color-status-received']!,
  being_made: tok['--color-status-being-made']!,
  ready: tok['--color-status-ready']!,
  picked_up: tok['--color-status-picked-up']!,
  cancelled: tok['--color-status-cancelled']!,
};
const LABEL: Record<string, string> = { received: 'Received', being_made: 'Being made', ready: 'Ready', picked_up: 'Picked up', cancelled: 'Canceled' };

/** The badge of the order card on this page: text, colours, icon, fonts, as rendered. */
async function badgeOf(page: Page, n: number) {
  const card = phoneCard(page, n).or(tabletCard(page, n)).first();
  return card.evaluate((el) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    const cx = cv.getContext('2d', { willReadFrequently: true })!;
    const rgb = (c: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0]!, d[1]!, d[2]!, d[3]! / 255]; };
    const hex = (c: number[]) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
    const lum = (c: number[]) => { const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!); };
    const ratio = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const os = el.querySelector('[data-part="order-status"]') as HTMLElement;
    const badge = os.querySelector('[data-slot="badge"]') as HTMLElement;
    // the element that paints the fill: the first of the badge and its descendants with a background colour
    const painters = [badge, ...badge.querySelectorAll('*')] as HTMLElement[];
    const filled = painters.find((p) => rgb(getComputedStyle(p).backgroundColor)[3]! > 0) ?? badge;
    const fill = rgb(getComputedStyle(filled).backgroundColor);
    const textEl = painters.find((p) => [...p.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim())) ?? badge;
    const tcs = getComputedStyle(textEl);
    const fg = rgb(tcs.color);
    const svgs = [...badge.querySelectorAll('svg')];
    const svg = svgs[0];
    const svgPaint = svg ? (getComputedStyle(svg).stroke !== 'none' ? getComputedStyle(svg).stroke : getComputedStyle(svg).fill) : null;
    // colour around the badge: the nearest ancestor with an opaque background
    let around = [255, 255, 255, 1];
    for (let n: Element | null = filled.parentElement; n; n = n.parentElement) {
      const c = rgb(getComputedStyle(n).backgroundColor);
      if (c[3]! === 1) { around = c; break; }
    }
    return {
      status: os.getAttribute('data-status'),
      text: (badge.innerText ?? '').replace(/\s+/g, ' ').trim(),
      fill: hex(fill),
      textColor: hex(fg),
      textRatio: ratio(fg, fill),
      fillVsSurround: ratio(fill, around),
      surround: hex(around),
      icons: svgs.length,
      iconHidden: svgs.every((s) => s.getAttribute('aria-hidden') === 'true' || s.getAttribute('role') === 'presentation'),
      iconColor: svgPaint ? hex(rgb(svgPaint)) : null,
      iconRatio: svgPaint ? ratio(rgb(svgPaint), fill) : null,
      fontFamily: tcs.fontFamily,
      fontWeight: tcs.fontWeight,
      fontSize: tcs.fontSize,
      radius: getComputedStyle(filled).borderRadius,
    };
  });
}

function expectBadge(b: Awaited<ReturnType<typeof badgeOf>>, status: string, where: string) {
  expect.soft(b.status, `${where}: data-status`).toBe(status);
  expect.soft(b.text, `${where}: label`).toBe(LABEL[status]);
  expect.soft(b.fill, `${where}: fill is the ${status} status role token`).toBe(STATUS_FILL[status]);
  expect.soft(b.textColor, `${where}: label is text-on-fill`).toBe(tok['--color-text-on-fill']);
  expect.soft(b.textRatio, `${where}: label on fill (WCAG 1.4.3, 4.5)`).toBeGreaterThanOrEqual(4.5);
  expect.soft(b.icons, `${where}: an icon beside the label (colour never carries the status)`).toBeGreaterThanOrEqual(1);
  expect.soft(b.iconHidden, `${where}: the icon is hidden from assistive technology (the label names the status)`).toBe(true);
  if (b.iconRatio != null) expect.soft(b.iconRatio, `${where}: icon on fill (1.4.11, 3)`).toBeGreaterThanOrEqual(3);
  expect.soft(b.fillVsSurround, `${where}: fill against what is around it`).toBeGreaterThanOrEqual(3);
  expect.soft(b.fontFamily, `${where}: badge text is Public Sans`).toMatch(/^"?Public Sans/);
}

// ---------------------------------------------------------------------------------------------
test.describe('Rebrand: head, manifest, icons (app)', () => {
  test('phone: title, theme-color, manifest, icons (any and maskable), apple-touch-icon and favicons answer with the declared sizes', async ({ stack, pair }) => {
    const { phone } = pair;
    await phone.goto(stack.phoneUrl);
    await expect(phone.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
    await expect(phone, 'phone menu title').toHaveTitle('Menu · LEVEL Brew');
    expect.soft(await phone.locator('meta[name="theme-color"]').getAttribute('content'), 'theme-color meta').toMatch(/^#F8F0E0$/i);
    expect.soft(await phone.locator('meta[name="apple-mobile-web-app-title"]').getAttribute('content'), 'apple-mobile-web-app-title').toBe('LEVEL Brew');
    expect.soft(await phone.evaluate(() => document.documentElement.lang)).toBe('en-US');

    const href = await phone.locator('link[rel="manifest"]').getAttribute('href');
    expect(href, 'manifest link').toBeTruthy();
    const res = await phone.request.get(new URL(href!, stack.phoneUrl).href);
    expect.soft(res.status(), 'manifest status').toBe(200);
    expect.soft(res.headers()['content-type'] ?? '', 'manifest content type').toMatch(/manifest\+json|application\/json/);
    const m = (await res.json()) as Record<string, any>;
    expect.soft(m.name, 'manifest name').toBe('LEVEL Brew');
    expect.soft(m.short_name, 'manifest short_name').toBe('LEVEL Brew');
    expect.soft(String(m.short_name).length, 'short_name length (limit 12)').toBeLessThanOrEqual(12);
    expect.soft(String(m.theme_color).toUpperCase(), 'manifest theme_color').toBe('#F8F0E0');
    expect.soft(String(m.background_color).toUpperCase(), 'manifest background_color').toBe('#F8F0E0');
    expect.soft(m.display, 'manifest display').toMatch(/standalone|minimal-ui|fullscreen/);
    expect.soft(JSON.stringify(m), 'manifest says nothing of the old name').not.toMatch(/kirk/i);
    const icons = m.icons as { src: string; sizes: string; type: string; purpose?: string }[];
    expect.soft(icons.some((i) => i.purpose === 'maskable'), 'a maskable icon is declared').toBe(true);
    expect.soft(icons.some((i) => (i.purpose ?? 'any') === 'any' && i.sizes === '512x512'), 'an any icon at 512').toBe(true);
    expect.soft(icons.some((i) => (i.purpose ?? 'any') === 'any' && i.sizes === '192x192'), 'an any icon at 192').toBe(true);
    for (const i of icons) {
      const r = await phone.request.get(new URL(i.src, stack.phoneUrl).href);
      expect.soft(r.status(), `${i.src} status`).toBe(200);
      expect.soft(r.headers()['content-type'] ?? '', `${i.src} content type`).toMatch(/image\/png/);
      const png = decodePng(await r.body());
      expect.soft(`${png.w}x${png.h}`, `${i.src} real size vs declared "${i.sizes}"`).toBe(i.sizes);
      if (i.purpose === 'maskable') {
        for (const [x, y] of [[0, 0], [png.w - 1, 0], [0, png.h - 1], [png.w - 1, png.h - 1]] as const) expect.soft(hex2(png.px(x, y)), `${i.src} full-bleed corner`).toBe('#281810');
      }
    }
    // links in <head>
    const links = await phone.evaluate(() => [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]')].map((l) => ({ rel: l.getAttribute('rel'), href: l.getAttribute('href'), sizes: l.getAttribute('sizes'), type: l.getAttribute('type') })));
    expect.soft(links.length, `favicon and touch icon links: ${JSON.stringify(links)}`).toBeGreaterThanOrEqual(3);
    const apple = links.find((l) => l.rel === 'apple-touch-icon');
    expect(apple, 'apple-touch-icon link').toBeTruthy();
    const ar = await phone.request.get(new URL(apple!.href!, stack.phoneUrl).href);
    expect.soft(ar.status(), 'apple-touch-icon status').toBe(200);
    const ap = decodePng(await ar.body());
    expect.soft([ap.w, ap.h], 'apple-touch-icon is 180x180').toEqual([180, 180]);
    expect.soft(ap.hasAlphaChannel ? ap.px(0, 0)[3] : 255, 'apple-touch-icon is opaque at its corner').toBe(255);
    for (const l of links.filter((x) => x.rel !== 'apple-touch-icon')) {
      const r = await phone.request.get(new URL(l.href!, stack.phoneUrl).href);
      expect.soft(r.status(), `${l.href} status`).toBe(200);
      expect.soft(r.headers()['content-type'] ?? '', `${l.href} content type`).toMatch(/image\//);
    }
    const ico = await phone.request.get(`${stack.phoneUrl}/favicon.ico`);
    expect.soft(ico.status(), '/favicon.ico status').toBe(200);
    expect.soft(readIco(await ico.body()).map((e) => `${e.w}x${e.h}`).sort(), '/favicon.ico images').toEqual(['16x16', '32x32']);
    const svg = await phone.request.get(`${stack.phoneUrl}/favicon.svg`);
    expect.soft(svg.status(), '/favicon.svg status').toBe(200);
    expect.soft(svg.headers()['content-type'] ?? '', '/favicon.svg content type').toMatch(/image\/svg\+xml/);
    const badge = await phone.request.get(`${stack.phoneUrl}/badge-96.png`);
    expect.soft(badge.status(), 'push badge icon answers').toBe(200);
    const bp = decodePng(await badge.body());
    expect.soft([bp.w, bp.h, bp.hasAlphaChannel], 'badge-96 size and alpha').toEqual([96, 96, true]);
    const swIcon = await phone.request.get(`${stack.phoneUrl}/icon-192.png`);
    expect.soft(swIcon.status(), 'push icon answers').toBe(200);
    // the service worker names the icon and badge files that exist, and nothing of the old name
    const sw = await phone.request.get(`${stack.phoneUrl}/sw.js`);
    expect.soft(sw.status(), 'sw.js status').toBe(200);
    const swText = await sw.text();
    expect.soft(swText, 'sw.js: push icon').toContain('/icon-192.png');
    expect.soft(swText, 'sw.js: push badge').toContain('/badge-96.png');
    expect.soft(swText, 'sw.js has no old name').not.toMatch(/kirk/i);
    // the served files are the committed files
    for (const f of ['icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) {
      const r = await phone.request.get(`${stack.phoneUrl}/${f}`);
      expect.soft(Buffer.compare(Buffer.from(await r.body()), readFileSync(join(repoRoot, 'apps', 'phone', 'public', f))), `${f} served = committed`).toBe(0);
    }
  });

  test('tablet: title and favicon links answer; no manifest or Home Screen name is promised', async ({ stack, pair }) => {
    const { tablet } = pair;
    await tablet.goto(stack.tabletUrl);
    await expect(tablet.getByRole('button', { name: 'Show orders' })).toBeVisible();
    await expect(tablet, 'tablet start title').toHaveTitle(/ · LEVEL Brew counter$/);
    await openTablet(tablet, stack);
    await expect(tablet, 'tablet board title').toHaveTitle('Orders · LEVEL Brew counter');
    const links = await tablet.evaluate(() => [...document.querySelectorAll('link[rel~="icon"]')].map((l) => ({ href: l.getAttribute('href'), type: l.getAttribute('type') })));
    expect.soft(links.length, `favicon links: ${JSON.stringify(links)}`).toBeGreaterThanOrEqual(2);
    for (const l of links) {
      const r = await tablet.request.get(new URL(l.href!, stack.tabletUrl).href);
      expect.soft(r.status(), `${l.href} status`).toBe(200);
      expect.soft(r.headers()['content-type'] ?? '', `${l.href} content type`).toMatch(/image\//);
    }
    const r = await tablet.request.get(`${stack.tabletUrl}/favicon.ico`);
    expect.soft(r.status(), 'tablet /favicon.ico').toBe(200);
    expect.soft(readIco(await r.body()).map((e) => `${e.w}x${e.h}`).sort(), 'tablet ico images').toEqual(['16x16', '32x32']);
    expect.soft(await tablet.evaluate(() => document.documentElement.lang)).toBe('en-US');
  });

  test('order-number page title: "Order {n} · LEVEL Brew"; cart title; no old name anywhere on the phone pages', async ({ stack, pair }) => {
    const { phone } = pair;
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(phone).toHaveTitle(`Order ${n} · LEVEL Brew`);
    for (const url of ['/', '/basket']) {
      await phone.goto(`${stack.phoneUrl}${url}`);
      expect.soft(await phone.evaluate(() => document.body.innerText + document.title), `${url}: no "Kirk"`).not.toMatch(/kirk/i);
    }
    await expect(phone).toHaveTitle('Your cart · LEVEL Brew');
  });

  test('push notification text from the server code: title "Order {n}", locked bodies, no brand name or old name (strings.ts)', async () => {
    const src = readFileSync(join(repoRoot, 'packages', 'orders', 'src', 'strings.ts'), 'utf8');
    expect.soft(src, 'strings.ts has no old name').not.toMatch(/kirk/i);
    expect.soft(src).toContain("'push.title': 'Order {n}'");
    const pushLines = src.split('\n').filter((l) => /'push\.[a-z_.]+':/.test(l));
    expect.soft(pushLines.length, 'push.* strings exist').toBeGreaterThan(2);
    for (const l of pushLines) expect.soft(l, 'push string carries no product name (UX list: "Push titles do not carry the name")').not.toMatch(/LEVEL/);
    for (const key of ['app.name', 'app.short_name']) expect.soft(src).toMatch(new RegExp(`'${key}': 'LEVEL Brew'`));
    expect.soft(src).toMatch(/'app\.title': 'LEVEL Brew counter'|'app\.title': 'LEVEL Brew'/);
  });
});

// ---------------------------------------------------------------------------------------------
test.describe('Rebrand: fonts and no outside requests (app)', () => {
  const FONT_FILES = ['/fonts/PublicSans-latin-wght.woff2', '/fonts/Fraunces-latin-600-700.woff2'];

  for (const app of ['phone', 'tablet'] as const) {
    test(`${app}: both woff2 files load from the app origin with the right type, document.fonts has them loaded, and nothing leaves the machine`, async ({ stack, pair }) => {
      const page = app === 'phone' ? pair.phone : pair.tablet;
      const base = app === 'phone' ? stack.phoneUrl : stack.tabletUrl;
      const hosts = new Set<string>();
      const fontResponses: { url: string; status: number; type: string }[] = [];
      page.on('request', (r) => { if (/^https?:|^wss?:/.test(r.url())) hosts.add(new URL(r.url()).host); });
      page.on('response', (r) => { if (r.url().endsWith('.woff2')) fontResponses.push({ url: r.url(), status: r.status(), type: r.headers()['content-type'] ?? '' }); });
      const external = await trackExternalRequests(page, [stack.phoneUrl, stack.tabletUrl, stack.serverUrl]);
      if (app === 'phone') await openPhone(page, stack);
      else await openTablet(page, stack);
      await page.evaluate(() => document.fonts.ready);
      for (const f of FONT_FILES) {
        const r = await page.request.get(`${base}${f}`);
        expect.soft(r.status(), `${f} status`).toBe(200);
        expect.soft(r.headers()['content-type'] ?? '', `${f} content type`).toMatch(/woff2/);
        const body = await r.body();
        expect.soft(body.subarray(0, 4).toString('ascii'), `${f} is a woff2 file (magic wOF2)`).toBe('wOF2');
        expect.soft(body.length, `${f} size`).toBeLessThan(60_000);
      }
      expect.soft(fontResponses.map((r) => new URL(r.url).pathname).sort(), 'the page itself requested both font files').toEqual([...FONT_FILES].sort());
      for (const r of fontResponses) expect.soft(r.status, `${r.url} on page load`).toBe(200);
      const faces = await page.evaluate(() => [...document.fonts].map((f) => ({ family: f.family.replace(/"/g, ''), weight: f.weight, status: f.status })));
      const loaded = faces.filter((f) => f.status === 'loaded').map((f) => f.family);
      expect.soft(loaded, `document.fonts loaded: ${JSON.stringify(faces)}`).toContain('Public Sans');
      expect.soft(loaded, 'Fraunces loaded').toContain('Fraunces');
      expect.soft(external, 'no request leaves the app, server and tablet origins').toEqual([]);
      const outside = [...hosts].filter((h) => !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(h));
      expect.soft(outside, 'every request went to this machine (no Google Fonts, no CDN)').toEqual([]);
      // nothing in the CSS the page loaded names an external URL
      const cssUrls = await page.evaluate(() => {
        const out: string[] = [];
        for (const s of document.styleSheets) { try { for (const r of s.cssRules) { const m = r.cssText.match(/url\(["']?(https?:[^)"']+)/g); if (m) out.push(...m); } } catch { out.push('unreadable sheet'); } }
        return out;
      });
      expect.soft(cssUrls, 'stylesheets name no outside URL').toEqual([]);
    });
  }

  test('phone: headings are Fraunces (soft), body and badges Public Sans, order number, prices and times Public Sans with tabular figures', async ({ stack, pair }) => {
    const { phone } = pair;
    await openPhone(phone, stack);
    const fam = (loc: ReturnType<Page['locator']>) => loc.evaluate((el) => { const cs = getComputedStyle(el); return { family: cs.fontFamily, size: parseFloat(cs.fontSize), weight: cs.fontWeight, numeric: cs.fontVariantNumeric, variation: cs.fontVariationSettings, opsz: cs.fontOpticalSizing }; });
    const h1 = await fam(phone.getByRole('heading', { level: 1, name: 'Menu' }));
    expect.soft(h1.family, 'h1 Menu').toMatch(/^"?Fraunces/);
    expect.soft(h1.variation, 'h1 SOFT axis 100').toMatch(/"SOFT" 100/);
    expect.soft(h1.opsz, 'h1 optical sizing auto').toBe('auto');
    expect.soft(h1.size, 'heading size 24 px').toBe(24);
    for (const h2 of await phone.getByRole('heading', { level: 2 }).all()) {
      const f = await fam(h2);
      expect.soft(f.family, 'h2 family').toMatch(/^"?Fraunces/);
      expect.soft(f.size, 'display face is never below 20 px').toBeGreaterThanOrEqual(20);
    }
    for (const h3 of await phone.getByRole('heading', { level: 3 }).all()) {
      const f = await fam(h3);
      expect.soft(f.family, 'h3 and smaller stay Public Sans').toMatch(/^"?Public Sans/);
    }
    const body = await fam(phone.locator('body'));
    expect.soft(body.family, 'body').toMatch(/^"?Public Sans/);
    expect.soft(body.size).toBe(16);
    // buttons and prices: never the display face
    for (const b of await phone.getByRole('button').all()) expect.soft((await fam(b)).family, 'buttons are Public Sans').toMatch(/^"?Public Sans/);
    const prices = phone.getByText(/^\$\d+\.\d{2}$/);
    expect(await prices.count(), 'menu shows prices').toBeGreaterThan(0);
    for (const p of await prices.all()) {
      const f = await fam(p);
      expect.soft(f.family, 'price family').toMatch(/^"?Public Sans/);
      expect.soft(f.numeric, 'price has tabular figures').toContain('tabular-nums');
    }
    // the order page
    const n = await placeOrder(phone, {});
    const num = await fam(phone.getByRole('heading', { level: 1, name: `Order ${n}` }));
    expect.soft(num.family, 'order number is Public Sans').toMatch(/^"?Public Sans/);
    expect.soft(num.numeric, 'order number has tabular figures').toContain('tabular-nums');
    expect.soft(num.weight, 'order number bold').toBe('700');
    expect.soft(num.size, 'order number display size 32 px').toBe(32);
    for (const t of await phone.locator('[data-part="time"]').all()) {
      const f = await fam(t);
      expect.soft(f.family, 'time family').toMatch(/^"?Public Sans/);
      expect.soft(f.numeric, 'time has tabular figures').toContain('tabular-nums');
    }
    for (const p of await phone.getByText(/^\$\d+\.\d{2}$/).all()) expect.soft((await fam(p)).numeric, 'price on the order page, tabular').toContain('tabular-nums');
  });

  test('tablet: "Orders" and group headings Fraunces; the clock, order numbers and times Public Sans with tabular figures; first name is a Title word', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam' });
    await expect(tabletCard(tablet, n)).toBeVisible();
    const fam = (loc: ReturnType<Page['locator']>) => loc.evaluate((el) => { const cs = getComputedStyle(el); return { family: cs.fontFamily, size: parseFloat(cs.fontSize), weight: cs.fontWeight, numeric: cs.fontVariantNumeric, text: (el.textContent ?? '').trim().slice(0, 30) }; });
    const h1 = await fam(tablet.getByRole('heading', { level: 1, name: 'Orders' }));
    expect.soft(h1.family, 'tablet h1').toMatch(/^"?Fraunces/);
    expect.soft(h1.size, 'tablet h1 28 px').toBe(28);
    const g = await fam(tablet.getByRole('heading', { level: 2, name: /^Received/ }).first());
    expect.soft(g.family, 'group heading').toMatch(/^"?Fraunces/);
    const card = tabletCard(tablet, n);
    const numLoc = card.getByRole('link', { name: `Order ${n}`, exact: true });
    const nf = await fam(numLoc);
    expect.soft(nf.family, 'order number').toMatch(/^"?Public Sans/);
    expect.soft(nf.numeric, 'order number tabular').toContain('tabular-nums');
    expect.soft(nf.weight).toBe('700');
    // the clock: any element in the page header whose whole text is a time
    const clocks = await tablet.evaluate(() => {
      const out: { text: string; family: string; numeric: string; size: number }[] = [];
      for (const el of document.querySelectorAll('header *, [role="banner"] *')) {
        if (el.children.length === 0 && /^\d{1,2}:\d{2}[\s ][AP]M$/.test((el.textContent ?? '').trim())) {
          const cs = getComputedStyle(el);
          out.push({ text: (el.textContent ?? '').trim(), family: cs.fontFamily, numeric: cs.fontVariantNumeric, size: parseFloat(cs.fontSize) });
        }
      }
      return out;
    });
    expect(clocks.length, 'the tablet header shows the clock').toBeGreaterThan(0);
    for (const c of clocks) {
      expect.soft(c.family, `clock ${c.text}`).toMatch(/^"?Public Sans/);
      expect.soft(c.numeric, `clock ${c.text} tabular`).toContain('tabular-nums');
    }
    for (const t of await card.locator('[data-part="time"]').all()) expect.soft((await fam(t)).numeric, 'card time tabular').toContain('tabular-nums');
    const first = await fam(card.getByText('Sam', { exact: true }).first());
    expect.soft(first.family, 'first name is a Title word in Fraunces').toMatch(/^"?Fraunces/);
    expect.soft(first.size, 'first name at least 20 px').toBeGreaterThanOrEqual(20);
    for (const b of await card.getByRole('button').all()) expect.soft((await fam(b)).family, 'tablet buttons Public Sans').toMatch(/^"?Public Sans/);
  });
});

// ---------------------------------------------------------------------------------------------
test.describe('Rebrand: phone screens at 390 px with the new radius and fonts (app)', () => {
  test('menu, item, cart, pickup, pay: axe 2.2 AA, targets, focus, computed contrast, links; screenshots of menu and cart', async ({ stack, pair }, testInfo) => {
    test.setTimeout(180_000);
    const { phone } = pair;
    await openPhone(phone, stack);
    await auditScreen(phone, testInfo, 'menu');
    await shot(phone, 'phone-menu', true);

    await phone.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
    await expect(phone.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    await phone.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
    await auditScreen(phone, testInfo, 'item options (Oat milk selected: selected-bg row)');
    await shot(phone, 'phone-item-options', true);
    await phone.getByRole('button', { name: 'Add to cart' }).click();
    await expect(phone.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();

    await phone.getByRole('link', { name: 'Cart' }).click();
    await expect(phone.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
    await expect(phone).toHaveTitle('Your cart · LEVEL Brew');
    await auditScreen(phone, testInfo, 'cart');
    await shot(phone, 'phone-cart', true);

    await phone.getByRole('button', { name: 'Choose pickup time' }).click();
    await phone.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
    await auditScreen(phone, testInfo, 'pickup (ASAP selected)');
    await shot(phone, 'phone-pickup', true);
    await phone.getByRole('button', { name: 'Continue' }).click();
    await phone.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
    await auditScreen(phone, testInfo, 'check and pay');
    await shot(phone, 'phone-pay', true);
  });

  test('reflow at 320 px wide (menu, item, cart, order page): no sideways scroll, nothing cut off', async ({ stack, pair }) => {
    const { phone } = pair;
    await phone.setViewportSize({ width: 320, height: 640 });
    await openPhone(phone, stack);
    await expectNoOverflowNamed(phone, 'menu at 320');
    await phone.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
    await expect(phone.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    await expectNoOverflowNamed(phone, 'item at 320');
    await phone.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
    await phone.getByRole('button', { name: 'Add to cart' }).click();
    await phone.getByRole('link', { name: 'Cart' }).click();
    await expectNoOverflowNamed(phone, 'cart at 320');
    await phone.getByRole('button', { name: 'Choose pickup time' }).click();
    await expectNoOverflowNamed(phone, 'pickup at 320');
    await phone.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
    await phone.getByRole('button', { name: 'Continue' }).click();
    await phone.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
    await expectNoOverflowNamed(phone, 'pay at 320');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect(phone.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toBeVisible();
    await expectNoOverflowNamed(phone, 'order page at 320');
    // the display face must not push the heading out of its column
    const clipped = await phone.evaluate(() => [...document.querySelectorAll('h1, h2, h3')].filter((h) => (h as HTMLElement).scrollWidth > (h as HTMLElement).clientWidth + 1).map((h) => (h.textContent ?? '').trim()));
    expect.soft(clipped, 'no heading is wider than its box').toEqual([]);
  });

  test('order page through all five statuses: badge fill = token, label + icon, contrast; axe, targets, focus on each; screenshots of Received, Being made, Ready, Picked up', async ({ stack, pair }, testInfo) => {
    test.setTimeout(240_000);
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await auditScreen(phone, testInfo, 'order page, Received');
    expectBadge(await badgeOf(phone, n), 'received', 'phone Received');
    await shot(phone, 'phone-order-1-received', true);

    await tabletTap(tablet, 'Start making', n);
    await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
    await auditScreen(phone, testInfo, 'order page, Being made');
    expectBadge(await badgeOf(phone, n), 'being_made', 'phone Being made');
    await shot(phone, 'phone-order-2-being-made', true);

    await tabletTap(tablet, 'Mark ready', n);
    await expect(phoneCard(phone, n).getByText('Ready', { exact: true }).first()).toBeVisible();
    await stack.advanceClock(11_000);
    await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(1);
    await auditScreen(phone, testInfo, 'order page, Ready (with the Ready alert)');
    expectBadge(await badgeOf(phone, n), 'ready', 'phone Ready');
    await shot(phone, 'phone-order-3-ready', true);

    await tabletTap(tablet, 'Mark picked up', n);
    await expect(phoneCard(phone, n).getByText('Picked up', { exact: true }).first()).toBeVisible();
    await auditScreen(phone, testInfo, 'order page, Picked up');
    expectBadge(await badgeOf(phone, n), 'picked_up', 'phone Picked up');
    await shot(phone, 'phone-order-4-picked-up', true);

    // Canceled, on a second order
    await phone.goto(stack.phoneUrl);
    const m = await placeOrder(phone, { name: 'Ana' });
    await phoneCancelOrder(phone, m);
    await expect(phoneCard(phone, m).getByText('Canceled', { exact: true }).first()).toBeVisible();
    await auditScreen(phone, testInfo, 'order page, Canceled', { focus: false });
    expectBadge(await badgeOf(phone, m), 'cancelled', 'phone Canceled');
    await shot(phone, 'phone-order-5-canceled', true);
  });

  test('the hidden radio and checkbox of the option rows (Build moved them to start-4): real taps, forced checks and the keyboard all work; the input is the element at its own centre', async ({ stack, pair }) => {
    const { phone } = pair;
    await openPhone(phone, stack);
    await phone.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
    await expect(phone.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    const inputs = phone.getByRole('main').locator('input[type=radio], input[type=checkbox]');
    const count = await inputs.count();
    expect(count, 'the item has option inputs').toBeGreaterThan(2);
    // 1. what a forced check would hit: the element at the centre of every hidden input
    const hits = await phone.evaluate(() => [...document.querySelectorAll('main input[type=radio], main input[type=checkbox]')].map((i) => {
      const r = i.getBoundingClientRect();
      const row = i.closest('label') ?? (i as HTMLInputElement).labels?.[0] ?? null;
      const rr = row?.getBoundingClientRect();
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {
        label: (row?.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30),
        ok: at === i || (!!row && !!at && row.contains(at)),
        at: at ? `${at.tagName.toLowerCase()}${at.className ? '.' + String(at.className).split(' ').slice(0, 2).join('.') : ''}` : 'nothing',
        insetLeft: rr ? Math.round(r.left - rr.left) : null,
        insetTop: rr ? Math.round(r.top - rr.top) : null,
        size: `${Math.round(r.width)}x${Math.round(r.height)}`,
      };
    }));
    for (const h of hits) {
      expect.soft(h.ok, `a click at the centre of the input "${h.label}" lands on it or its row (it landed on ${h.at}; inset ${h.insetLeft},${h.insetTop}, size ${h.size})`).toBe(true);
      expect.soft(h.insetLeft ?? 99, `input "${h.label}" sits clear of the row's 12 px rounded corner`).toBeGreaterThanOrEqual(12);
    }
    // 2. real taps at the middle of the visible row (mouse, not force)
    const rows = phone.getByRole('main').locator('label').filter({ has: phone.locator('input[type=radio], input[type=checkbox]') });
    const rowCount = await rows.count();
    let tapped = 0;
    for (let i = 0; i < Math.min(rowCount, 4); i++) {
      const row = rows.nth(i);
      const input = row.locator('input').first();
      const before = await input.isChecked();
      const type = await input.getAttribute('type');
      await row.scrollIntoViewIfNeeded();
      const box = (await row.boundingBox())!;
      await phone.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      const after = await input.isChecked();
      if (type === 'checkbox') expect.soft(after, `real tap toggles the checkbox in row ${i}`).toBe(!before);
      else expect.soft(after, `real tap selects the radio in row ${i}`).toBe(true);
      tapped++;
    }
    expect(tapped).toBeGreaterThan(1);
    // 3. a tap at each corner of a row hits the row too (the rounded corner did not eat it)
    const row0 = rows.first();
    const b0 = (await row0.boundingBox())!;
    for (const [dx, dy] of [[4, 4], [b0.width - 4, 4], [4, b0.height - 4], [b0.width - 4, b0.height - 4]] as const) {
      const target = await phone.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.closest('label') !== null : false; }, [b0.x + dx, b0.y + dy] as [number, number]);
      expect.soft(target, `a point ${dx.toFixed(0)},${dy.toFixed(0)} px into the first row is inside a label`).toBe(true);
    }
    // 4. forced checks (what the QA and e2e specs do) and a visible state change
    await phone.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
    await expect(phone.getByRole('main').getByLabel('Oat milk', { exact: true })).toBeChecked();
    await phone.getByRole('main').getByLabel('Whole milk', { exact: true }).check({ force: true }).catch(() => undefined);
    // 5. the keyboard: Tab to a radio group, arrows change the choice, the focus ring shows on the row
    await phone.getByRole('main').getByLabel('Oat milk', { exact: true }).focus();
    const ring = await phone.evaluate(() => {
      const a = document.activeElement as HTMLElement;
      const row = a.closest('label') ?? a;
      const cs = getComputedStyle(row);
      const within = a.closest('[class*="focus-ring"]');
      return { rowOutline: `${cs.outlineStyle} ${cs.outlineWidth}`, rowShadow: cs.boxShadow, within: !!within };
    });
    expect.soft(ring.rowOutline !== 'none 0px' || ring.rowShadow !== 'none', `focus is visible on the row of a keyboard-focused option: ${JSON.stringify(ring)}`).toBe(true);
    await phone.keyboard.press('ArrowDown');
    const checkedAfterArrow = await phone.evaluate(() => (document.activeElement as HTMLInputElement | null)?.checked ?? null);
    expect.soft(checkedAfterArrow, 'ArrowDown moves the radio choice with the keyboard').toBe(true);
    // 6. and the whole flow still completes with real taps only: Add to cart
    await phone.getByRole('button', { name: 'Add to cart' }).click();
    await expect(phone.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  });
});

// ---------------------------------------------------------------------------------------------
test.describe('Rebrand: tablet screens at 1194 x 834 (app)', () => {
  test('start, board (Received, Being made, Ready), order detail, Finished today: axe 2.2 AA, targets, focus, computed contrast, badges; screenshots of start and board', async ({ stack, pair }, testInfo) => {
    test.setTimeout(240_000);
    const { phone, tablet } = pair;
    await tablet.goto(stack.tabletUrl);
    await expect(tablet.getByRole('button', { name: 'Show orders' })).toBeVisible();
    await auditScreen(tablet, testInfo, 'tablet start (T0)');
    await shot(tablet, 'tablet-start');
    await tablet.getByRole('button', { name: 'Show orders' }).click();
    await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
    await openPhone(phone, stack);
    const a = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await phone.goto(stack.phoneUrl);
    const b = await placeOrder(phone, { name: 'Ana' });
    await phone.goto(stack.phoneUrl);
    const c = await placeOrder(phone, { name: 'Lee' });
    await expect(tabletCard(tablet, c)).toBeVisible();
    await tabletTap(tablet, 'Start making', b);
    await tabletTap(tablet, 'Start making', c);
    await tabletTap(tablet, 'Mark ready', c);
    await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${c}`, exact: true })).toBeVisible();
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${b}`, exact: true })).toBeVisible();
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${a}`, exact: true })).toBeVisible();
    await auditScreen(tablet, testInfo, 'tablet orders board (three groups)');
    expectBadge(await badgeOf(tablet, a), 'received', 'tablet Received');
    expectBadge(await badgeOf(tablet, b), 'being_made', 'tablet Being made');
    expectBadge(await badgeOf(tablet, c), 'ready', 'tablet Ready');
    await shot(tablet, 'tablet-orders-board', true);

    // detail
    await tabletCard(tablet, a).getByRole('link', { name: `Order ${a}`, exact: true }).click();
    await expect(tablet.getByRole('heading', { level: 1, name: new RegExp(`^Order ${a},`) })).toBeVisible();
    await auditScreen(tablet, testInfo, 'tablet order detail (T2)');
    await shot(tablet, 'tablet-order-detail', true);
    await tablet.getByRole('link', { name: 'Close', exact: true }).click();

    // finished today
    await stack.advanceClock(11_000);
    await tabletTap(tablet, 'Mark picked up', c);
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    const fin = tablet.getByRole('main').getByRole('article', { name: `Order ${c}`, exact: true });
    await expect(fin).toBeVisible();
    await auditScreen(tablet, testInfo, 'tablet Finished today (T4)');
    expectBadge(await badgeOf(tablet, c), 'picked_up', 'tablet Picked up');
    await shot(tablet, 'tablet-finished-today', true);
  });

  // The 390 px width with text at 200% on the non-passcode tablet screens is the KNOWN FAILING group in
  // order-ahead-tablet/narrow-large-text.spec.ts (pre-existing); it is not repeated here so the rows stay honest.
  test('tablet at 1194 with text at 200%: no cut-off on the start screen and the board', async ({ stack, pair }) => {
    const { tablet } = pair;
    await tablet.goto(stack.tabletUrl);
    await expect(tablet.getByRole('button', { name: 'Show orders' })).toBeVisible();
    await tablet.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expectNoOverflowNamed(tablet, 'tablet start at 1194, text 200%');
    await tablet.getByRole('button', { name: 'Show orders' }).click();
    await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
    await expectNoOverflowNamed(tablet, 'tablet board at 1194, text 200%');
  });
});

// ---------------------------------------------------------------------------------------------
test.describe('Rebrand: contrast of Ready, Being made and Picked up by pixels (app)', () => {
  test('the fill really painted on screen has the contrast the README states (read from a screenshot, not the CSS)', async ({ stack, pair }) => {
    test.setTimeout(120_000);
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    // sample the colours really painted: the most common and the lightest colour in the badge element
    for (const [status, action] of [['received', null], ['being_made', 'Start making'], ['ready', 'Mark ready'], ['picked_up', 'Mark picked up']] as const) {
      if (action) await tabletTap(tablet, action, n);
      await expect(phoneCard(phone, n).getByText(LABEL[status]!, { exact: true }).first()).toBeVisible();
      await settleAnimations(phone);
      const buf = await phoneCard(phone, n).locator('[data-slot="badge"]').first().screenshot({ type: 'png' });
      const png = decodePng(buf as Buffer);
      const counts = new Map<string, number>();
      for (let y = 0; y < png.h; y++) for (let x = 0; x < png.w; x++) { const k = hex2(png.px(x, y)); counts.set(k, (counts.get(k) ?? 0) + 1); }
      const top = [...counts.entries()].sort((p, q) => q[1] - p[1]);
      const hexes = top.map((t) => t[0]);
      expect.soft(hexes, `${status}: the painted badge contains the fill ${STATUS_FILL[status]}`).toContain(STATUS_FILL[status]);
      expect.soft(hexes, `${status}: and the white label/icon (#FFFFFF)`).toContain('#FFFFFF');
    }
  });
});
