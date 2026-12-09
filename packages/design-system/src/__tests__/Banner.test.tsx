import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Banner, bannerAnnounceMode, type BannerTone } from '../components/Banner.tsx';
import { Button } from '../components/Button.tsx';
import { expectNoAxeViolations } from '../test-utils/index.ts';

const tones: [BannerTone, string, 'status' | 'alert'][] = [
  ['info', 'info', 'status'],
  ['closed', 'door-closed', 'status'],
  ['success', 'circle-check', 'status'],
  ['warning', 'triangle-exclamation-point', 'alert'],
  ['sound_off', 'volume-x', 'status'],
  ['error', 'circle-x', 'alert'],
  ['offline', 'cloud-off', 'status'],
  ['paused', 'pause', 'status'],
];

describe('Banner (components.md §9)', () => {
  it.each(tones)('%s tone: icon %s, role %s, accent edge', (tone, icon, role) => {
    render(<Banner tone={tone}>Message</Banner>);
    const b = screen.getByRole(role);
    expect(b).toHaveAttribute('data-tone', tone);
    expect(b.className).toContain('border-s-accent');
    expect(b.querySelector(`[data-icon="${icon}"]`)).toHaveAttribute('aria-hidden', 'true');
  });

  it('dismiss is a visible "Close" button named "Close message"', async () => {
    const onDismiss = vi.fn();
    render(
      <Banner tone="success" onDismiss={onDismiss}>
        Thanks, we'll make Flat white instead.
      </Banner>,
    );
    const close = screen.getByRole('button', { name: 'Close message' });
    expect(close).toHaveTextContent('Close');
    await userEvent.click(close);
    expect(onDismiss).toHaveBeenCalled();
  });

  it('per-item notices have no role; focused refusal banners take tabindex -1 and show a ring', () => {
    const { container, rerender } = render(
      <Banner tone="warning" announce="off">
        Notice
      </Banner>,
    );
    expect(container.firstElementChild).not.toHaveAttribute('role');
    rerender(
      <Banner tone="warning" announce="focus">
        Refused
      </Banner>,
    );
    expect(container.firstElementChild).toHaveAttribute('tabindex', '-1');
    expect(container.firstElementChild!.className).toContain('focus-ring-programmatic');
  });

  describe('How a banner is announced (§9, 0.6.2): one mode, never two', () => {
    const attrs = (el: Element) => ({
      role: el.getAttribute('role'),
      tabindex: el.getAttribute('tabindex'),
      live: el.getAttribute('aria-live'),
      label: el.getAttribute('aria-label'),
      labelledby: el.getAttribute('aria-labelledby'),
    });

    it('focus: tabindex -1 and a ring; no role, no aria-live, no accessible name', () => {
      const { container } = render(
        <Banner tone="error" announce="focus">
          Sorry, your change didn&apos;t go through.
        </Banner>,
      );
      const b = container.firstElementChild!;
      expect(attrs(b)).toEqual({
        role: null,
        tabindex: '-1',
        live: null,
        label: null,
        labelledby: null,
      });
      expect(b.className).toContain('focus-ring-programmatic');
      expect(b).toHaveAttribute('data-announce', 'focus');
      // Focus reads its text: it can take focus from script.
      (b as HTMLElement).focus();
      expect(b).toHaveFocus();
    });

    it.each([
      ['alert', 'alert'],
      ['status', 'status'],
    ] as const)('%s: role="%s", never focusable', (announce, role) => {
      const { container } = render(
        <Banner tone="error" announce={announce}>
          Couldn&apos;t update Order 42. Try again.
        </Banner>,
      );
      const b = container.firstElementChild!;
      expect(attrs(b)).toMatchObject({ role, tabindex: null });
      expect(b.className).not.toContain('focus-ring-programmatic');
    });

    it('off (silent): no role, no tabindex', () => {
      const { container } = render(
        <Banner tone="warning" announce="off">
          Notice
        </Banner>,
      );
      expect(attrs(container.firstElementChild!)).toMatchObject({ role: null, tabindex: null });
    });

    it('bannerAnnounceMode: defaults by tone; `announce` decides', () => {
      expect(bannerAnnounceMode('error', {})).toBe('alert');
      expect(bannerAnnounceMode('warning', {})).toBe('alert');
      expect(bannerAnnounceMode('info', {})).toBe('status');
      expect(bannerAnnounceMode('error', { announce: 'focus' })).toBe('focus');
      expect(bannerAnnounceMode('info', { announce: 'off' })).toBe('off');
    });

    it('a focused banner has no axe violations', async () => {
      const { container } = render(
        <Banner tone="warning" announce="focus">
          Some items in your cart changed.
        </Banner>,
      );
      await expectNoAxeViolations(container);
    });
  });

  it('offline banner on the page gets decorative subtle edges; extra lines and loading render', () => {
    const { container } = render(
      <Banner
        tone="offline"
        onPage
        loading
        lines={["Customers can't order ahead until the tablet is back online."]}
      >
        Reconnecting…
      </Banner>,
    );
    const b = container.firstElementChild!;
    expect(b.className).toContain('border-y-border-subtle');
    expect(b).toHaveTextContent("Customers can't order ahead until the tablet is back online.");
    expect(b.querySelector('[data-part="spinner"]')).toBeTruthy();
  });

  it('wraps: the box can wrap, the message group comes first and "Close" is a separate item after it (text at 200%, 320 px)', () => {
    render(
      <Banner tone="info" onDismiss={() => {}}>
        This order is saved on this phone. Open cafe.example again to find it.
      </Banner>,
    );
    const box = screen.getByText(/saved on this phone/).closest('[data-part="banner"]')!;
    expect(box.className).toContain('flex-wrap');
    const [group, close] = Array.from(box.children);
    // The message group claims the full row when "Close" does not fit beside it, so "Close" drops
    // under the message at the inline start; it keeps its own full-size button.
    expect(group!.className).toContain('row-leading');
    expect(group).toHaveTextContent('saved on this phone');
    expect(close).toBe(screen.getByRole('button', { name: 'Close message' }));
    expect(close!.className).toContain('button-box');
    expect(screen.getByRole('button', { name: 'Close message' })).toHaveTextContent('Close');
  });

  it('long words wrap inside the message (a host name never widens the banner)', () => {
    render(<Banner tone="info">Open 127.0.0.1:49327 again</Banner>);
    const column = screen.getByText(/127\.0\.0\.1/).parentElement!;
    expect(column.className).toContain('wrap-anywhere');
    expect(column.className).toContain('min-w-0');
  });

  it('keeps its announcement mode when it wraps (focus: no role; status: role)', () => {
    const { rerender } = render(
      <Banner tone="info" announce="focus" onDismiss={() => {}}>
        Message
      </Banner>,
    );
    expect(screen.queryByRole('status')).toBeNull();
    expect(document.querySelector('[data-part="banner"]')).toHaveAttribute('tabindex', '-1');
    rerender(
      <Banner tone="info" announce="status" onDismiss={() => {}}>
        Message
      </Banner>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('actions group: natural width, never below its longest word, wraps under the message (0.6.10)', () => {
    render(
      <Banner tone="error" actions={<Button>Try again</Button>} onDismiss={() => {}}>
        Message
      </Banner>,
    );
    const group = document.querySelector('[data-part="banner-actions"]')!;
    expect(group.className).toContain('banner-actions');
    expect(group.className).toContain('flex-wrap');
    expect(group.className).not.toMatch(/min-w-0|shrink-0|wrap-anywhere|overflow-hidden/);
    expect(group).toContainElement(screen.getByRole('button', { name: 'Try again' }));
    // The message column may keep wrap-anywhere (long host names); the buttons never do.
    for (const b of screen.getAllByRole('button'))
      expect(b.className).not.toContain('wrap-anywhere');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        {tones.map(([tone]) => (
          <Banner key={tone} tone={tone} actions={<button type="button">Try again</button>}>
            Message
          </Banner>
        ))}
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
