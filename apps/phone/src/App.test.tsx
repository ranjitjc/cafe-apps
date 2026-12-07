/**
 * App-level rules: the ?dev panel (build notes §9.7), page titles (phone flow §5.5), the Home
 * Screen files (design system 0.4.0 patterns.md §19, copy deck §5.2), runtime config and the
 * pure announcement rules (§5.4).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expectNoAxeViolations } from '@kirks/design-system/test-utils';
import { defaultConfig, phoneCopy } from '@kirks/orders';
import { min, sec } from '@kirks/orders/test-fixtures';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { iconDrift, tokenValue } from '../scripts/icons.ts';
import { snapshotEffects, updateEffects } from './app/orderEffects.ts';
import { resolveSyncUrl, resolveTimeZone } from './config.ts';
import { documentTitle } from './ui/screen.tsx';
import { barista, order42, setup, tickAt, unavailable, user, view } from './test/harness.tsx';

const f = {
  time: (iso: string) => iso.slice(11, 16),
  money: (p: number) => `£${(p / 100).toFixed(2)}`,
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
    expect(document.title).toBe("Menu · Kirk's Cafe");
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

  it('with ?dev but DEV_TOOLS off: shows the note, and the server refuses its actions', async () => {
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
    expect(documentTitle('Your basket')).toBe("Your basket · Kirk's Cafe");
    expect(documentTitle(null)).toBe("Kirk's Cafe");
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
    expect(document.title).toBe("Flat white · Kirk's Cafe");
    expect(document.activeElement).toHaveAccessibleName('Flat white');
    await u.click(screen.getByRole('link', { name: phoneCopy['common.back.to_menu'] }));
    expect(document.title).toBe("Menu · Kirk's Cafe");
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
    expect(m.theme_color).toBe(tokenValue('--color-bg-page'));
    expect(m.background_color).toBe(tokenValue('--color-bg-page'));
    expect(m.display).toBe('standalone');
    expect(
      (m.icons as { src: string; purpose: string }[]).map((i) => `${i.src} ${i.purpose}`),
    ).toEqual(['/icon-192.png any', '/icon-512.png any', '/icon-maskable-512.png maskable']);
  });

  it('drift check: every generated icon, the manifest and the head tags match the tokens and copy', async () => {
    expect(await iconDrift()).toEqual([]);
  }, 30_000);

  it('the licence notices sit next to the icons', () => {
    const lic = readFileSync(resolve(import.meta.dirname, '../public/ICONS-LICENSE.md'), 'utf8');
    expect(lic).toContain('ISC License');
    expect(lic).toContain('Feather');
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
      { text: 'Order 42, Being made, Running late.', priority: 'polite' },
    ]);
  });

  it('rule 1: a reconnect snapshot with nothing changed announces nothing; a change is announced once', () => {
    const o = order42();
    expect(snapshotEffects(view(o), view(o), f).announcements).toEqual([]);
    const made = barista(o, 'start_making');
    expect(snapshotEffects(view(o), view(made.order), f).announcements).toEqual([
      { text: 'Order 42, Being made.', priority: 'polite' },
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
      announcements: [{ text: 'Order 42, Ready.', priority: 'assertive' }],
      readyAlert: true,
    });
  });

  it('one a11y.unavailable per item, urgent', () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    expect(updateEffects(view(o), view(u.order), u.events, f).announcements).toEqual([
      {
        text: 'Order 42, Received, Swap or refund needed. Unavailable: Latte.',
        priority: 'assertive',
      },
    ]);
  });
});
