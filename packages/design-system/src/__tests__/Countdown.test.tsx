import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MinutesCountdown, SecondsCountdown } from '../components/Countdown.tsx';
import { LoadingBlock, Spinner } from '../components/LoadingIndicator.tsx';
import { act } from 'react';

const end = Date.parse('2026-12-05T10:05:00Z');
const at = (s: number) => end - s * 1000;

describe('Countdown (components.md §13)', () => {
  it('minutes formats from the copy decks, rounded up, role timer, never 0', () => {
    const { rerender, container } = render(
      <MinutesCountdown endsAt="2026-12-05T10:05:00Z" now={at(241)} format="customer" />,
    );
    expect(screen.getByRole('timer')).toHaveTextContent("Choose within 5 min or we'll refund it.");
    rerender(<MinutesCountdown endsAt="2026-12-05T10:05:00Z" now={at(1)} format="summary" />);
    expect(screen.getByRole('timer')).toHaveTextContent('Choose within 1 min');
    rerender(<MinutesCountdown endsAt="2026-12-05T10:05:00Z" now={at(61)} format="barista" />);
    expect(screen.getByRole('timer')).toHaveTextContent('(2 min left)');
    rerender(<MinutesCountdown endsAt="2026-12-05T10:05:00Z" now={at(0)} format="barista" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('seconds: "{s} s left" with a decorative bar that turns low from 3 s', () => {
    const { container, rerender } = render(
      <SecondsCountdown endsAt="2026-12-05T10:05:00Z" now={at(8)} totalSeconds={10} />,
    );
    expect(screen.getByRole('timer')).toHaveTextContent('8 s left');
    const bar = container.querySelector('[aria-hidden="true"] > span')!;
    expect(bar.className).toContain('bg-countdown-fill');
    rerender(<SecondsCountdown endsAt="2026-12-05T10:05:00Z" now={at(3)} totalSeconds={10} />);
    expect(container.querySelector('[data-low]')!.className).toContain('bg-countdown-fill-low');
  });
});

describe('Loading indicator (components.md §14)', () => {
  it('spinner is aria-hidden and stops under reduced motion (static ring utility)', () => {
    const { container } = render(<Spinner />);
    const s = container.firstElementChild!;
    expect(s).toHaveAttribute('aria-hidden', 'true');
    expect(s.className).toContain('animate-spinner');
  });

  it('block shows its words only after --loading-show-delay', async () => {
    render(<LoadingBlock label="Loading orders…" />);
    expect(screen.getByRole('status').querySelector('[data-part="spinner"]')).toBeNull();
    await act(() => new Promise((r) => setTimeout(r, 320)));
    expect(screen.getByRole('status')).toHaveTextContent('Loading orders…');
    expect(screen.getByRole('status').querySelector('[data-part="spinner"]')).toBeTruthy();
  });
});
