import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { tabletCopy } from '@levelbrew/orders';
import { WaitCountdown } from '../components/Countdown.tsx';
import { TextInput } from '../components/TextInput.tsx';
import {
  PasscodeStep,
  PasscodeWaiting,
  type PasscodeStepProps,
} from '../patterns/PasscodeStep.tsx';
import { expectNoAxeViolations } from '../test-utils/index.ts';

const c = tabletCopy;

function Step(props: Partial<PasscodeStepProps> & { initial?: string }) {
  const { initial = '', ...rest } = props;
  return <PasscodeStep value={initial} onValueChange={() => {}} onSubmit={() => {}} {...rest} />;
}
const field = () => screen.getByLabelText('Passcode') as HTMLInputElement;
const slot = () => document.querySelector<HTMLElement>('[data-part="message-slot"]')!;
const statusSlot = () => document.querySelector<HTMLElement>('[data-part="status-slot"]')!;
const lockedText = c['passcode.locked'];

describe('secret entry (components.md §2, 0.7.0)', () => {
  it('has the attributes the spec lists, no maxlength, no paste blocking, masked by default', () => {
    render(<Step />);
    const f = field();
    expect(f).toHaveAttribute('type', 'password');
    expect(f).toHaveAttribute('inputmode', 'numeric');
    expect(f).toHaveAttribute('pattern', '[0-9]*');
    expect(f).toHaveAttribute('enterkeyhint', 'go');
    expect(f).toHaveAttribute('autocapitalize', 'off');
    expect(f).toHaveAttribute('spellcheck', 'false');
    expect(f).toHaveAttribute('autocomplete', 'current-password');
    expect(f).not.toHaveAttribute('maxlength');
    for (const attr of ['onpaste', 'ondrop', 'oncopy', 'oncut'])
      expect(f).not.toHaveAttribute(attr);
    expect(f).toHaveAccessibleDescription(c['passcode.hint']);
    expect(f).not.toHaveAttribute('aria-invalid');
  });

  it('show/hide switches the same element, keeps focus and the value, has no aria-pressed', async () => {
    const user = userEvent.setup();
    render(<Step initial="482915" />);
    const f = field();
    const toggle = screen.getByRole('button', { name: 'Show passcode' });
    expect(toggle).toHaveAttribute('type', 'button');
    expect(toggle).not.toHaveAttribute('aria-pressed');
    await user.click(toggle);
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveTextContent('Hide passcode');
    expect(field()).toBe(f);
    expect(f).toHaveAttribute('type', 'text');
    expect(f).toHaveValue('482915');
    await user.click(toggle);
    expect(f).toHaveAttribute('type', 'password');
    expect(toggle).toHaveTextContent('Show passcode');
  });

  it('the live slot is in the page and empty at first; the message is set after it (T0-7, T0-9)', async () => {
    const { rerender } = render(<Step />);
    expect(slot()).toHaveAttribute('role', 'alert');
    expect(slot()).toBeEmptyDOMElement();
    rerender(<Step message={c['passcode.wrong'].replace('{n}', '3')} messageKey={1} invalid />);
    await screen.findByText("That passcode isn't right. 3 tries left.");
    expect(slot()).toContainElement(screen.getByText("That passcode isn't right. 3 tries left."));
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveClass('border-error-strong');
    expect(field()).toHaveAccessibleDescription(
      `${c['passcode.hint']} That passcode isn't right. 3 tries left.`,
    );
  });

  it('the same words twice are cleared and set again (announced again)', async () => {
    const { rerender } = render(<Step message={c['passcode.invalid']} messageKey={1} />);
    await screen.findByText(c['passcode.invalid']);
    const seen: string[] = [];
    const observer = new MutationObserver(() => seen.push(slot().textContent ?? ''));
    observer.observe(slot(), { childList: true, subtree: true, characterData: true });
    rerender(<Step message={c['passcode.invalid']} messageKey={2} />);
    await waitFor(() => expect(seen).toContain(c['passcode.invalid']));
    observer.disconnect();
    expect(seen[0]).toBe('');
  });

  it('the same words twice are written again even when the frame callback runs before React renders the clear', async () => {
    const { rerender } = render(<Step message={c['passcode.invalid']} messageKey={1} />);
    await screen.findByText(c['passcode.invalid']);
    // A browser can run the frame callback before the scheduler renders the clear; a microtask does the same here.
    const raf = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => (queueMicrotask(() => cb(0)), 1));
    const writes: string[] = [];
    const observer = new MutationObserver(() => {
      const t = slot().textContent ?? '';
      if (t) writes.push(t);
    });
    observer.observe(slot(), { childList: true, subtree: true, characterData: true });
    rerender(<Step message={c['passcode.invalid']} messageKey={2} />);
    await waitFor(() => expect(writes).toEqual([c['passcode.invalid']]));
    rerender(<Step message={c['passcode.invalid']} messageKey={3} />);
    await waitFor(() => expect(writes).toHaveLength(2));
    observer.disconnect();
    raf.mockRestore();
  });

  it('"entry not at fault" (T0-13, T0-14): same message look, default edge, no aria-invalid, entry kept', async () => {
    render(<Step initial="482915" message={c['passcode.offline']} messageKey={1} />);
    await screen.findByText(c['passcode.offline']);
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(field()).not.toHaveClass('border-error-strong');
    expect(field()).toHaveClass('border-border-control');
    expect(field()).toHaveValue('482915');
    expect(
      screen.getByText(c['passcode.offline']).closest('p')!.querySelector('[data-icon="circle-x"]'),
    ).not.toBeNull();
  });

  it('moves focus to the field once the message is set when the tap was on the button, not when Enter was used', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Step />);
    await user.click(screen.getByRole('button', { name: 'Show orders' }));
    expect(screen.getByRole('button', { name: 'Show orders' })).toHaveFocus();
    rerender(<Step message={c['passcode.invalid']} messageKey={1} />);
    await screen.findByText(c['passcode.invalid']);
    expect(field()).toHaveFocus();
    // Focus already in the field stays (nothing re-focuses it).
    const focus = vi.spyOn(field(), 'focus');
    rerender(<Step message={c['passcode.failed']} messageKey={2} />);
    await screen.findByText(c['passcode.failed']);
    expect(focus).not.toHaveBeenCalled();
  });
});

describe('PasscodeStep (patterns.md §20)', () => {
  it('below the tablet width the step is one column that can shrink; the 12 columns start at tablet-min (large text must not overflow, QA issue 1)', () => {
    const { container } = render(<Step />);
    const grid = container.querySelector('[data-part="start-grid"]')!;
    expect(grid.className).toContain('grid-single-column');
    expect(grid.className).toContain('tablet-min:grid-cols-layout-tablet-columns');
    expect(grid.className).not.toMatch(/(^|\s)grid-cols-layout-tablet-columns/);
    expect(grid.className).not.toMatch(/(^|\s)gap-x-layout-grid-gap/);
    expect(container.querySelector('main')!.className).toContain('grid-single-column');
    expect(container.querySelector('form')!.className).toContain('grid-single-column');
  });

  it('T0-4: heading, body, label, hint, field with focus, toggle, one primary; empty slots; no banner', async () => {
    render(<Step />);
    expect(screen.getByRole('heading', { level: 1, name: 'Barista passcode' })).toBeInTheDocument();
    expect(screen.getByText(c['passcode.body'])).toBeInTheDocument();
    expect(field()).toHaveFocus();
    const primary = screen.getByRole('button', { name: 'Show orders' });
    expect(primary).toHaveAttribute('type', 'submit');
    expect(primary).toHaveAttribute('data-variant', 'primary');
    expect(document.querySelectorAll('[data-variant="primary"]')).toHaveLength(1);
    expect(slot()).toBeEmptyDOMElement();
    expect(statusSlot()).toHaveAttribute('role', 'status');
    expect(statusSlot()).toBeEmptyDOMElement();
    expect(document.querySelector('[data-part="banner"]')).toBeNull();
    // Order in the page: heading, label, hint, field row, slot, status slot, button.
    const order = [
      document.querySelector('h1'),
      document.querySelector('label'),
      document.querySelector('[id$="-hint"]'),
      document.querySelector('[data-part="field-row"]'),
      slot(),
      statusSlot(),
      primary,
    ];
    for (let i = 1; i < order.length; i++)
      expect(
        order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    await expectNoAxeViolations(document.body);
  });

  it('T0-5: a focused Warning banner above the heading with the four lines, no role, no name; the field is next', async () => {
    const user = userEvent.setup();
    render(<Step signedOut />);
    const banner = document.querySelector<HTMLElement>('[data-part="banner"]')!;
    expect(banner).toHaveFocus();
    expect(banner).toHaveAttribute('data-tone', 'warning');
    expect(banner).toHaveAttribute('tabindex', '-1');
    expect(banner).not.toHaveAttribute('role');
    expect(banner).not.toHaveAttribute('aria-label');
    expect(banner).not.toHaveAttribute('aria-labelledby');
    for (const key of [
      'passcode.signed_out.title',
      'passcode.signed_out.body',
      'passcode.signed_out.check',
      'passcode.signed_out.paused',
    ] as const)
      expect(banner).toHaveTextContent(c[key]);
    expect(
      banner.compareDocumentPosition(screen.getByRole('heading', { level: 1 })) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    await user.tab();
    expect(field()).toHaveFocus();
    await expectNoAxeViolations(document.body);
  });

  it('T0-8 checking: the button keeps its name and says Checking…, field read-only, toggle still usable, repeat taps ignored', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Step initial="482915" checking onSubmit={onSubmit} />);
    const button = screen.getByRole('button', { name: /Show orders/ });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAccessibleName('Show ordersChecking…');
    expect(field()).toHaveAttribute('readonly');
    expect(field()).toHaveAttribute('aria-disabled', 'true');
    expect(field()).toHaveValue('482915');
    await user.click(button);
    await user.type(field(), '{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Show passcode' }));
    expect(field()).toHaveAttribute('type', 'text');
  });

  it('submits on the button and on Enter, and never validates by itself (no native pop-up)', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Step initial="abc" onSubmit={onSubmit} />);
    await user.click(screen.getByRole('button', { name: 'Show orders' }));
    await user.type(field(), '{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('form')).toHaveAttribute('novalidate');
  });

  describe('lockout', () => {
    const endsAt = 100_000;
    it('T0-10 inline: message in the alert slot, countdown beside it (not inside), field and button blocked with the reason', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(
        <Step
          onSubmit={onSubmit}
          lockout={{ endsAt, now: endsAt - 57_000, presentation: 'inline' }}
          messageKey={1}
        />,
      );
      const reason = await screen.findByText(lockedText);
      expect(slot()).toContainElement(reason);
      const timer = screen.getByRole('timer');
      expect(timer).toHaveTextContent('Try again in 57 s.');
      expect(slot()).not.toContainElement(timer);
      expect(timer).toHaveAttribute('aria-live', 'off');
      const button = screen.getByRole('button', { name: 'Show orders' });
      expect(field()).toHaveAttribute('aria-disabled', 'true');
      expect(field()).toHaveAttribute('readonly');
      expect(field()).not.toHaveAttribute('aria-invalid');
      expect(field()).toHaveAccessibleDescription(`${c['passcode.hint']} ${lockedText}`);
      expect(field()).not.toHaveAccessibleDescription(expect.stringContaining('57'));
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAccessibleDescription(lockedText);
      expect(field()).toHaveFocus(); // focus stays where the barista is working
      await user.click(button);
      expect(onSubmit).not.toHaveBeenCalled();
      // Show passcode still works and is not blocked.
      const toggle = screen.getByRole('button', { name: 'Show passcode' });
      expect(toggle).not.toHaveAttribute('aria-disabled');
      await user.click(toggle);
      expect(toggle).toHaveFocus();
      expect(document.querySelectorAll('[data-part="banner"]')).toHaveLength(0);
      await expectNoAxeViolations(document.body);
    });

    it('T0-11 banner: a focused Error banner above the heading holds the message and the countdown; the slot stays empty', async () => {
      const user = userEvent.setup();
      render(<Step lockout={{ endsAt, now: endsAt - 38_000, presentation: 'banner' }} />);
      const banner = document.querySelector<HTMLElement>('[data-part="banner"]')!;
      expect(banner).toHaveFocus();
      expect(banner).toHaveAttribute('data-tone', 'error');
      expect(banner).not.toHaveAttribute('role');
      expect(banner).toHaveTextContent(lockedText);
      expect(banner).toContainElement(screen.getByRole('timer'));
      expect(screen.getByRole('timer')).toHaveTextContent('Try again in 38 s.');
      expect(slot()).toBeEmptyDOMElement();
      expect(field()).toHaveAccessibleDescription(`${c['passcode.hint']} ${lockedText}`);
      expect(screen.getByRole('button', { name: 'Show orders' })).toHaveAccessibleDescription(
        lockedText,
      );
      await user.tab();
      expect(field()).toHaveFocus(); // the next Tab reaches the blocked field
      await expectNoAxeViolations(document.body);
    });

    it('T0-11 ends: the banner is removed and focus moves to the usable field; T0-12 is polite and pulls nothing', async () => {
      const { rerender } = render(
        <Step lockout={{ endsAt, now: endsAt - 1000, presentation: 'banner' }} />,
      );
      expect(document.querySelector('[data-part="banner"]')).toHaveFocus();
      rerender(<Step unlocked />);
      expect(document.querySelector('[data-tone="error"]')).toBeNull();
      expect(field()).toHaveFocus();
      expect(field()).not.toHaveAttribute('aria-disabled');
      expect(field()).not.toHaveAttribute('readonly');
      const status = statusSlot();
      expect(status).toHaveAttribute('role', 'status');
      expect(status).toHaveTextContent(c['passcode.unlocked']);
      expect(status.querySelector('[role]')).toBeNull(); // not a second live element
      expect(screen.getByRole('button', { name: 'Show orders' })).not.toHaveAttribute(
        'aria-disabled',
      );
    });

    it('T0-10 ends: nothing was removed that had focus, so focus does not move (it stays on the toggle if it was there)', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <Step lockout={{ endsAt, now: endsAt - 1000, presentation: 'inline' }} />,
      );
      await screen.findByText(lockedText);
      await user.click(screen.getByRole('button', { name: 'Show passcode' }));
      rerender(<Step unlocked />);
      expect(screen.getByRole('button', { name: 'Hide passcode' })).toHaveFocus();
      expect(screen.queryByText(lockedText)).toBeNull();
      expect(screen.queryByRole('timer')).toBeNull();
    });

    it('T0-17 opened already locked: T0-5 holds focus; the lockout is static text outside the alert slot, still the description of the field and button', async () => {
      render(<Step signedOut lockout={{ endsAt, now: endsAt - 40_000, presentation: 'static' }} />);
      const banner = document.querySelector<HTMLElement>('[data-tone="warning"]')!;
      expect(banner).toHaveFocus();
      expect(document.querySelectorAll('[data-tone="error"]')).toHaveLength(0);
      const text = screen.getByText(lockedText);
      expect(text.closest('[data-part="static-lockout"]')).not.toBeNull();
      expect(slot()).toBeEmptyDOMElement(); // nothing announced a second time
      expect(text.closest('[role]')).toBeNull();
      expect(field()).toHaveAccessibleDescription(`${c['passcode.hint']} ${lockedText}`);
      expect(screen.getByRole('button', { name: 'Show orders' })).toHaveAccessibleDescription(
        lockedText,
      );
      expect(screen.getByRole('timer')).toHaveTextContent('Try again in 40 s.');
      await expectNoAxeViolations(document.body);
    });

    it('T0-17 started on screen: the lockout goes into the alert slot once, under the signed-out banner', async () => {
      render(
        <Step
          signedOut
          lockout={{ endsAt, now: endsAt - 60_000, presentation: 'inline' }}
          messageKey={3}
        />,
      );
      const text = await screen.findByText(lockedText);
      expect(slot()).toContainElement(text);
      expect(document.querySelectorAll('[data-part="banner"]')).toHaveLength(1);
      expect(field()).toHaveFocus();
    });
  });

  it('T0-12: the status slot holds one Info line, polite, no Close, no auto-clear', () => {
    render(<Step unlocked />);
    expect(statusSlot()).toHaveTextContent('You can try again now.');
    expect(statusSlot().querySelector('button')).toBeNull();
  });

  it('T0-2 and T0-3: the block shows after the loading delay; the offline banner at once, as T1-2', async () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(<PasscodeWaiting />);
      expect(screen.queryByText('Getting ready…')).toBeNull();
      expect(screen.queryByRole('heading')).toBeNull();
      act(() => void vi.advanceTimersByTime(400));
      expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument();
      expect(screen.getByText('Getting ready…')).toBeInTheDocument();
      expect(screen.queryByRole('button')).toBeNull();
      expect(screen.queryByRole('textbox')).toBeNull();
      rerender(<PasscodeWaiting offline />);
      const banner = document.querySelector('[data-tone="offline"]')!;
      expect(banner).toHaveAttribute('role', 'status');
      expect(banner).toHaveTextContent("Can't load orders. The tablet is offline.");
      expect(banner).toHaveTextContent(
        "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.",
      );
      expect(banner.querySelector('button')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('WaitCountdown (components.md §13, "Seconds, wait")', () => {
  it('"Try again in {s} s.", whole seconds rounded up, role timer, text only', () => {
    const { rerender } = render(<WaitCountdown endsAt={60_000} now={0} />);
    expect(screen.getByRole('timer')).toHaveTextContent('Try again in 60 s.');
    rerender(<WaitCountdown endsAt={60_000} now={59_100} />);
    expect(screen.getByRole('timer')).toHaveTextContent('Try again in 1 s.');
    rerender(<WaitCountdown endsAt={60_000} now={61_000} />);
    expect(screen.getByRole('timer')).toHaveTextContent('Try again in 0 s.');
    expect(document.querySelector('[data-part="countdown"]')).toBeNull(); // no bar
  });
});

describe('TextInput without secret entry is unchanged', () => {
  it('has no slot and no row unless asked', () => {
    render(<TextInput label="Your first name" />);
    expect(document.querySelector('[data-part="message-slot"]')).toBeNull();
    expect(document.querySelector('[data-part="field-row"]')).toBeNull();
  });
});
