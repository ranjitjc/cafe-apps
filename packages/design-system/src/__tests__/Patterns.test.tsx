import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CollapsibleGroup } from '../patterns/CollapsibleGroup.tsx';
import { EmptyState } from '../patterns/EmptyState.tsx';
import { Clock, PhonePage, TabletPage } from '../patterns/PageLayout.tsx';
import { StartScreen } from '../patterns/StartScreen.tsx';
import { expectNoAxeViolations, renderWithProviders } from '../test-utils/index.ts';

describe('Page layouts (patterns.md §1)', () => {
  it('phone: header and main landmarks, sticky strip, bottom bar; sticky offsets written for scroll padding', () => {
    render(
      <PhonePage
        header={<h1>Menu</h1>}
        banners={<p>banner</p>}
        bottomBar={<button type="button">Basket</button>}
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
      <TabletPage heading="Orders" headerItems={<Clock time="10:05" />}>
        <p>board</p>
      </TabletPage>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument();
    expect(container.querySelector('[data-part="clock"]')).toHaveTextContent('10:05');
    await expectNoAxeViolations(container);
  });
});

describe('Empty state (patterns.md §3)', () => {
  it('title, one line and at most one action', async () => {
    const { container } = render(
      <EmptyState
        title="Your basket is empty."
        body="Add something from the menu to get started."
        action={<a href="/">Back to menu</a>}
      />,
    );
    expect(container).toHaveTextContent('Your basket is empty.');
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
      summary="Next start by 11:20"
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
    expect(screen.getByText('Next start by 11:20')).toBeVisible();
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveFocus();
    expect(screen.getByText('cards').parentElement).not.toHaveAttribute('hidden');
    await expectNoAxeViolations(document.body);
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

  it('lays the block out on the tablet 12-column grid, columns 5 to 8, centred vertically (0.3.2)', async () => {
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
