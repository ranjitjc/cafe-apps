import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Banner, bannerAnnounceMode, type BannerTone } from '../components/Banner.tsx';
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

  it('per-item notices have no role; focusable refusal banners take tabindex -1 and show a ring', () => {
    const { container, rerender } = render(
      <Banner tone="warning" live="off">
        Notice
      </Banner>,
    );
    expect(container.firstElementChild).not.toHaveAttribute('role');
    rerender(
      <Banner tone="warning" focusable>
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

    it('deprecated `focusable` with an alert still has no role (focused wins, never both)', () => {
      const { container, rerender } = render(
        <Banner tone="error" live="alert" focusable>
          Refused
        </Banner>,
      );
      const b = container.firstElementChild!;
      expect(b).not.toHaveAttribute('role');
      expect(b).not.toHaveAttribute('aria-live');
      expect(b).toHaveAttribute('tabindex', '-1');
      // Error tone defaults to alert; focusable still drops it.
      rerender(
        <Banner tone="error" focusable>
          Refused
        </Banner>,
      );
      expect(container.firstElementChild).not.toHaveAttribute('role');
      // `announce` decides over the deprecated props.
      rerender(
        <Banner tone="error" announce="alert" focusable>
          Refused
        </Banner>,
      );
      expect(container.firstElementChild).toHaveAttribute('role', 'alert');
      expect(container.firstElementChild).not.toHaveAttribute('tabindex');
    });

    it('bannerAnnounceMode: defaults by tone, then the deprecated props', () => {
      expect(bannerAnnounceMode('error', {})).toBe('alert');
      expect(bannerAnnounceMode('warning', {})).toBe('alert');
      expect(bannerAnnounceMode('info', {})).toBe('status');
      expect(bannerAnnounceMode('info', { live: 'off' })).toBe('off');
      expect(bannerAnnounceMode('info', { live: 'status', focusable: true })).toBe('focus');
      expect(bannerAnnounceMode('info', { announce: 'off', focusable: true })).toBe('off');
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
