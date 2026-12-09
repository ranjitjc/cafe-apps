import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CueTag, FlagTag, ItemStateTag, StatusBadge } from '../components/Tags.tsx';
import { expectNoAxeViolations } from '../test-utils/index.ts';

describe('Status badge, flag, item-state and cue tags (components.md §7, §8)', () => {
  it.each([
    ['received', 'Received', 'inbox', 'bg-status-received'],
    ['being_made', 'Being made', 'coffee', 'bg-status-being-made'],
    ['ready', 'Ready', 'bell-ring', 'bg-status-ready'],
    ['picked_up', 'Picked up', 'circle-check', 'bg-status-picked-up'],
    ['cancelled', 'Canceled', 'circle-x', 'bg-status-cancelled'],
  ] as const)('badge %s: label, icon and fill (never color alone)', (status, label, icon, fill) => {
    const { container } = render(<StatusBadge status={status} />);
    const badge = container.querySelector('[data-part="status-badge"]')!;
    expect(badge).toHaveTextContent(label);
    expect(badge).toHaveAttribute('data-status', status);
    expect(badge.className).toContain(fill);
    expect(badge.querySelector(`[data-icon="${icon}"]`)).toHaveAttribute('aria-hidden', 'true');
  });

  it('badges and tags wrap inside their box: min-height boxes, never nowrap', () => {
    const { container } = render(
      <>
        <StatusBadge status="being_made" />
        <FlagTag flag="running_late" />
        <ItemStateTag state="item_refunded" />
        <CueTag cue="change" />
      </>,
    );
    for (const el of container.querySelectorAll('[data-part]')) {
      if (
        !['status-badge', 'flag-tag', 'item-state-tag', 'cue-tag'].includes(
          el.getAttribute('data-part')!,
        )
      )
        continue;
      expect(el.className).toMatch(/badge-box|tag-box/);
      expect(el.className).not.toMatch(/nowrap|truncate|(^|\s)h-/);
    }
  });

  it('the label wraps at word boundaries only: it carries badge-text (flex basis = longest word), and the box wraps its icon and label', () => {
    const { container } = render(
      <>
        <StatusBadge status="received" />
        <FlagTag flag="running_late" />
        <ItemStateTag state="unavailable" />
        <CueTag cue="arrival" />
      </>,
    );
    const boxes = container.querySelectorAll(
      '[data-part="status-badge"], [data-part="flag-tag"], [data-part="item-state-tag"], [data-part="cue-tag"]',
    );
    expect(boxes).toHaveLength(4);
    for (const el of boxes) expect(el.lastElementChild).toHaveClass('badge-text');
  });

  it.each([
    ['swap_or_refund_needed', 'Swap or refund needed', 'triangle-exclamation-point'],
    ['running_late', 'Running late', 'clock'],
    ['pickup_overdue', 'Pickup overdue', 'hourglass'],
  ] as const)('flag %s', (flag, label, icon) => {
    const { container } = render(<FlagTag flag={flag} />);
    expect(container).toHaveTextContent(label);
    expect(container.querySelector(`[data-icon="${icon}"]`)).toBeTruthy();
  });

  it('item-state tags; nothing for normal; never "Refunded" alone', () => {
    const { container, rerender } = render(<ItemStateTag state="normal" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<ItemStateTag state="unavailable" />);
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    rerender(<ItemStateTag state="swapped" />);
    expect(screen.getByText('Swapped')).toBeInTheDocument();
    rerender(<ItemStateTag state="item_refunded" />);
    expect(screen.getByText('Item refunded')).toBeInTheDocument();
  });

  it.each([
    ['arrival', 'Just in', 'sparkles'],
    ['start_by', 'Time to start', 'alarm-clock'],
    ['change', 'Check this order', 'eye'],
  ] as const)('cue %s', (cue, text, icon) => {
    const { container } = render(<CueTag cue={cue} />);
    expect(container).toHaveTextContent(text);
    expect(container.querySelector(`[data-icon="${icon}"]`)).toBeTruthy();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <p>
        <StatusBadge status="ready" /> <FlagTag flag="pickup_overdue" />{' '}
        <ItemStateTag state="swapped" /> <CueTag cue="arrival" />
      </p>,
    );
    await expectNoAxeViolations(container);
  });
});
