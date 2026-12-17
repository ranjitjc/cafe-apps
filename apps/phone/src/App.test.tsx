/**
 * App-level rules: the ?dev panel (build notes §9.7), page titles (phone flow §5.5), the Home
 * Screen files (design system 0.4.0 patterns.md §19, copy deck §5.2), runtime config and the
 * pure announcement rules (§5.4).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { defaultConfig, formatMoney, formatTime, phoneCopy } from '@levelbrew/orders';
import { T0, min, sec } from '@levelbrew/orders/test-fixtures';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { hexOf, iconDrift, svgColourProblems } from '../scripts/icons.ts';
import {
  cancelledAnnouncement,
  outcomeTakesFocus,
  snapshotEffects,
  updateEffects,
} from './app/orderEffects.ts';
import { actionStillOffered, actionSuccess, type CustomerAction } from './app/orderSessions.ts';
import { resolveSyncUrl, resolveTimeZone } from './config.ts';
import { documentTitle } from './ui/screen.tsx';
import {
  barista,
  customer,
  order42,
  setup,
  sweep,
  tickAt,
  unavailable,
  user,
  view,
} from './test/harness.tsx';

/** The app's formatters (en-US, 12-hour, USD) in the test zone. */
const f = {
  time: (iso: string) => formatTime(iso, { timeZone: 'UTC' }),
  money: (cents: number) => formatMoney(cents),
};

describe('phone app', () => {
  it('loads the menu from the server snapshot (P1-1 then P1-2), with the assertive region and no axe violations', async () => {
    const h = setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Menu' })).toBeInTheDocument();
    await h.connect();
    expect(h.last('hello')).toMatchObject({
      type: 'hello',
      protocol: 1,
      role: 'customer',
      clientId: 'test-client',
    });
    expect(screen.getByRole('heading', { level: 2, name: 'Coffee' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Latte/ })).toHaveAttribute('href', '/item/latte');
    expect(screen.getByTestId('live-assertive')).toBeInTheDocument();
    expect(document.title).toBe('Menu · LEVEL Brew');
    await expectNoAxeViolations(document.body);
  });
});

describe('dev panel', () => {
  it('is not reachable without ?dev', async () => {
    const h = setup();
    await h.connect({ devTools: true });
    expect(screen.queryByRole('complementary', { name: 'Developer tools' })).toBeNull();
    expect(screen.queryByText(/Fail the next payment/)).toBeNull();
  });

  it('with ?dev but the server reporting devTools: false, in a production build: not rendered at all', async () => {
    vi.stubEnv('DEV', false);
    try {
      const h = setup({ dev: true });
      await h.connect({ devTools: false });
      expect(screen.queryByRole('complementary', { name: 'Developer tools' })).toBeNull();
      expect(screen.queryByText(/Developer tools/)).toBeNull();
      expect(screen.queryByText(/Fail the next payment/)).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('with ?dev and the server reporting devTools: true, in a production build: shown', async () => {
    vi.stubEnv('DEV', false);
    try {
      const h = setup({ dev: true });
      await h.connect({ devTools: true });
      expect(screen.getByRole('complementary', { name: 'Developer tools' })).toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('with ?dev but DEV_TOOLS off, in a Vite dev build: shows the note, and the server refuses its actions', async () => {
    const h = setup({ dev: true });
    await h.connect({ devTools: false });
    expect(screen.getByText(/Server dev tools are OFF/)).toBeInTheDocument();
    await user().click(screen.getByRole('button', { name: 'Fail the next payment' }));
    const req = h.last('dev');
    await h.send({
      type: 'error',
      code: 'not_allowed',
      message: 'Dev tools are off',
      requestId: req.requestId,
    });
    expect(await screen.findByText(/refused \(not_allowed\)/)).toBeInTheDocument();
  });

  it('with DEV_TOOLS=1: fail the next payment, drop or restore connections, refuse reconnects, move the clock', async () => {
    const h = setup({ dev: true });
    await h.connect({ devTools: true });
    expect(screen.getByText(/Server dev tools are on/)).toBeInTheDocument();
    const u = user();
    const press = async (name: string) => {
      await u.click(screen.getByRole('button', { name }));
      const req = h.last('dev');
      await h.send({ type: 'result', requestId: req.requestId, ok: true });
      return req.action;
    };
    expect(await press('Fail the next payment')).toEqual({ type: 'fail_next_payment' });
    expect(await press('+5 min')).toEqual({ type: 'advance_clock', ms: min(5) });
    expect(await press('Drop tablets for 2.5 min (ordering pauses)')).toEqual({
      type: 'drop_connections',
      target: 'baristas',
      refuseReconnectMs: 150_000,
    });
    expect(await press('Restore connections')).toEqual({ type: 'restore_connections' });
    expect(await press('Reset clock')).toEqual({ type: 'reset_clock' });
    await u.click(screen.getByRole('button', { name: 'Drop me and refuse reconnects for 30 s' }));
    expect(h.last('dev').action).toEqual({
      type: 'drop_connections',
      target: 'self',
      refuseReconnectMs: 30_000,
    });
    // The local switch: offline on this phone only.
    await u.click(screen.getByRole('button', { name: 'Go offline (this phone only)' }));
    expect(h.client.getState().status).toBe('offline');
    await u.click(screen.getByRole('button', { name: 'Go back online (this phone)' }));
    expect(h.sockets.length).toBeGreaterThan(1);
  });
});

describe('page titles (§5.5)', () => {
  it('title.format with the app title; app.title alone is the fallback', () => {
    expect(documentTitle('Your basket')).toBe('Your basket · LEVEL Brew');
    expect(documentTitle(null)).toBe('LEVEL Brew');
  });

  it('index.html keeps the static fallback title and the Home Screen tags', () => {
    const html = readFileSync(resolve(import.meta.dirname, '../index.html'), 'utf8');
    expect(html).toContain(`<title>${phoneCopy['app.title']}</title>`);
    expect(html).toContain(
      `<meta name="apple-mobile-web-app-title" content="${phoneCopy['app.short_name']}" />`,
    );
    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest" />');
    expect(html).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
  });

  it("screen changes set the title by any route, and focus moves to the new screen's heading", async () => {
    const h = setup();
    await h.connect();
    const u = user();
    await u.click(screen.getByRole('link', { name: /Flat white/ }));
    expect(document.title).toBe('Flat white · LEVEL Brew');
    expect(document.activeElement).toHaveAccessibleName('Flat white');
    await u.click(screen.getByRole('link', { name: phoneCopy['common.back.to_menu'] }));
    expect(document.title).toBe('Menu · LEVEL Brew');
  });
});

describe('Home Screen files (patterns.md §19)', () => {
  it('the manifest uses the app name and the token colours', () => {
    const m = JSON.parse(
      readFileSync(resolve(import.meta.dirname, '../public/manifest.webmanifest'), 'utf8'),
    ) as Record<string, unknown>;
    expect(m.name).toBe(phoneCopy['app.name']);
    expect(m.short_name).toBe(phoneCopy['app.short_name']);
    expect((m.short_name as string).length).toBeLessThanOrEqual(12);
    // Resolved hex of --color-bg-page (cream-100), written uppercase as in patterns.md §19.1.
    expect(m.theme_color).toBe('#F8F0E0');
    expect(m.background_color).toBe('#F8F0E0');
    expect(m.theme_color).toBe(hexOf('--color-bg-page'));
    expect(m.display).toBe('standalone');
    expect(
      (m.icons as { src: string; purpose: string }[]).map((i) => `${i.src} ${i.purpose}`),
    ).toEqual(['icon-192.png any', 'icon-512.png any', 'icon-maskable-512.png maskable']);
    // Relative, so the app installs from a sub-folder too (GitHub Pages, ADR 0006).
    expect([m.id, m.start_url, m.scope]).toEqual(['./', './', './']);
  });

  it('the page meta theme-color equals the manifest theme_color and --color-bg-page', () => {
    const html = readFileSync(resolve(import.meta.dirname, '../index.html'), 'utf8');
    expect(html).toContain(`<meta name="theme-color" content="${hexOf('--color-bg-page')}" />`);
    expect(html).toContain('<link rel="icon" href="/favicon.ico" sizes="32x32" />');
    expect(html).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml" />');
  });

  it('the icon SVG sources carry exactly the role colours (surface-inverse, text-inverse, brand-accent)', () => {
    expect(svgColourProblems()).toEqual([]);
    expect(hexOf('--color-surface-inverse')).toBe('#281810');
    expect(hexOf('--color-text-inverse')).toBe('#F8F0E0');
    expect(hexOf('--color-brand-accent')).toBe('#E8A838');
  });

  it('the drift check catches a stale SVG colour', () => {
    const wrong = (name: string) =>
      readFileSync(
        resolve(import.meta.dirname, '../../../docs/brand/level-brew/icon', name),
        'utf8',
      ).replace(/#E8A838/gi, '#E8A839');
    expect(svgColourProblems(wrong).length).toBeGreaterThan(0);
  });

  it('drift check: every generated icon, the manifest and the head tags match the tokens and copy', async () => {
    expect(await iconDrift()).toEqual([]);
  }, 30_000);

  it('the notices next to the icons: own artwork, Lucide for the in-app icons, fonts under OFL', () => {
    const lic = readFileSync(resolve(import.meta.dirname, '../public/ICONS-LICENSE.md'), 'utf8');
    expect(lic).toContain("LEVEL Brew's own artwork");
    expect(lic).toContain('ISC License');
    expect(lic).toContain('Feather');
    expect(lic).toContain('SIL Open Font License');
  });
});

describe('config', () => {
  it('a localhost sync URL follows the page host on the LAN', () => {
    expect(
      resolveSyncUrl('ws://localhost:8787/ws', { hostname: '192.168.1.20', protocol: 'http:' }),
    ).toBe('ws://192.168.1.20:8787/ws');
    expect(
      resolveSyncUrl('ws://localhost:8787/ws', { hostname: 'localhost', protocol: 'http:' }),
    ).toBe('ws://localhost:8787/ws');
    expect(resolveSyncUrl(undefined, { hostname: 'cafe.example', protocol: 'https:' })).toBe(
      'wss://cafe.example:8787/ws',
    );
  });
  it('an invalid CAFE_TIME_ZONE falls back to the default zone', () => {
    expect(resolveTimeZone('Europe/London')).toBe('Europe/London');
    expect(resolveTimeZone('United States/New_York')).toBe(defaultConfig.timeZone);
  });
});

describe('announcement rules (§5.4)', () => {
  it('rule 2: B4 back into Being made after the ready-by time uses only a11y.running_late', () => {
    const made = barista(order42(), 'start_making');
    const ready = barista(made.order, 'mark_ready', min(10) + sec(30));
    const undo = barista(ready.order, 'undo_mark_ready', min(10) + sec(35));
    const fx = updateEffects(view(ready.order), view(undo.order), undo.events, f);
    expect(fx.announcements).toEqual([
      { key: 'a11y.running_late', text: 'Order 42, Being made, Running late.', priority: 'polite' },
    ]);
  });

  it('rule 1: a reconnect snapshot with nothing changed announces nothing; a change is announced once', () => {
    const o = order42();
    expect(snapshotEffects(view(o), view(o), f).announcements).toEqual([]);
    const made = barista(o, 'start_making');
    expect(snapshotEffects(view(o), view(made.order), f).announcements).toEqual([
      { key: 'a11y.status', text: 'Order 42, Being made.', priority: 'polite' },
    ]);
  });

  it('Ready is announced only on ready confirmed, urgently, with the in-page alert', () => {
    const made = barista(order42(), 'start_making');
    const ready = barista(made.order, 'mark_ready', 2000);
    expect(updateEffects(view(made.order), view(ready.order), ready.events, f)).toMatchObject({
      announcements: [],
      readyAlert: false,
    });
    const c = tickAt(ready.order, sec(13));
    expect(updateEffects(view(ready.order), view(c.order), c.events, f)).toMatchObject({
      announcements: [{ key: 'a11y.status', text: 'Order 42, Ready.', priority: 'assertive' }],
      readyAlert: true,
    });
  });

  it('one a11y.unavailable per item, urgent', () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    expect(updateEffects(view(o), view(u.order), u.events, f).announcements).toEqual([
      {
        key: 'a11y.unavailable',
        text: 'Order 42, Received, Swap or refund needed. Unavailable: Latte.',
        priority: 'assertive',
      },
    ]);
  });

  it('rule 3 (07e): the swap and item-refund confirmations are focused outcomes, sent to no live region', () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const r = customer(u.order, { type: 'refund_item', itemId: 'item-1' });
    const fx = updateEffects(view(u.order), view(r.order), r.events, f);
    expect(fx.outcome).toEqual({ kind: 'refund_success', amount: 760, item: 'Latte' });
    expect(fx.announcements).toEqual([]);
    expect(outcomeTakesFocus(fx.outcome!)).toBe(true);
    const sw = customer(u.order, {
      type: 'choose_swap',
      itemId: 'item-1',
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    });
    const fx2 = updateEffects(view(u.order), view(sw.order), sw.events, f);
    expect(fx2.outcome).toEqual({ kind: 'swap_success', newItem: 'Flat white' });
    expect(fx2.announcements).toEqual([]);
    expect(outcomeTakesFocus(fx2.outcome!)).toBe(true);
  });

  it('P6-17 is polite and silent, unless it closes a swap picker or swap mode (then focused)', () => {
    const u = unavailable(order42(), { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const ended = tickAt(u.order, min(5) + sec(1));
    const fx = updateEffects(view(u.order), view(ended.order), ended.events, f);
    expect(fx.announcements).toEqual([
      {
        key: 'refund.window_ended',
        text: "We didn't hear back, so we've refunded $7.60 for Latte.",
        priority: 'polite',
      },
    ]);
    expect(outcomeTakesFocus(fx.outcome!)).toBe(false);
    expect(outcomeTakesFocus(fx.outcome!, true)).toBe(true);
  });

  it('every refusal and outcome message that takes focus is never sent to the assertive region', () => {
    for (const o of [
      { kind: 'already_refunded', item: 'Latte' },
      { kind: 'too_late' },
      { kind: 'system_cancelled' },
      { kind: 'cancelled_while_offline', n: 42, reasonLabel: 'Canceled by you' },
      { kind: 'not_applied' },
      { kind: 'action_failed' },
    ] as const)
      expect(outcomeTakesFocus(o)).toBe(true);
  });

  it('a11y.cancelled is urgent on its own and polite as the follow-on after P6-26 (rule 5)', () => {
    const swept = sweep(order42(), min(7 * 60));
    expect(cancelledAnnouncement(view(swept.order))?.priority).toBe('assertive');
    expect(cancelledAnnouncement(view(swept.order), { followOn: true })).toEqual({
      key: 'a11y.cancelled',
      text: 'Order 42, Canceled, Not made before closing.',
      priority: 'polite',
    });
  });
});

describe('P6-28 helpers', () => {
  it('actionSuccess: canceled by you, refunded by the customer, swapped to the chosen item', () => {
    const o = order42();
    const c = customer(o, { type: 'cancel' });
    expect(actionSuccess({ type: 'cancel' }, view(o), view(c.order))).toEqual({
      kind: 'cancelled',
    });
    expect(actionSuccess({ type: 'cancel' }, view(o), view(o))).toBeNull();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const r = customer(u.order, { type: 'refund_item', itemId: 'item-1' });
    expect(
      actionSuccess({ type: 'refund_item', itemId: 'item-1' }, view(u.order), view(r.order)),
    ).toEqual({
      kind: 'outcome',
      outcome: { kind: 'refund_success', amount: 760, item: 'Latte' },
    });
    const swap: CustomerAction = {
      type: 'choose_swap',
      itemId: 'item-1',
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    };
    const sw = customer(u.order, swap);
    expect(actionSuccess(swap, view(u.order), view(sw.order))).toEqual({
      kind: 'outcome',
      outcome: { kind: 'swap_success', newItem: 'Flat white' },
    });
    expect(actionSuccess(swap, view(u.order), view(u.order))).toBeNull();
  });

  it('actionStillOffered: cancel while Received; swap or refund while the item is Unavailable and its window is open', () => {
    const o = order42();
    expect(actionStillOffered({ type: 'cancel' }, view(o), +T0)).toBe(true);
    const made = barista(o, 'start_making');
    expect(actionStillOffered({ type: 'cancel' }, view(made.order), +T0)).toBe(false);
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const refund: CustomerAction = { type: 'refund_item', itemId: 'item-1' };
    expect(actionStillOffered(refund, view(u.order), +T0 + min(1))).toBe(true);
    expect(actionStillOffered(refund, view(u.order), +T0 + min(6))).toBe(false);
    expect(actionStillOffered(refund, view(o), +T0)).toBe(false);
  });
});
