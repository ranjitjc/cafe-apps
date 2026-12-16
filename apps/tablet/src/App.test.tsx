/**
 * T0 and T1: start, first load, empty and populated board, Later today, changes summary,
 * page titles, live region, sound off, dev panel.
 */
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { min, T0 } from '@levelbrew/orders/test-fixtures';
import { act, screen, waitFor, within } from '@testing-library/react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.tsx';
import { memoryTokenStore } from './passcode/tokens.ts';
import {
  barista,
  customer,
  FakeSocket,
  FakeSound,
  memoryCueStorage,
  newOrder,
  ordering,
  renderApp,
  snapshotMsg,
  startWith,
  ticked,
  view,
} from './test/harness.tsx';

afterEach(() => {
  document.title = '';
});

const group = (name: string) => screen.getByRole('region', { name });
const laterSummary = () =>
  document.querySelector<HTMLElement>('[data-part="group-summary"]') as HTMLElement;

describe('T0 start screen', () => {
  it('T0-1: one button with focus; the tap unlocks sound, goes full screen and connects', async () => {
    const h = renderApp();
    const button = screen.getByRole('button', { name: 'Show orders' });
    expect(button).toHaveFocus();
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByText('Tap Show orders so the tablet can play order sounds.')).toBeVisible();
    expect(document.title).toBe('Orders · LEVEL Brew counter');
    expect(h.sockets).toHaveLength(0);
    await expectNoAxeViolations(document.body);

    await h.user.click(button);
    expect(h.sound.unlocks).toBe(1);
    expect(h.screenControl.enter).toHaveBeenCalledOnce();
    expect(h.sockets).toHaveLength(1);
    act(() => h.server().open());
    expect(h.server().last('hello')).toMatchObject({
      type: 'hello',
      protocol: 1,
      role: 'barista',
      clientId: 'tablet-test',
    });
    // T1-1: loading, no actions, title unchanged.
    expect(screen.getByText('Loading orders…').closest('[role="status"]')).not.toBeNull();
    expect(screen.queryByRole('link', { name: 'Finished today' })).toBeNull();
    expect(document.title).toBe('Orders · LEVEL Brew counter');
  });

  it('a reload on another screen still starts on T0, then goes to the order list', async () => {
    const h = renderApp({ url: '/menu' });
    expect(screen.getByRole('button', { name: 'Show orders' })).toBeInTheDocument();
    await startWith(h, []);
    expect(window.location.pathname).toBe('/');
    expect(screen.getByText('No orders right now.')).toBeInTheDocument();
  });
});

describe('T1 first load', () => {
  it('T1-2: first load offline, retrying, with no "Last updated"; then the list, with no back-online message', async () => {
    const h = renderApp();
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => h.server().drop());
    const banner = await screen.findByText("Can't load orders. The tablet is offline.");
    expect(
      screen.getByText(
        "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.",
      ),
    ).toBeInTheDocument();
    expect(banner.closest('[role="status"]')).not.toBeNull();
    expect(screen.queryByText(/Last updated/)).toBeNull();
    // Retries automatically (backoff up to 0.5 s on the first retry).
    await waitFor(() => expect(h.sockets).toHaveLength(2), { timeout: 2000 });
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([], { paused: true }));
    });
    expect(screen.getByText('No orders right now.')).toBeInTheDocument();
    expect(screen.queryByText(/Back online/)).toBeNull();
  });
});

describe('T1 order list', () => {
  it('T1-3: empty, with Finished today and Menu still there', async () => {
    const h = renderApp();
    await startWith(h, []);
    expect(screen.getByRole('heading', { level: 2, name: 'No orders right now.' })).toBeVisible();
    expect(screen.getByText('Orders appear here as soon as customers pay.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Finished today' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /to check/ })).toBeNull(); // T1b-1
    expect(screen.queryByRole('button', { name: /Later today/ })).toBeNull(); // T1c-3
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toHaveFocus();
    await expectNoAxeViolations(document.body);
  });

  it('T1-4: nothing to make, Later today has orders: names the next scheduled order', async () => {
    const h = renderApp();
    const later = newOrder({ number: 47, name: 'Grace', scheduled: new Date(+T0 + min(75)) });
    await startWith(h, [view(later)]);
    expect(screen.getByText('Nothing to make right now.')).toBeVisible();
    expect(screen.getByText('Next: Order 47 for Grace, start by 11:05 AM.')).toBeVisible();
    const toggle = screen.getByRole('button', { name: 'Later today (1)' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false'); // T1c-1: collapsed on load
    // "Next start by" is a <p> beside the <h2> (patterns.md §16), the time on one line.
    const summary = laterSummary();
    expect(summary.tagName).toBe('P');
    expect(summary).toHaveTextContent('Next start by 11:05 AM');
    expect(summary.textContent).toBe('Next start by 11:05\u202FAM');
    expect(summary.previousElementSibling?.tagName).toBe('H2');
    expect(summary.querySelector('[data-part="time"]')).toHaveTextContent('11:05 AM');
  });

  it('T1-5 and T1-9: groups in order, sorted; empty groups keep their heading only', async () => {
    const h = renderApp();
    const a = newOrder({ number: 1, at: new Date(+T0 - min(5)) });
    const b = newOrder({ number: 2 });
    const c = barista(newOrder({ number: 3 }), 'start_making', new Date(+T0 - min(1))).order;
    await startWith(h, [view(b), view(c), view(a)]);
    const received = within(group('Received')).getAllByRole('article');
    expect(received.map((el) => el.getAttribute('aria-labelledby') && el.textContent)).toEqual([
      expect.stringContaining('Order 1'),
      expect.stringContaining('Order 2'),
    ]);
    expect(within(group('Being made')).getByText('Order 3')).toBeInTheDocument();
    // T1-9: Ready has its heading and nothing under it.
    expect(within(group('Ready')).queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByRole('heading', { level: 2, name: 'Ready' })).toBeInTheDocument();
    // Status is text on every card; the clock is right after the heading (12-hour en-US).
    expect(within(group('Received')).getAllByText('Received').length).toBeGreaterThan(1);
    const clock = document.querySelector('[data-part="clock"]')!;
    expect(clock).toHaveTextContent('10:00 AM');
    expect(clock.previousElementSibling).toBe(
      screen.getByRole('heading', { level: 1, name: 'Orders' }),
    );
    await expectNoAxeViolations(document.body);
  });

  it('T1c-1/T1c-2: Later today collapses and expands, and keeps that for the session (TA8)', async () => {
    const h = renderApp();
    const later = newOrder({ number: 47, name: 'Grace', scheduled: new Date(+T0 + min(75)) });
    await startWith(h, [view(newOrder({ number: 1 })), view(later)]);
    const toggle = screen.getByRole('button', { name: 'Later today (1)' });
    await h.user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveFocus(); // toggling never moves focus
    const card = screen.getByRole('article', { name: /^Order 47\b/ });
    expect(card).toBeVisible();
    expect(card).toHaveTextContent('Pickup at 11:15 AM');
    expect(card).toHaveTextContent('Start by 11:05 AM');
    // Leave T1 and come back: still expanded.
    await h.user.click(screen.getByRole('link', { name: 'Finished today' }));
    await h.user.click(screen.getByRole('link', { name: 'Back to orders' }));
    expect(screen.getByRole('button', { name: 'Later today (1)' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('a change waiting in collapsed Later today shows its cue and counts in the summary', async () => {
    const h = renderApp();
    const later = newOrder({ number: 47, name: 'Grace', scheduled: new Date(+T0 + min(75)) });
    const cancelled = customer(later, { type: 'cancel' }).order;
    await startWith(h, [view(cancelled)]);
    const lt = screen.getByRole('region', { name: 'Later today (1)' });
    expect(within(lt).getAllByText('Check this order')[0]).toBeVisible();
    expect(screen.getByRole('button', { name: '1 order to check' })).toBeInTheDocument();
  });

  it('T1b-2: counts orders, not changes; the tap opens the next marked order', async () => {
    const h = renderApp();
    const one = customer(newOrder({ number: 5, name: 'Kofi', at: new Date(+T0 - min(2)) }), {
      type: 'cancel',
    }).order;
    const two = customer(newOrder({ number: 6, name: 'Ann' }), { type: 'cancel' }).order;
    await startWith(h, [view(two), view(one)]);
    const summary = screen.getByRole('button', { name: '2 orders to check' });
    await h.user.click(summary);
    expect(screen.getByRole('heading', { level: 1, name: 'Order 5, Kofi' })).toHaveFocus();
    // 0.8.0 numerals rule: the number is in its own span, base family, tabular figures.
    const num = screen
      .getByRole('heading', { level: 1, name: 'Order 5, Kofi' })
      .querySelector('[data-part="numeral"]');
    expect(num).toHaveTextContent('5');
    expect(num).toHaveClass('font-base', 'font-numeric');
    expect(document.title).toBe('Order 5, Kofi · LEVEL Brew counter');
  });

  it('T1-7 ordering hours end, then start: nothing extra on the order list (no message, no sound, no announcement)', async () => {
    const h = renderApp();
    await startWith(h, [view(newOrder({ number: 1 }))]);
    const before = document.body.textContent;
    const polite = screen.getByTestId('live-polite').textContent;
    const send = (open: boolean, seq: number) =>
      act(() =>
        h.server().receive({
          type: 'ordering_updated',
          seq,
          serverTime: T0.toISOString(),
          ordering: { ...ordering(), open },
        }),
      );
    send(false, 900); // S9: ordering hours end
    expect(document.body.textContent).toBe(before);
    send(true, 901); // and start
    expect(document.body.textContent).toBe(before);
    expect(screen.getByTestId('live-polite').textContent).toBe(polite);
    expect(h.sound.played).toEqual([]);
    expect(screen.getByRole('article', { name: /^Order 1\b/ })).toBeVisible();
  });

  it('T1-8: sound blocked shows "Order sounds are off." until "Turn on sounds" works', async () => {
    const sound = new FakeSound('locked', 'off');
    const h = renderApp({ sound });
    await startWith(h, []);
    expect(screen.getByText('Order sounds are off.')).toBeVisible();
    await expectNoAxeViolations(document.body);
    (sound as unknown as { afterUnlock: string }).afterUnlock = 'on';
    await h.user.click(screen.getByRole('button', { name: 'Turn on sounds' }));
    expect(screen.queryByText('Order sounds are off.')).toBeNull();
  });

  it('the polite live region is on the page from load; there is no assertive region', async () => {
    const h = renderApp();
    expect(screen.getByTestId('live-polite')).toHaveAttribute('aria-live', 'polite');
    expect(screen.queryByTestId('live-assertive')).toBeNull();
    await startWith(h, []);
    expect(screen.getByTestId('live-polite')).toBeInTheDocument();
  });

  it('OC-25 Running late: the flag, "Ready around {time}" kept as the one ready-by line, no alert; "Add 5 min" next to the main action, named for the order', async () => {
    const h = renderApp();
    const late = ticked(newOrder({ number: 43, name: 'Ben' }), new Date(+T0 + min(11))).order;
    await startWith(h, [view(late)], { now: new Date(+T0 + min(11)) });
    expect(screen.getByText('Running late')).toBeVisible();
    expect(screen.getByText(/^Ready around/)).toHaveTextContent('Ready around 10:10 AM');
    expect(screen.queryByText(/^Now ready around/)).toBeNull();
    expect(h.sound.played).toEqual([]);
    expect(screen.getByRole('button', { name: 'Add 5 min, Order 43' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start making, Order 43' })).toBeInTheDocument();
  });
});

describe('dev panel', () => {
  it('is not there without ?dev', async () => {
    const h = renderApp();
    await startWith(h, []);
    expect(screen.queryByRole('complementary', { name: 'Dev tools' })).toBeNull();
  });

  it('with ?dev but the server reporting devTools: false, in a production build: not rendered at all', async () => {
    vi.stubEnv('DEV', false);
    try {
      const h = renderApp({ url: '/?dev' });
      await startWith(h, [], { devTools: false });
      expect(screen.queryByRole('complementary', { name: 'Dev tools' })).toBeNull();
      expect(screen.queryByText('Dev tools')).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('with ?dev and the server reporting devTools: true, in a production build: shown', async () => {
    vi.stubEnv('DEV', false);
    try {
      const h = renderApp({ url: '/?dev' });
      await startWith(h, [], { devTools: true });
      expect(screen.getByRole('complementary', { name: 'Dev tools' })).toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('without ?dev it is absent even when the server has dev tools on', async () => {
    vi.stubEnv('DEV', false);
    try {
      const h = renderApp();
      await startWith(h, [], { devTools: true });
      expect(screen.queryByRole('complementary', { name: 'Dev tools' })).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('in a Vite dev build with ?dev: shows, and says when the server has dev tools off', async () => {
    const h = renderApp({ url: '/?dev' });
    await startWith(h, [], { devTools: false });
    const panel = screen.getByRole('complementary', { name: 'Dev tools' });
    expect(
      within(panel).getByText('Dev tools are off on the server. Start it with DEV_TOOLS=1.'),
    ).toBeInTheDocument();
    // ?dev survives navigation.
    await h.user.click(screen.getByRole('link', { name: 'Menu' }));
    expect(window.location.search).toBe('?dev');
  });
});

describe('plain http on the LAN (an iPad on pnpm dev:lan)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the start screen, not a blank page, when crypto.randomUUID is missing', () => {
    vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) });
    render(
      <App
        syncUrl="ws://test.invalid/ws"
        tokens={memoryTokenStore('test-token')}
        cueStorage={memoryCueStorage()}
        sound={new FakeSound()}
        screen={{ enter: vi.fn() }}
        createSocket={(url) => new FakeSocket(url)}
      />,
    );
    expect(screen.getByRole('button', { name: 'Show orders' })).toBeInTheDocument();
  });
});
