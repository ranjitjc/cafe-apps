import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CollapsibleGroup } from '../patterns/CollapsibleGroup.tsx';
import { EmptyState } from '../patterns/EmptyState.tsx';
import { Clock, PhonePage, TabletPage } from '../patterns/PageLayout.tsx';
import { StartScreen } from '../patterns/StartScreen.tsx';
import { fillTime } from '../components/TimeText.tsx';
import { useFormat } from '../provider.tsx';
import { expectNoAxeViolations, renderWithProviders } from '../test-utils/index.ts';

describe('Page layouts (patterns.md §1)', () => {
  it('phone: header and main landmarks, sticky strip, bottom bar; sticky offsets written for scroll padding', () => {
    render(
      <PhonePage
        header={<h1>Menu</h1>}
        banners={<p>banner</p>}
        bottomBar={<button type="button">Cart</button>}
      >
        <p>content</p>
      </PhonePage>,
    );
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('content');
    expect(document.querySelector('[data-part="sticky-top"]')!.className).toContain('sticky');
    expect(document.querySelector('[data-part="bottom-bar"]')!.className).toContain('sticky');
    expect(document.documentElement.style.getPropertyValue('--sticky-top-offset')).toMatch(/px$/);
    expect(document.documentElement.style.getPropertyValue('--sticky-bottom-offset')).toMatch(
      /px$/,
    );
  });

  it('tablet: one <h1>, header items and the clock', async () => {
    const { container } = render(
      <TabletPage
        heading="Orders"
        clock={<Clock time={'10:05\u202FAM'} />}
        headerItems={<a href="/m">Menu</a>}
      >
        <p>board</p>
      </TabletPage>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument();
    expect(container.querySelector('[data-part="clock"]')).toHaveTextContent('10:05 AM');
    await expectNoAxeViolations(container);
  });

  it('tablet header (0.6.0): sticky surface bar; leading slot, h1, clock, spacer, trailing items; banners on the bar', () => {
    const { container } = render(
      <TabletPage
        leading={<a href="/">Close</a>}
        heading="Order 42, Sam"
        headingId="t2-h"
        headingFocusable
        clock={<Clock time={'10:05\u202FAM'} />}
        headerItems={<a href="/m">Menu</a>}
        banners={<div role="status">Offline</div>}
      >
        <p>board</p>
      </TabletPage>,
    );
    const bar = container.querySelector('[data-part="sticky-top"]')!;
    for (const c of [
      'sticky',
      'top-0',
      'z-banner',
      'bg-surface',
      'border-b-base',
      'border-border-subtle',
    ])
      expect(bar.className).toContain(c);
    const header = bar.querySelector('header')!;
    for (const c of ['flex-wrap', 'items-center', 'gap-target-gap', 'py-3', 'px-page-margin'])
      expect(header.className).toContain(c);
    // Order: leading, h1, clock, spacer, trailing items.
    expect([...header.children].map((c) => c.getAttribute('data-part') ?? c.tagName)).toEqual([
      'header-leading',
      'H1',
      'clock',
      'header-spacer',
      'header-items',
    ]);
    // Leading slot first in focus order, then the heading.
    expect(screen.getAllByRole('link')[0]).toHaveTextContent('Close');
    const h1 = screen.getByRole('heading', { level: 1, name: 'Order 42, Sam' });
    expect(h1).toHaveAttribute('id', 't2-h');
    expect(h1).toHaveAttribute('tabindex', '-1');
    expect(h1.className).toContain('focus-ring-programmatic');
    expect(header.querySelector('[data-part="header-spacer"]')!.className).toContain('flex-1');
    // The clock's time stays on one line.
    expect(header.querySelector('[data-part="clock"] [data-part="time"]')).toHaveClass(
      'whitespace-nowrap',
    );
    // Banners sit on the bar, under the header row.
    const banners = bar.querySelector('[data-part="page-banners"]')!;
    expect(banners.previousElementSibling).toBe(header);
    for (const c of ['gap-3', 'px-page-margin', 'pb-3']) expect(banners.className).toContain(c);
  });

  it('tablet heading takes a ref; without headingFocusable it has no tabindex (T1)', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(
      <TabletPage heading="Orders" headingRef={ref}>
        <p>board</p>
      </TabletPage>,
    );
    expect(ref.current).toBe(screen.getByRole('heading', { level: 1, name: 'Orders' }));
    expect(ref.current).not.toHaveAttribute('tabindex');
    expect(document.querySelector('[data-part="header-leading"]')).toBeNull();
    expect(document.querySelector('[data-part="header-items"]')).toBeNull();
  });
});

describe('Empty state (patterns.md §3)', () => {
  it('title, one line and at most one action', async () => {
    const { container } = render(
      <EmptyState
        title="Your cart is empty."
        body="Add something from the menu to get started."
        action={<a href="/">Back to menu</a>}
      />,
    );
    expect(container).toHaveTextContent('Your cart is empty.');
    expect(container.querySelector('[data-part="empty-state"]')!.className).toContain('pt-7');
    await expectNoAxeViolations(container);
  });
});

function Later() {
  const [open, setOpen] = useState(false);
  return (
    <CollapsibleGroup
      label="Later today (2)"
      expanded={open}
      onToggle={() => setOpen((o) => !o)}
      summary={fillTime('Next start by {time}', { time: '11:20\u202FAM' })}
      cue={<span data-testid="cue">Check this order</span>}
    >
      <p>cards</p>
    </CollapsibleGroup>
  );
}

describe('Collapsible group (patterns.md §16)', () => {
  it('collapsed on load; aria-expanded toggles; the list is hidden, not just visually; focus stays', async () => {
    render(<Later />);
    const button = screen.getByRole('button', { name: 'Later today (2)' });
    expect(button.closest('h2')).toBeTruthy();
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('cards').parentElement).toHaveAttribute('hidden');
    const summary = document.querySelector('[data-part="group-summary"]')!;
    expect(summary).toBeVisible();
    expect(summary).toHaveTextContent('Next start by 11:20 AM');
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveFocus();
    expect(screen.getByText('cards').parentElement).not.toHaveAttribute('hidden');
    await expectNoAxeViolations(document.body);
  });
});

describe('Collapsible group head (patterns.md §16, 0.6.0)', () => {
  it('"Next start by" is a <p> after the <h2>, in one wrapping row with the cue tag', () => {
    render(<Later />);
    const h2 = screen.getByRole('heading', { level: 2, name: 'Later today (2)' });
    const row = h2.parentElement!;
    expect(row).toHaveAttribute('data-part', 'group-head');
    for (const c of ['flex-wrap', 'items-center', 'gap-y-2', 'gap-x-target-gap'])
      expect(row.className).toContain(c);
    const summary = h2.nextElementSibling!;
    expect(summary.tagName).toBe('P');
    expect(summary).toHaveAttribute('data-part', 'group-summary');
    expect(summary.nextElementSibling).toBe(screen.getByTestId('cue'));
    // Only the time is kept whole.
    expect(summary.querySelector('[data-part="time"]')!.textContent).toBe('11:20\u202FAM');
    expect(summary.className).not.toContain('whitespace-nowrap');
  });

  it('toggleRef reaches the show and hide button (focus rule 5, step 3)', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <CollapsibleGroup
        label="Later today (1)"
        expanded={false}
        onToggle={() => {}}
        toggleRef={ref}
      >
        <p>cards</p>
      </CollapsibleGroup>,
    );
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Later today (1)' }));
  });
});

describe('Times on one line (components.md §8, 0.5.0)', () => {
  it('fillTime wraps only the time value; the text equals fill()', () => {
    const { container } = render(
      <p>{fillTime('Now ready around {time}.', { time: '12:45\u202FPM' })}</p>,
    );
    const p = container.querySelector('p')!;
    expect(p.textContent).toBe('Now ready around 12:45\u202FPM.');
    expect(p.className).not.toContain('whitespace-nowrap');
    const time = p.querySelector('[data-part="time"]')!;
    expect(time.textContent).toBe('12:45\u202FPM');
    expect(time).toHaveClass('whitespace-nowrap');
  });

  it('fillTime fills other values, passes through templates with no time, and needs the time', () => {
    const { container } = render(
      <p>{fillTime('Order {n}: ready {time}', { n: 42, time: '9:05\u202FAM' })}</p>,
    );
    expect(container.textContent).toBe('Order 42: ready 9:05\u202FAM');
    expect(fillTime('Order {n}', { n: 4 })).toBe('Order 4');
    expect(() => fillTime('At {time}', {})).toThrow(/Missing value/);
  });

  it('test utils format like the apps: en-US, 12-hour, U+202F before AM/PM, US dollars', () => {
    function Probe() {
      const f = useFormat();
      return (
        <p>
          {f.time('2026-12-05T07:30:00.000Z')}|{f.time('2026-12-05T14:05:00.000Z')}|
          {f.money(102000)}|{f.money(460)}
        </p>
      );
    }
    const { container } = renderWithProviders(<Probe />);
    expect(container.textContent).toBe('7:30\u202FAM|2:05\u202FPM|$1,020.00|$4.60');
  });
});

describe('Start screen (patterns.md §17)', () => {
  it('<h1> "Orders", body, one primary "Show orders" with focus', async () => {
    const onStart = vi.fn();
    renderWithProviders(<StartScreen onStart={onStart} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument();
    expect(
      screen.getByText('Tap Show orders so the tablet can play order sounds.'),
    ).toBeInTheDocument();
    const b = screen.getByRole('button', { name: 'Show orders' });
    expect(b).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onStart).toHaveBeenCalled();
  });

  it('lays the block out on the tablet 12-column grid, columns 5 to 8, centered vertically (0.3.2)', async () => {
    renderWithProviders(<StartScreen onStart={() => {}} />);
    const main = screen.getByRole('main');
    expect(main.className.split(' ')).toEqual(
      expect.arrayContaining(['grid', 'min-h-viewport', 'content-center', 'px-page-margin']),
    );
    expect(main.className).not.toMatch(/max-w-layout-content-max-width|pt-7/);
    const grid = main.querySelector('[data-part="start-grid"]')!;
    expect(grid.className.split(' ')).toEqual(
      expect.arrayContaining(['grid', 'grid-cols-layout-tablet-columns', 'gap-x-layout-grid-gap']),
    );
    const block = grid.querySelector('[data-part="start-block"]')!;
    expect(block.className.split(' ')).toEqual(
      expect.arrayContaining(['col-start-5', 'col-span-4']),
    );
    expect(block).toContainElement(screen.getByRole('button', { name: 'Show orders' }));
    await expectNoAxeViolations(document.body);
  });
});
