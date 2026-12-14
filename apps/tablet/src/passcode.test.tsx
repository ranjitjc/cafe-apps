/**
 * The barista passcode on the tablet: T0-2 to T0-17 (docs/ux/order-ahead-tablet/passcode.md),
 * sign-out mid-session and the sign-in that follows (T0-16). The server is a fake socket.
 */
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { tabletCopy } from '@levelbrew/orders';
import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { memoryTokenStore } from './passcode/tokens.ts';
import { sendDevAction } from './dev/devChannel.ts';
import {
  FakeSocket,
  newOrder,
  renderApp,
  snapshotMsg,
  updatedMsg,
  view,
  type Harness,
} from './test/harness.tsx';

const c = tabletCopy;
const PASSCODE = '482915';

beforeEach(() => {
  document.title = '';
});
afterEach(() => {
  vi.useRealTimers();
});

/* ---- the fake server's side of the passcode questions ------------------------------------- */

function statusSocket(h: Harness, index = h.sockets.length - 1): FakeSocket {
  return h.sockets[index]!;
}

/** The tablet's question on this socket gets this answer (the socket opens first). */
function answer(socket: FakeSocket, reply: Record<string, unknown>, type = 'passcode_status') {
  act(() => socket.open());
  const asked = socket.last(type);
  if (!asked) throw new Error(`no ${type} was sent`);
  act(() => socket.receive({ ...reply, requestId: asked.requestId }));
  return asked;
}
const needed = (lockedForMs = 0) => ({ type: 'passcode_state', required: true, lockedForMs });
const notNeeded = { type: 'passcode_state', required: false, lockedForMs: 0 };
const result = (outcome: Record<string, unknown>) => ({ type: 'passcode_result', outcome });

/** A tablet with no token, and the server saying a passcode is needed (T0-4). */
async function openStep(opts: { lockedForMs?: number } = {}) {
  const tokens = memoryTokenStore();
  const h = renderApp({ tokens });
  answer(statusSocket(h), needed(opts.lockedForMs ?? 0));
  await screen.findByRole('heading', { level: 1, name: 'Barista passcode' });
  return { h, tokens };
}

const field = () => screen.getByLabelText('Passcode') as HTMLInputElement;
const submitButton = () => screen.getByRole('button', { name: /^Show orders/ });
const slot = () => document.querySelector<HTMLElement>('[data-part="message-slot"]')!;
const statusSlot = () => document.querySelector<HTMLElement>('[data-part="status-slot"]')!;
/** The page-level message above the heading (T0-5 Warning or T0-11 Error), not the T0-12 Info line. */
const banner = () =>
  document.querySelector<HTMLElement>(
    '[data-part="banner"][data-tone="warning"], [data-part="banner"][data-tone="error"]',
  );

/** Type an entry and submit with Enter; returns the socket the check went over. */
async function enter(h: Harness, entry: string, how: 'enter' | 'button' = 'enter') {
  await h.user.clear(field());
  if (entry) await h.user.type(field(), entry);
  if (how === 'enter') await h.user.type(field(), '{Enter}');
  else await h.user.click(submitButton());
}

async function checkSocket(h: Harness, afterCount: number): Promise<FakeSocket> {
  await waitFor(() => expect(h.sockets.length).toBeGreaterThan(afterCount));
  return h.sockets[afterCount]!;
}

/* ============================================================================================ */

describe('T0-2, T0-3 and the way into the step', () => {
  it('a tablet with a stored token goes straight to T0-1 and asks nothing', () => {
    const h = renderApp();
    expect(screen.getByRole('button', { name: 'Show orders' })).toHaveFocus();
    expect(h.sockets).toHaveLength(0);
  });

  it('T0-2: no token, so the tablet asks; "Getting ready…" appears after the loading delay, with no button or field', async () => {
    const h = renderApp({ tokens: memoryTokenStore() });
    expect(h.sockets).toHaveLength(1);
    act(() => h.sockets[0]!.open());
    expect(h.sockets[0]!.last('passcode_status')).toMatchObject({ type: 'passcode_status' });
    expect(screen.queryByText('Getting ready…')).toBeNull(); // before the delay: nothing
    expect(await screen.findByText('Getting ready…')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(document.title).toBe('Orders · LEVEL Brew counter');
    await expectNoAxeViolations(document.body);
  });

  it('no passcode needed (loopback): T0-2 becomes T0-1, and the tablet connects with no token as before', async () => {
    const h = renderApp({ tokens: memoryTokenStore() });
    answer(statusSocket(h), notNeeded);
    const button = await screen.findByRole('button', { name: 'Show orders' });
    expect(screen.queryByLabelText('Passcode')).toBeNull(); // the step never shows
    expect(button).toHaveFocus();
    await h.user.click(button);
    expect(h.sound.unlocks).toBe(1);
    act(() => h.server().open());
    const hello = h.server().last('hello')!;
    expect(hello).toMatchObject({ type: 'hello', role: 'barista' });
    expect(hello).not.toHaveProperty('deviceToken');
  });

  it('under React StrictMode (every pnpm dev page) the answer to the second question still ends T0-2', async () => {
    // The bug that left "Getting ready…" up for ever: StrictMode mounts, cleans up and mounts again,
    // and the cleanup used to leave the controller dead, so the real answer was dropped.
    const h = renderApp({ tokens: memoryTokenStore(), strict: true });
    expect(h.sockets).toHaveLength(2);
    answer(statusSocket(h, 0), notNeeded); // the first question's answer is ignored
    answer(statusSocket(h, 1), notNeeded);
    expect(await screen.findByRole('button', { name: 'Show orders' })).toBeVisible();
    expect(screen.queryByText('Getting ready…')).toBeNull();
  });

  it('under StrictMode the passcode step shows when one is needed', async () => {
    const h = renderApp({ tokens: memoryTokenStore(), strict: true });
    answer(statusSocket(h, 1), needed());
    await screen.findByRole('heading', { level: 1, name: 'Barista passcode' });
  });

  it('T0-2 never waits for ever: with no reply the server is treated as unreachable (T0-3), and a later reply recovers', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // A server that accepts the connection and never answers (no passcode_status support).
    const h = renderApp({ tokens: memoryTokenStore() });
    act(() => h.sockets[0]!.open());
    expect(screen.queryByText("Can't load orders. The tablet is offline.")).toBeNull();
    await act(async () => void (await vi.advanceTimersByTimeAsync(9_000)));
    await screen.findByText("Can't load orders. The tablet is offline.");
    await act(async () => void (await vi.advanceTimersByTimeAsync(11_000)));
    expect(h.sockets.length).toBeGreaterThan(1); // asked again
    answer(statusSocket(h), notNeeded);
    expect(await screen.findByRole('button', { name: 'Show orders' })).toBeVisible();
  });

  it('T0-2 deadline: an API that never settles still ends in T0-3 after the controller deadline', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const passcodeApi = {
      status: () => new Promise<never>(() => {}),
      check: () => new Promise<never>(() => {}),
    };
    renderApp({ tokens: memoryTokenStore(), passcodeApi });
    await act(async () => void (await vi.advanceTimersByTimeAsync(9_000)));
    expect(screen.queryByText("Can't load orders. The tablet is offline.")).toBeNull();
    await act(async () => void (await vi.advanceTimersByTimeAsync(1_500)));
    await screen.findByText("Can't load orders. The tablet is offline.");
  });

  it('an old server that answers the question with an error is T0-3 too, not "Getting ready…"', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const h = renderApp({ tokens: memoryTokenStore() });
    act(() => h.sockets[0]!.open());
    const asked = h.sockets[0]!.last('passcode_status')!;
    act(() =>
      h.sockets[0]!.receive({
        type: 'error',
        requestId: asked.requestId,
        code: 'bad_message',
        message: 'unknown message',
      }),
    );
    await screen.findByText("Can't load orders. The tablet is offline.");
  });

  it('T0-3: when the server cannot be reached the offline banner shows, retries by itself, and the step follows', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const h = renderApp({ tokens: memoryTokenStore() });
    act(() => h.sockets[0]!.drop());
    const offline = await screen.findByText("Can't load orders. The tablet is offline.");
    expect(offline.closest('[role="status"]')).not.toBeNull();
    expect(
      screen.getByText(
        "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.",
      ),
    ).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();
    expect(document.title).toBe('Orders · LEVEL Brew counter');
    await act(async () => void (await vi.advanceTimersByTimeAsync(11_000)));
    expect(h.sockets.length).toBeGreaterThan(1); // asked again, no tap needed
    answer(statusSocket(h), needed());
    await screen.findByRole('heading', { name: 'Barista passcode' });
    expect(screen.queryByText("Can't load orders. The tablet is offline.")).toBeNull();
  });

  it('a reply that never comes counts as offline (T0-3)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const h = renderApp({ tokens: memoryTokenStore() });
    act(() => h.sockets[0]!.open());
    await act(async () => void (await vi.advanceTimersByTimeAsync(9000)));
    expect(await screen.findByText("Can't load orders. The tablet is offline.")).toBeVisible();
  });
});

describe('T0-4 the passcode step, T0-6 entering', () => {
  it('shows the step with the exact copy, focus in the empty masked field, and the right title', async () => {
    await openStep();
    expect(screen.getByRole('heading', { level: 1, name: c['passcode.heading'] })).toBeVisible();
    expect(screen.getByText(c['passcode.body'])).toBeVisible();
    expect(screen.getByText(c['passcode.hint'])).toBeVisible();
    expect(field()).toHaveFocus();
    expect(field()).toHaveValue('');
    expect(field()).toHaveAttribute('type', 'password');
    expect(field()).toHaveAttribute('autocomplete', 'current-password');
    expect(field()).not.toHaveAttribute('maxlength');
    expect(field()).toHaveAccessibleDescription(c['passcode.hint']);
    expect(screen.getByRole('button', { name: 'Show passcode' })).toBeVisible();
    expect(document.title).toBe('Barista passcode · LEVEL Brew counter');
    expect(slot()).toBeEmptyDOMElement();
    expect(statusSlot()).toBeEmptyDOMElement();
    expect(banner()).toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it('T0-6: typing shows dots or digits with the toggle; nothing else changes and nothing is validated', async () => {
    const { h } = await openStep();
    await h.user.type(field(), '48 29');
    expect(field()).toHaveValue('48 29'); // spaces allowed while typing
    expect(slot()).toBeEmptyDOMElement();
    const toggle = screen.getByRole('button', { name: 'Show passcode' });
    await h.user.click(toggle);
    expect(toggle).toHaveFocus();
    expect(field()).toHaveAttribute('type', 'text');
    expect(toggle).toHaveTextContent('Hide passcode');
    await h.user.click(toggle);
    expect(field()).toHaveAttribute('type', 'password'); // masked again
  });

  it('allows pasting (no paste blocking)', async () => {
    const { h } = await openStep();
    await h.user.click(field());
    await h.user.paste('482915');
    expect(field()).toHaveValue('482915');
  });
});

describe('T0-7 not a valid entry', () => {
  it.each([
    ['fewer than 6 digits', '48291'],
    ['letters', '48a915'],
    ['9 or more digits (a long paste is never cut off)', '123456789'],
    ['empty', ''],
  ])('%s: the message, the entry kept, nothing sent, not a try', async (_name, entry) => {
    const { h } = await openStep();
    const before = h.sockets.length;
    await enter(h, entry, 'button');
    const msg = await screen.findByText(c['passcode.invalid']);
    expect(slot()).toContainElement(msg);
    expect(slot()).toHaveAttribute('role', 'alert');
    expect(field()).toHaveValue(entry);
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveFocus(); // moved to the field when the tap was on the button
    expect(h.sockets).toHaveLength(before); // nothing sent
    expect(h.sound.unlocks).toBe(0);
  });

  it('typing clears aria-invalid but leaves the message; the same words twice are announced twice', async () => {
    const { h } = await openStep();
    await enter(h, '123');
    await screen.findByText(c['passcode.invalid']);
    await h.user.type(field(), '4');
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText(c['passcode.invalid'])).toBeVisible();
    const seen: string[] = [];
    const observer = new MutationObserver(() => seen.push(slot().textContent ?? ''));
    observer.observe(slot(), { childList: true, subtree: true });
    await h.user.type(field(), '{Enter}');
    await waitFor(() => expect(seen.at(-1)).toBe(c['passcode.invalid']));
    expect(seen).toContain('');
    observer.disconnect();
  });
});

/** Counts text written into the alert slot, and where focus was after each tap on the button. */
function watchSlot() {
  const writes: string[] = [];
  const observer = new MutationObserver(() => {
    const t = (slot().textContent ?? '').trim();
    if (t) writes.push(t);
  });
  observer.observe(slot(), { childList: true, subtree: true, characterData: true });
  return { writes, stop: () => observer.disconnect() };
}

describe('the same message twice in a row (passcode.md 3.2 rule 3, T0-7, T0-13, T0-14)', () => {
  it('T0-7: three taps on "Show orders" with the same invalid entry: 3 writes, focus in the field each time', async () => {
    const { h } = await openStep();
    await h.user.type(field(), '12345');
    const w = watchSlot();
    for (let i = 1; i <= 3; i++) {
      await h.user.click(submitButton());
      await waitFor(() => expect(w.writes).toHaveLength(i));
      await waitFor(() => expect(field()).toHaveFocus());
      expect(field()).toHaveValue('12345'); // the entry is not changed between taps
    }
    expect(w.writes).toEqual(Array(3).fill(c['passcode.invalid']));
    w.stop();
  });

  it('T0-13: the same "no connection" message twice in a row is set again and focus goes to the field', async () => {
    const { h } = await openStep();
    await h.user.type(field(), PASSCODE);
    const w = watchSlot();
    for (let i = 1; i <= 3; i++) {
      await h.user.click(submitButton());
      const socket = await checkSocket(h, i);
      act(() => socket.open());
      act(() => socket.drop());
      await waitFor(() => expect(w.writes).toHaveLength(i));
      await waitFor(() => expect(field()).toHaveFocus());
    }
    expect(w.writes).toEqual(Array(3).fill(c['passcode.offline']));
    w.stop();
  });

  it('T0-14: the same "went wrong on our side" message twice in a row is set again and focus goes to the field', async () => {
    const { h } = await openStep();
    await h.user.type(field(), PASSCODE);
    const w = watchSlot();
    for (let i = 1; i <= 3; i++) {
      await h.user.click(submitButton());
      const socket = await checkSocket(h, i);
      answer(socket, { type: 'error', code: 'server_error', message: 'x' }, 'passcode_check');
      await waitFor(() => expect(w.writes).toHaveLength(i));
      await waitFor(() => expect(field()).toHaveFocus());
    }
    expect(w.writes).toEqual(Array(3).fill(c['passcode.failed']));
    w.stop();
  });
});

describe('T0-8 checking, T0-9 wrong, T0-15 success', () => {
  it('sends the digits (spaces removed), shows the busy state, keeps the toggle usable, and ignores repeat taps', async () => {
    const { h } = await openStep();
    await enter(h, '482 915');
    const socket = await checkSocket(h, 1);
    act(() => socket.open());
    expect(socket.last('passcode_check')).toMatchObject({
      type: 'passcode_check',
      passcode: PASSCODE,
    });
    expect(h.sound.unlocks).toBe(1); // the tap is the sound-unlock gesture
    const button = submitButton();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveTextContent('Show orders');
    expect(button).toHaveAccessibleName(/Checking…/);
    expect(field()).toHaveAttribute('readonly');
    expect(field()).toHaveValue('482 915');
    await h.user.click(button);
    await h.user.type(field(), '{Enter}');
    expect(h.sockets).toHaveLength(2); // not sent twice
    // The toggle works during the check.
    await h.user.click(screen.getByRole('button', { name: 'Show passcode' }));
    expect(field()).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide passcode' })).toHaveFocus();
  });

  it('T0-9: wrong with tries left: the message, the field cleared (still masked), aria-invalid, focus in the field', async () => {
    const { h } = await openStep();
    await enter(h, '111111', 'button');
    answer(await checkSocket(h, 1), result({ kind: 'wrong', triesLeft: 3 }), 'passcode_check');
    const msg = await screen.findByText("That passcode isn't right. 3 tries left.");
    expect(slot()).toContainElement(msg);
    expect(field()).toHaveValue('');
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAttribute('type', 'password');
    expect(field()).toHaveFocus();
    expect(submitButton()).not.toHaveAttribute('aria-disabled');
    // The count stays through typing; only a new result replaces it.
    await h.user.type(field(), '2');
    expect(screen.getByText("That passcode isn't right. 3 tries left.")).toBeVisible();
    expect(field()).not.toHaveAttribute('aria-invalid');
  });

  it('T0-9 last try: "1 try left before a 1-minute wait."', async () => {
    const { h } = await openStep();
    await enter(h, '111111');
    answer(await checkSocket(h, 1), result({ kind: 'wrong', triesLeft: 1 }), 'passcode_check');
    expect(await screen.findByText(c['passcode.wrong_last'])).toBeVisible();
    expect(c['passcode.wrong_last']).toBe(
      "That passcode isn't right. 1 try left before a 1-minute wait.",
    );
  });

  it('T0-15: a correct passcode stores the token, the step goes, T1-1 loads, hello carries the token, and it is not asked again on reload', async () => {
    const { h, tokens } = await openStep();
    await enter(h, PASSCODE);
    answer(
      await checkSocket(h, 1),
      result({ kind: 'accepted', token: 'v1.nonce.mac' }),
      'passcode_check',
    );
    expect(await screen.findByText('Loading orders…')).toBeVisible();
    expect(tokens.value).toBe('v1.nonce.mac');
    expect(screen.queryByLabelText('Passcode')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Barista passcode' })).toBeNull();
    expect(document.title).toBe('Orders · LEVEL Brew counter');
    expect(h.screenControl.enter).toHaveBeenCalledOnce();
    const conn = h.server();
    act(() => conn.open());
    expect(conn.last('hello')).toMatchObject({
      type: 'hello',
      role: 'barista',
      deviceToken: 'v1.nonce.mac',
    });
    act(() => conn.receive(snapshotMsg([view(newOrder({ number: 42 }))])));
    expect(await screen.findByRole('article', { name: /^Order 42\b/ })).toBeVisible();
    // A reload: the stored token means T0-1 at once, with no question to the server.
    h.unmount();
    const again = renderApp({ tokens });
    expect(screen.getByRole('button', { name: 'Show orders' })).toHaveFocus();
    expect(again.sockets).toHaveLength(0);
  });
});

describe('T0-10 locked out, T0-12 lockout ended', () => {
  it('the fifth wrong try: inline message (alert, once), field emptied and blocked, countdown beside it, toggle usable; focus stays in the field', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { h } = await openStep();
    await enter(h, '111111');
    answer(
      await checkSocket(h, 1),
      result({ kind: 'locked', lockedForMs: 60_000 }),
      'passcode_check',
    );
    const msg = await screen.findByText(c['passcode.locked']);
    expect(slot()).toContainElement(msg);
    expect(slot()).toHaveAttribute('role', 'alert');
    expect(field()).toHaveValue('');
    expect(field()).toHaveAttribute('aria-disabled', 'true');
    expect(field()).toHaveAttribute('readonly');
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(field()).toHaveFocus();
    expect(field()).toHaveAccessibleDescription(`${c['passcode.hint']} ${c['passcode.locked']}`);
    expect(submitButton()).toHaveAttribute('aria-disabled', 'true');
    expect(submitButton()).toHaveAccessibleDescription(c['passcode.locked']);
    const timer = screen.getByRole('timer');
    expect(timer).toHaveTextContent('Try again in 60 s.');
    expect(slot()).not.toContainElement(timer); // never inside the alert slot
    expect(banner()).toBeNull();
    // Blocked, not removed: a tap or Enter does nothing (no new socket).
    await h.user.click(submitButton());
    expect(h.sockets).toHaveLength(2);
    // The toggle is usable.
    await h.user.click(screen.getByRole('button', { name: 'Show passcode' }));
    expect(screen.getByRole('button', { name: 'Hide passcode' })).toHaveFocus();
    // The countdown is counted from the server's time left, once a second.
    await act(async () => void (await vi.advanceTimersByTimeAsync(3000)));
    expect(screen.getByRole('timer')).toHaveTextContent('Try again in 57 s.');
    await expectNoAxeViolations(document.body);
  });

  it('when the countdown reaches 0: T0-12 (polite, once), the field and button work again, 5 tries start again; focus does not move', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { h } = await openStep();
    await enter(h, '111111');
    answer(
      await checkSocket(h, 1),
      result({ kind: 'locked', lockedForMs: 60_000 }),
      'passcode_check',
    );
    await screen.findByText(c['passcode.locked']);
    await act(async () => void (await vi.advanceTimersByTimeAsync(59_000)));
    expect(screen.getByRole('timer')).toHaveTextContent('Try again in 1 s.');
    await act(async () => void (await vi.advanceTimersByTimeAsync(1500)));
    expect(screen.queryByText(c['passcode.locked'])).toBeNull();
    expect(screen.queryByRole('timer')).toBeNull();
    expect(statusSlot()).toHaveAttribute('role', 'status');
    expect(statusSlot()).toHaveTextContent('You can try again now.');
    expect(field()).not.toHaveAttribute('aria-disabled');
    expect(field()).not.toHaveAttribute('readonly');
    expect(submitButton()).not.toHaveAttribute('aria-disabled');
    expect(field()).toHaveFocus();
    // The line goes on the first keystroke, never on a timer.
    await h.user.type(field(), '1');
    expect(statusSlot()).toBeEmptyDOMElement();
  });

  it('typing is not possible during a lockout and the first line stays until the next submit', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { h } = await openStep();
    await enter(h, '111111');
    answer(
      await checkSocket(h, 1),
      result({ kind: 'locked', lockedForMs: 60_000 }),
      'passcode_check',
    );
    await screen.findByText(c['passcode.locked']);
    await h.user.type(field(), '999');
    expect(field()).toHaveValue('');
  });
});

describe('T0-11 locked out on arrival (also after a reload during a lockout)', () => {
  it('an Error banner above the heading with the time left, focused, no role; field and button blocked; Tab reaches the field', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await openStep({ lockedForMs: 38_000 });
    const b = banner()!;
    expect(b).toHaveFocus();
    expect(b).toHaveAttribute('data-tone', 'error');
    expect(b).not.toHaveAttribute('role');
    expect(b).toHaveTextContent(c['passcode.locked']);
    expect(within(b).getByRole('timer')).toHaveTextContent('Try again in 38 s.');
    expect(slot()).toBeEmptyDOMElement();
    expect(field()).toHaveAttribute('aria-disabled', 'true');
    expect(submitButton()).toHaveAttribute('aria-disabled', 'true');
    expect(document.title).toBe('Barista passcode · LEVEL Brew counter');
    await expectNoAxeViolations(document.body);
  });

  it('a reload during a lockout opens the step already locked, with the time left the server reports', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const first = await openStep();
    await enter(first.h, '111111');
    answer(
      await checkSocket(first.h, 1),
      result({ kind: 'locked', lockedForMs: 60_000 }),
      'passcode_check',
    );
    await screen.findByText(c['passcode.locked']);
    await act(async () => void (await vi.advanceTimersByTimeAsync(25_000)));
    first.h.unmount();
    // The page is opened again: no token, the server says locked for 35 s.
    const h = renderApp({ tokens: memoryTokenStore() });
    answer(statusSocket(h), needed(35_000));
    await screen.findByRole('heading', { name: 'Barista passcode' });
    expect(within(banner()!).getByRole('timer')).toHaveTextContent('Try again in 35 s.');
    expect(banner()).toHaveFocus();
  });

  it('when it ends the banner is removed and focus moves to the usable field; T0-12 is polite and pulls nothing', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await openStep({ lockedForMs: 3000 });
    expect(banner()).toHaveFocus();
    await act(async () => void (await vi.advanceTimersByTimeAsync(3500)));
    expect(banner()).toBeNull();
    expect(field()).toHaveFocus();
    expect(field()).not.toHaveAttribute('aria-disabled');
    expect(statusSlot()).toHaveTextContent('You can try again now.');
  });
});

describe('T0-13 and T0-14: the check did not reach a verdict', () => {
  it('T0-13: the connection drops after sending: offline message, the entry kept, no aria-invalid, focus in the field', async () => {
    const { h } = await openStep();
    await enter(h, PASSCODE, 'button');
    const socket = await checkSocket(h, 1);
    act(() => socket.open());
    act(() => socket.drop());
    const msg = await screen.findByText(c['passcode.offline']);
    expect(slot()).toContainElement(msg);
    expect(field()).toHaveValue(PASSCODE);
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(field()).not.toHaveClass('border-error-strong');
    expect(field()).toHaveFocus();
    expect(submitButton()).not.toHaveAttribute('aria-disabled');
    expect(h.sound.unlocks).toBe(1);
  });

  it('T0-13: no reply in time counts as offline', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { h } = await openStep();
    await enter(h, PASSCODE);
    act(() => (h.sockets[1] as FakeSocket).open());
    await act(async () => void (await vi.advanceTimersByTimeAsync(9000)));
    expect(await screen.findByText(c['passcode.offline'])).toBeVisible();
    expect(field()).toHaveValue(PASSCODE);
  });

  it('T0-14: the server answers with an error: the failed message, the entry kept, no aria-invalid', async () => {
    const { h } = await openStep();
    await enter(h, PASSCODE);
    const socket = await checkSocket(h, 1);
    answer(socket, { type: 'error', code: 'server_error', message: 'x' }, 'passcode_check');
    const msg = await screen.findByText(c['passcode.failed']);
    expect(slot()).toContainElement(msg);
    expect(field()).toHaveValue(PASSCODE);
    expect(field()).not.toHaveAttribute('aria-invalid');
    // The next submit's result replaces it.
    await h.user.type(field(), '{Enter}');
    answer(await checkSocket(h, 2), result({ kind: 'wrong', triesLeft: 4 }), 'passcode_check');
    expect(await screen.findByText("That passcode isn't right. 4 tries left.")).toBeVisible();
    expect(screen.queryByText(c['passcode.failed'])).toBeNull();
  });
});

describe('T0-13 and T0-14: what counts as "offline" (passcode check fails over LAN, 2026-12-10)', () => {
  it('an unexpected throw in the check is T0-14, never blamed on the Wi-Fi, and the reason goes to the console', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const passcodeApi = {
      status: () => Promise.resolve({ required: true, lockedForMs: 0 }),
      check: () => {
        throw new TypeError('x is not a function');
      },
    };
    const h = renderApp({ tokens: memoryTokenStore(), passcodeApi });
    await screen.findByRole('heading', { level: 1, name: 'Barista passcode' });
    await enter(h, PASSCODE);
    expect(await screen.findByText(c['passcode.failed'])).toBeVisible();
    expect(screen.queryByText(c['passcode.offline'])).toBeNull();
    expect(field()).toHaveValue(PASSCODE);
    const logged = warn.mock.calls.flat().join(' ');
    expect(logged).toContain('x is not a function');
    expect(logged).not.toContain(PASSCODE);
    warn.mockRestore();
  });

  it('a server error with no requestId (it could not read the message) is T0-14 at once, not an 8 s wait for "offline"', async () => {
    const { h } = await openStep();
    await enter(h, PASSCODE);
    const socket = await checkSocket(h, 1);
    act(() => socket.open());
    act(() => socket.receive({ type: 'error', code: 'bad_message', message: 'x' }));
    expect(await screen.findByText(c['passcode.failed'])).toBeVisible();
  });
});

describe('T0-5 signed out (a stored token stops working)', () => {
  it('at load: the tap on "Show orders" sends the token; a rejected token shows the step with the four lines, focused, no offline banner, no retry', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const tokens = memoryTokenStore('old-token');
    const h = renderApp({ tokens });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    const conn = h.server();
    act(() => conn.open());
    expect(conn.last('hello')).toMatchObject({ deviceToken: 'old-token' });
    act(() => conn.receive({ type: 'auth_required', reason: 'token_rejected' }));
    const b = banner()!;
    expect(b).toHaveFocus();
    expect(b).toHaveAttribute('data-tone', 'warning');
    expect(b).not.toHaveAttribute('role');
    for (const key of [
      'passcode.signed_out.title',
      'passcode.signed_out.body',
      'passcode.signed_out.check',
      'passcode.signed_out.paused',
    ] as const)
      expect(b).toHaveTextContent(c[key]);
    expect(document.title).toBe('Barista passcode · LEVEL Brew counter');
    expect(tokens.value).toBeNull(); // the dead token is dropped
    expect(screen.queryByText(/Reconnecting/)).toBeNull();
    expect(screen.queryByText(/offline/i)).toBeNull();
    // It asks (once) whether the cafe is locked out too; not locked: the step is T0-5 plain.
    answer(statusSocket(h), needed(0));
    expect(slot()).toBeEmptyDOMElement();
    // The tablet does not keep trying to connect with the dead token.
    const hellos = () => h.sockets.flatMap((s) => s.all('hello')).length;
    const before = hellos();
    await act(async () => void (await vi.advanceTimersByTimeAsync(30_000)));
    expect(hellos()).toBe(before);
    expect(h.sockets).toHaveLength(2);
    // Next Tab reaches the field.
    await h.user.tab();
    expect(field()).toHaveFocus();
    await expectNoAxeViolations(document.body);
  });

  it('a wrong entry leaves the signed-out message above and puts its own message below the field', async () => {
    const tokens = memoryTokenStore('old-token');
    const h = renderApp({ tokens });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => h.server().open());
    act(() => h.server().receive({ type: 'auth_required', reason: 'token_rejected' }));
    answer(statusSocket(h), needed(0));
    const before = h.sockets.length;
    await enter(h, '111111');
    answer(await checkSocket(h, before), result({ kind: 'wrong', triesLeft: 2 }), 'passcode_check');
    expect(await screen.findByText("That passcode isn't right. 2 tries left.")).toBeVisible();
    expect(banner()).toHaveTextContent("You've been signed out.");
  });

  it('mid-session: the list, its names and an open dialog are removed; the reminder sound stops; an action in flight is dropped, not retried', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const tokens = memoryTokenStore('tok');
    const h = renderApp({ tokens });
    const order = newOrder({ number: 42, name: 'Sam' });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(order)]));
    });
    expect(await screen.findByRole('article', { name: /^Order 42\b/ })).toBeVisible();
    expect(screen.getByText(/Sam/)).toBeVisible();
    // A tap in flight (Start making): the request is sent, no answer yet.
    await h.user.click(screen.getByRole('button', { name: /^Start making/ }));
    const sentBefore = h.server().all('barista_action').length;
    expect(sentBefore).toBe(1);
    // Sign out.
    act(() => h.server().receive({ type: 'auth_required', reason: 'token_rejected' }));
    expect(screen.queryByText(/Sam/)).toBeNull();
    expect(screen.queryByRole('article')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Finished today' })).toBeNull();
    expect(screen.queryByText(/Reconnecting|offline|Last updated/i)).toBeNull();
    expect(banner()).toHaveFocus();
    expect(banner()).toHaveTextContent("You've been signed out.");
    expect(document.title).toBe('Barista passcode · LEVEL Brew counter');
    answer(statusSocket(h), needed(0));
    // No second barista_action is ever sent, and the old order's name is nowhere on the page.
    await act(async () => void (await vi.advanceTimersByTimeAsync(90_000)));
    expect(h.sockets.flatMap((s) => s.all('barista_action'))).toHaveLength(1);
    expect(document.body.textContent).not.toContain('Sam');
    expect(h.sound.played).toEqual([]); // nothing plays while signed out
  });

  it('mid-session from the order detail with a dialog open: the dialog closes with the screen and no order is left on the page', async () => {
    const tokens = memoryTokenStore('tok');
    const h = renderApp({ tokens });
    const order = newOrder({ number: 42, name: 'Sam' });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(order)]));
    });
    await h.user.click(await screen.findByRole('link', { name: /^Order 42/ }));
    await h.user.click(await screen.findByRole('button', { name: 'Mark unavailable, Latte' }));
    expect(screen.getByRole('dialog')).toBeVisible();
    act(() => h.server().receive({ type: 'auth_required', reason: 'token_rejected' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText(/Order 42/)).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Barista passcode' })).toBeVisible();
  });

  it('the reminder sound ("Check this order") stops when signed out', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const tokens = memoryTokenStore('tok');
    const h = renderApp({ tokens });
    const base = newOrder({ number: 42, name: 'Sam' });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(base)]));
    });
    await screen.findByRole('article', { name: /^Order 42\b/ });
    // A change to check arrives: the change sound plays and a reminder is scheduled.
    const changed = {
      ...view(base),
      version: view(base).version + 1,
      changesToCheck: [
        {
          id: 'chg-1',
          kind: 'cancelled_item',
          itemId: view(base).items[0]!.id,
          at: view(base).placedAt,
        },
      ],
    } as unknown as ReturnType<typeof view>;
    act(() => h.server().receive(updatedMsg(changed, [])));
    const playedWhileSignedIn = h.sound.played.length;
    act(() => h.server().receive({ type: 'auth_required', reason: 'token_rejected' }));
    answer(statusSocket(h), needed(0));
    await act(async () => void (await vi.advanceTimersByTimeAsync(5 * 60_000)));
    expect(h.sound.played).toHaveLength(playedWhileSignedIn);
  });

  it('T0-16: signing back in is a reconnect: Reconnecting…, then Back online., and the new token is sent', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const tokens = memoryTokenStore('tok');
    const h = renderApp({ tokens });
    const order = newOrder({ number: 42, name: 'Sam' });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(order)]));
    });
    await screen.findByRole('article', { name: /^Order 42\b/ });
    act(() => h.server().receive({ type: 'auth_required', reason: 'token_rejected' }));
    answer(statusSocket(h), needed(0));
    await enter(h, PASSCODE);
    const checks = h.sockets.length - 1;
    answer(
      h.sockets[checks]!,
      result({ kind: 'accepted', token: 'v1.new.token' }),
      'passcode_check',
    );
    // T1-6: connected again and fetching: "Reconnecting…" with the list refreshing.
    expect(await screen.findByText('Reconnecting…')).toBeVisible();
    expect(screen.queryByText('Loading orders…')).toBeNull();
    const conn = h.server();
    act(() => conn.open());
    expect(conn.last('hello')).toMatchObject({ deviceToken: 'v1.new.token' });
    act(() => conn.receive(snapshotMsg([view(order)])));
    expect(await screen.findByText('Back online.')).toBeVisible();
    expect(await screen.findByRole('article', { name: /^Order 42\b/ })).toBeVisible();
  });

  it('a tablet that never had a token and meets a server that now wants one sees the step without the signed-out message', async () => {
    const h = renderApp({ tokens: memoryTokenStore() });
    answer(statusSocket(h), notNeeded);
    await h.user.click(await screen.findByRole('button', { name: 'Show orders' }));
    act(() => h.server().open());
    act(() => h.server().receive({ type: 'auth_required', reason: 'passcode_required' }));
    expect(await screen.findByRole('heading', { name: 'Barista passcode' })).toBeVisible();
    expect(banner()).toBeNull();
    expect(field()).toHaveFocus();
  });
});

describe('T0-17 signed out and locked out together', () => {
  it('opened already locked: T0-5 holds focus; the lockout is static text outside the alert slot, still the description of the field and button', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const tokens = memoryTokenStore('old');
    const h = renderApp({ tokens });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => h.server().open());
    act(() => h.server().receive({ type: 'auth_required', reason: 'token_rejected' }));
    answer(statusSocket(h), needed(40_000));
    const text = await screen.findByText(c['passcode.locked']);
    expect(banner()).toHaveFocus();
    expect(banner()).toHaveAttribute('data-tone', 'warning');
    expect(
      document.querySelectorAll(
        '[data-part="banner"][data-tone="warning"], [data-part="banner"][data-tone="error"]',
      ),
    ).toHaveLength(1);
    expect(text.closest('[data-part="static-lockout"]')).not.toBeNull();
    expect(slot()).toBeEmptyDOMElement();
    expect(field()).toHaveAccessibleDescription(`${c['passcode.hint']} ${c['passcode.locked']}`);
    expect(submitButton()).toHaveAccessibleDescription(c['passcode.locked']);
    expect(screen.getByRole('timer')).toHaveTextContent('Try again in 40 s.');
    // When it ends: nothing with focus was removed, so focus stays on T0-5; T0-5 stays.
    await act(async () => void (await vi.advanceTimersByTimeAsync(41_000)));
    expect(banner()).toHaveFocus();
    expect(banner()).toHaveTextContent("You've been signed out.");
    expect(statusSlot()).toHaveTextContent('You can try again now.');
    expect(field()).not.toHaveAttribute('aria-disabled');
  });

  it('the fifth wrong try under T0-5: the lockout goes into the alert slot once, focus in the field, T0-5 stays', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const tokens = memoryTokenStore('old');
    const h = renderApp({ tokens });
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => h.server().open());
    act(() => h.server().receive({ type: 'auth_required', reason: 'token_rejected' }));
    answer(statusSocket(h), needed(0));
    await enter(h, '111111');
    answer(
      h.sockets[h.sockets.length - 1]!,
      result({ kind: 'locked', lockedForMs: 60_000 }),
      'passcode_check',
    );
    const text = await screen.findByText(c['passcode.locked']);
    expect(slot()).toContainElement(text);
    expect(field()).toHaveFocus();
    expect(
      document.querySelectorAll(
        '[data-part="banner"][data-tone="warning"], [data-part="banner"][data-tone="error"]',
      ),
    ).toHaveLength(1);
    expect(banner()).toHaveAttribute('data-tone', 'warning');
  });
});

describe('dev side channel with a passcode', () => {
  it("sends the tablet's device token as a barista hello, and none without one (customer, as before)", async () => {
    const hellos: Record<string, unknown>[] = [];
    const make = () => {
      const s = new FakeSocket('ws://x');
      const send = s.send.bind(s);
      s.send = (d: string) => {
        hellos.push(JSON.parse(d) as Record<string, unknown>);
        send(d);
      };
      return s;
    };
    for (const token of ['v1.a.b', null]) {
      let socket!: FakeSocket;
      const done = sendDevAction(
        'ws://x',
        'tablet-1',
        { type: 'restore_connections' },
        () => (socket = make()),
        50,
        token,
      );
      act(() => socket.open());
      await done;
    }
    expect(hellos[0]).toMatchObject({
      role: 'barista',
      deviceToken: 'v1.a.b',
      clientId: 'tablet-1.dev',
    });
    expect(hellos[1]).toMatchObject({ role: 'customer' });
    expect(hellos[1]).not.toHaveProperty('deviceToken');
  });
});
