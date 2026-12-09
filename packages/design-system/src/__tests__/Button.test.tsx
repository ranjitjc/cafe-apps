import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BlockedReason, Button, ButtonLink } from '../components/Button.tsx';
import { expectNoAxeViolations } from '../test-utils/index.ts';

describe('Button label wrapping: between words only (components.md §1, 0.6.10)', () => {
  const banned =
    /(?:^|\s)(?:wrap-anywhere|break-all|break-words|overflow-hidden|min-w-0|truncate)(?:\s|$)/;
  it.each(['primary', 'secondary', 'quiet', 'destructive'] as const)(
    '%s: box may grow, label wraps between words, never breaks a word first',
    (variant) => {
      render(
        <Button variant={variant} icon="x">
          Try again
        </Button>,
      );
      const b = screen.getByRole('button', { name: 'Try again' });
      expect(b.className).toContain('button-box');
      expect(b.className).not.toMatch(banned);
      expect(b.className).not.toMatch(/\b(?:h-|whitespace-nowrap)/);
      const label = b.querySelector('[data-part="button-label"]')!;
      expect(label.className).toContain('button-label');
      expect(label.className).not.toMatch(banned);
      // The icon aligns to the first line of the label.
      expect(b.querySelector('svg')!.getAttribute('class')).toContain('icon-first-line');
    },
  );

  it('the utilities carry the rule: min-content floor, break-word last resort, never anywhere', () => {
    const css = readFileSync(resolve(__dirname, '../styles/utilities.css'), 'utf8');
    const block = (name: string) => new RegExp(`@utility ${name} \\{([^}]*)\\}`).exec(css)![1]!;
    const box = block('button-box');
    expect(box).toContain('min-block-size: var(--control-height)');
    expect(box).toContain('min-inline-size: max(var(--target-min), min-content)');
    expect(box).toContain('max-inline-size: 100%');
    expect(box).toContain('white-space: normal');
    expect(box).toContain('flex: 0 1 auto');
    const label = block('button-label');
    expect(label).toContain('overflow-wrap: break-word');
    expect(label).toContain('text-align: center');
    for (const name of ['button-box', 'button-label', 'banner-actions']) {
      expect(block(name)).not.toMatch(/overflow-wrap:\s*anywhere|word-break:\s*break-all/);
    }
    const actions = block('banner-actions');
    expect(actions).toContain('flex: 0 1 auto');
    expect(actions).toContain('min-inline-size: min-content');
    expect(actions).toContain('max-inline-size: 100%');
    expect(actions).not.toMatch(/min-inline-size:\s*0|flex-shrink:\s*0/);
  });
});

describe('Button (components.md §1)', () => {
  it.each(['primary', 'secondary', 'quiet', 'destructive'] as const)(
    '%s variant is a real <button type="button"> with its token look',
    (variant) => {
      render(<Button variant={variant}>Start making</Button>);
      const b = screen.getByRole('button', { name: 'Start making' });
      expect(b).toHaveAttribute('type', 'button');
      expect(b).toHaveAttribute('data-variant', variant);
      const look = {
        primary: 'bg-action-primary',
        secondary: 'border-action-primary',
        quiet: 'text-action-primary',
        destructive: 'bg-action-destructive',
      }[variant];
      expect(b.className).toContain(look);
      expect(b.className).toContain('button-box');
      expect(b.className).toContain('focus-ring');
    },
  );

  it('activates with Enter and Space and a click', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Got it</Button>);
    const b = screen.getByRole('button');
    await userEvent.click(b);
    b.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('"can\'t be used": aria-disabled, still focusable, linked to its visible reason, activation does nothing', async () => {
    const onClick = vi.fn();
    render(
      <>
        <Button variant="primary" blocked describedBy="r1" onClick={onClick}>
          Mark ready
        </Button>
        <BlockedReason id="r1">Can't be used while the tablet is offline.</BlockedReason>
      </>,
    );
    const b = screen.getByRole('button', { name: 'Mark ready' });
    expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(b).not.toBeDisabled();
    expect(b).toHaveAccessibleDescription("Can't be used while the tablet is offline.");
    expect(b.className).toContain('bg-surface-disabled');
    await userEvent.tab();
    expect(b).toHaveFocus();
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading: spinner, the copy deck in-progress label, aria-disabled and repeat taps ignored', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" loading loadingLabel="Paying…" onClick={onClick}>
        Pay and place order
      </Button>,
    );
    const b = screen.getByRole('button', { name: 'Paying…' });
    expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(b.querySelector('[data-part="spinner"]')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading without an in-progress label keeps the label and adds the busy text for screen readers', () => {
    render(
      <Button variant="primary" loading busyText="Updating…" aria-label="Start making, Order 42">
        Start making
      </Button>,
    );
    const b = screen.getByRole('button', { name: 'Start making, Order 42' });
    expect(b).toHaveTextContent('Start making');
    expect(b).toHaveTextContent('Updating…');
  });

  it('pending (another action loading): ignores taps at once, grey only after --loading-show-delay', () => {
    vi.useFakeTimers();
    const onClick = vi.fn();
    render(
      <Button variant="primary" pending onClick={onClick}>
        Mark ready
      </Button>,
    );
    const b = screen.getByRole('button');
    expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(b.className).not.toContain('bg-surface-disabled');
    fireEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(b.className).toContain('bg-surface-disabled');
    vi.useRealTimers();
  });

  it('accessible name starts with the whole visible label ("{label}, {target}")', () => {
    render(<Button aria-label="Refund this item, Latte">Refund this item</Button>);
    const name = screen.getByRole('button').getAttribute('aria-label')!;
    expect(name.startsWith('Refund this item')).toBe(true);
  });

  it('has no axe violations in each state', async () => {
    const { container } = render(
      <div>
        <Button variant="primary">Start making</Button>
        <Button variant="secondary" blocked describedBy="why">
          Got it
        </Button>
        <BlockedReason id="why">Can't be used while the tablet is offline.</BlockedReason>
        <Button variant="destructive" loading loadingLabel="Cancelling…">
          Cancel order
        </Button>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});

describe('ButtonLink ("as link" option)', () => {
  it('is an <a href> with the secondary or quiet look', () => {
    render(<ButtonLink href="/menu">Back to menu</ButtonLink>);
    const a = screen.getByRole('link', { name: 'Back to menu' });
    expect(a).toHaveAttribute('href', '/menu');
    expect(a).toHaveAttribute('data-variant', 'secondary');
  });

  it('a blocked link has no href, role="link", aria-disabled and tabindex 0, with its reason', async () => {
    const onClick = vi.fn();
    render(
      <>
        <ButtonLink href="/swap" blocked describedBy="r" onClick={onClick}>
          Choose a swap
        </ButtonLink>
        <p id="r">You can choose a swap once you're back online.</p>
      </>,
    );
    const a = screen.getByRole('link', { name: 'Choose a swap' });
    expect(a).not.toHaveAttribute('href');
    expect(a).toHaveAttribute('aria-disabled', 'true');
    expect(a).toHaveAttribute('tabindex', '0');
    expect(a).toHaveAccessibleDescription("You can choose a swap once you're back online.");
    await userEvent.click(a);
    expect(onClick).not.toHaveBeenCalled();
    await expectNoAxeViolations(document.body);
  });
});
