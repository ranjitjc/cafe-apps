import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from '../components/Dialog.tsx';
import { useAnnounce } from '../components/LiveRegion.tsx';
import { useToast } from '../components/Toast.tsx';
import { expectNoAxeViolations, renderWithProviders } from '../test-utils/index.ts';

function CancelFlow({
  onConfirm = () => {},
  blocked,
}: {
  onConfirm?: () => void;
  blocked?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Cancel order
      </button>
      <Dialog
        open={open}
        title="Cancel order 42? We'll refund $10.80."
        variant="destructive"
        confirmLabel="Cancel order"
        dismissLabel="Keep order"
        onConfirm={onConfirm}
        onDismiss={() => setOpen(false)}
        confirmBlockedReason={blocked ?? null}
      />
    </div>
  );
}

describe('Dialog, confirm (components.md §10)', () => {
  it('destructive confirm: focus to the dismiss button, labelled by its title, background inert', async () => {
    renderWithProviders(<CancelFlow />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel order' }));
    const dialog = screen.getByRole('dialog', { name: "Cancel order 42? We'll refund $10.80." });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Keep order' })).toHaveFocus();
    expect(document.querySelector('[data-ds-live]')).not.toHaveAttribute('inert');
    const appRoot = document.body.firstElementChild!;
    expect(appRoot).toHaveAttribute('inert');
    await expectNoAxeViolations(dialog);
  });

  it('the tablet (inline) actions row wraps: a button drops to its own line before a word breaks (0.6.10)', () => {
    renderWithProviders(
      <Dialog
        open
        layout="inline"
        title="Cancel order 42? We'll refund $10.80."
        variant="destructive"
        confirmLabel="Cancel order"
        dismissLabel="Keep order"
        onConfirm={() => {}}
        onDismiss={() => {}}
      />,
    );
    const row = document.querySelector('[data-part="dialog-actions"]')!;
    expect(row.className).toContain('flex-wrap');
    expect(row.className).toContain('gap-target-gap');
    expect(row.className).not.toMatch(/overflow-hidden|flex-nowrap/);
    for (const b of row.querySelectorAll('button')) expect(b.className).toContain('button-box');
  });

  it('Escape dismisses and focus returns to the trigger; a scrim tap does not close', async () => {
    renderWithProviders(<CancelFlow />);
    const trigger = screen.getByRole('button', { name: 'Cancel order' });
    await userEvent.click(trigger);
    fireEvent.click(document.querySelector('[data-part="dialog-scrim"]')!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('traps focus inside', async () => {
    renderWithProviders(<CancelFlow />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel order' }));
    const keep = screen.getByRole('button', { name: 'Keep order' });
    const confirm = screen
      .getAllByRole('button', { name: 'Cancel order' })
      .find((b) => b.closest('[role="dialog"]'))!;
    expect(keep).toHaveFocus();
    await userEvent.tab();
    expect(confirm).toHaveFocus();
    await userEvent.tab();
    expect(keep).toHaveFocus();
  });

  it("confirm can't be used: aria-disabled with the reason; dismiss still works (P6-C7)", async () => {
    const onConfirm = vi.fn();
    renderWithProviders(
      <CancelFlow onConfirm={onConfirm} blocked="You can cancel once you're back online." />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cancel order' }));
    const confirm = screen
      .getAllByRole('button', { name: 'Cancel order' })
      .find((b) => b.closest('[role="dialog"]'))!;
    expect(confirm).toHaveAttribute('aria-disabled', 'true');
    expect(confirm).toHaveAccessibleDescription("You can cancel once you're back online.");
    await userEvent.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Keep order' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('inline layout (tablet T3): the blocked reason takes its own full line above the actions, at the end', () => {
    renderWithProviders(
      <Dialog
        open
        title="Mark Oat milk unavailable?"
        variant="confirm"
        confirmLabel="Mark unavailable"
        dismissLabel="Keep available"
        onConfirm={() => {}}
        onDismiss={() => {}}
        confirmBlockedReason="Can't be used while the tablet is offline."
        layout="inline"
      />,
    );
    const reason = screen.getByText("Can't be used while the tablet is offline.");
    expect(reason).toHaveAttribute('data-part', 'blocked-reason');
    expect(reason).toHaveClass('basis-full', 'text-end');
    // First in the actions row, so it sits above the buttons.
    expect(reason.parentElement!.firstElementChild).toBe(reason);
    expect(screen.getByRole('button', { name: 'Mark unavailable' })).toHaveAccessibleDescription(
      "Can't be used while the tablet is offline.",
    );
  });

  it('confirming: confirm loading, dismiss blocked, Escape ignored; primary confirm gets focus on open', async () => {
    const onDismiss = vi.fn();
    renderWithProviders(
      <Dialog
        open
        title="Mark Oat milk unavailable?"
        variant="confirm"
        confirmLabel="Mark unavailable"
        dismissLabel="Keep available"
        onConfirm={() => {}}
        onDismiss={onDismiss}
        confirming
        busyText="Updating…"
        layout="inline"
      />,
    );
    const confirm = screen.getByRole('button', { name: /Mark unavailable/ });
    expect(confirm).toHaveFocus();
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Keep available' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await userEvent.keyboard('{Escape}');
    expect(onDismiss).not.toHaveBeenCalled();
  });
});

function ToastTrigger({ action }: { action?: () => void }) {
  const toast = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        toast.show({
          message: "Oat milk is unavailable. Customers can't choose it.",
          ...(action
            ? {
                action: {
                  label: 'Make available',
                  ariaLabel: 'Make available, Oat milk',
                  onClick: action,
                },
              }
            : {}),
        })
      }
    >
      Show
    </button>
  );
}

describe('Toast (components.md §11)', () => {
  it('shows in a persistent status region, never steals focus, and goes after --toast-duration', () => {
    vi.useFakeTimers();
    renderWithProviders(<ToastTrigger />);
    const trigger = screen.getByRole('button', { name: 'Show' });
    trigger.focus();
    fireEvent.click(trigger);
    const region = document.querySelector('[data-part="toast-region"]')!;
    expect(region).toHaveAttribute('role', 'status');
    expect(region).toHaveTextContent("Oat milk is unavailable. Customers can't choose it.");
    expect(trigger).toHaveFocus();
    act(() => {
      vi.advanceTimersByTime(5999);
    });
    expect(region).toHaveTextContent('Oat milk');
    act(() => {
      vi.advanceTimersByTime(2);
    });
    expect(region).toBeEmptyDOMElement();
    vi.useRealTimers();
  });

  it('pauses while hovered; the action is named "{label}, {target}" and runs once', () => {
    vi.useFakeTimers();
    const action = vi.fn();
    renderWithProviders(<ToastTrigger action={action} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    const toast = document.querySelector('[data-part="toast"]')!;
    fireEvent.mouseEnter(toast);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(document.querySelector('[data-part="toast"]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Make available, Oat milk' }));
    expect(action).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-part="toast"]')).toBeNull();
    vi.useRealTimers();
  });
});

function Announcer() {
  const announce = useAnnounce();
  return (
    <>
      <button type="button" onClick={() => announce('Order 42, Being made.')}>
        polite
      </button>
      <button type="button" onClick={() => announce('Order 42, Ready.', 'assertive')}>
        urgent
      </button>
      <button
        type="button"
        onClick={() => {
          announce('Order 42, Canceled, Canceled by customer.');
          announce('Order 43, Received.');
        }}
      >
        batch
      </button>
    </>
  );
}

describe('Live region (components.md §12)', () => {
  it('polite and assertive regions exist from load; urgent goes to the assertive one (phone)', async () => {
    renderWithProviders(<Announcer />, { provider: { assertive: true } });
    expect(screen.getByTestId('live-polite')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByTestId('live-assertive')).toHaveAttribute('aria-live', 'assertive');
    await userEvent.click(screen.getByRole('button', { name: 'urgent' }));
    await act(() => new Promise((r) => setTimeout(r, 200)));
    expect(screen.getByTestId('live-assertive')).toHaveTextContent('Order 42, Ready.');
  });

  it('the tablet has only a polite region; messages together are batched into one', async () => {
    renderWithProviders(<Announcer />);
    expect(screen.queryByTestId('live-assertive')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'batch' }));
    await act(() => new Promise((r) => setTimeout(r, 200)));
    expect(screen.getByTestId('live-polite')).toHaveTextContent(
      'Order 42, Canceled, Canceled by customer. Order 43, Received.',
    );
  });
});
