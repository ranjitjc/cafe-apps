import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Card } from '../components/Card.tsx';
import { ItemRow, List, MenuEntryRow, NavigationRow } from '../components/ListRow.tsx';
import { expectNoAxeViolations } from '../test-utils/index.ts';

describe('Card (components.md §5)', () => {
  it('title is a real heading and labels the section; default is raised, flat has no shadow', () => {
    const { container, rerender } = render(
      <Card title="Your orders" titleId="t">
        Body
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Your orders' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Your orders' })).toBeInTheDocument();
    expect(container.firstElementChild!.className).toContain('shadow-raised');
    rerender(
      <Card title="Pickup" headingLevel={3} variant="flat">
        Body
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Pickup' })).toBeInTheDocument();
    expect(container.firstElementChild!.className).not.toContain('shadow-raised');
  });
});

describe('List row (components.md §6)', () => {
  it('navigation row: the whole row is one link with a chevron', () => {
    render(
      <List>
        <NavigationRow href="/item/latte" title="Latte" secondary="from £3.40" />
      </List>,
    );
    const link = screen.getByRole('link', { name: /Latte/ });
    expect(link).toHaveAttribute('href', '/item/latte');
    expect(link.querySelector('[data-icon="chevron-right"]')).toBeTruthy();
  });

  it('navigation row with a deck accessible name describes the rest of the row', () => {
    render(
      <List>
        <NavigationRow
          href="/order/1"
          title="Order 42"
          trailingText="View order"
          accessibleName="View order 42"
          itemKey="o1"
        >
          <span>Ready</span>
        </NavigationRow>
      </List>,
    );
    const link = screen.getByRole('link', { name: 'View order 42' });
    expect(link).toHaveAccessibleDescription(/Order 42.*Ready/);
  });

  it('unavailable navigation row: static, not a link, muted, with the tag read with the title', () => {
    render(
      <List>
        <NavigationRow href="/item/fw" title="Flat white" state="unavailable" trailing="£3.30" />
      </List>,
    );
    expect(screen.queryByRole('link')).toBeNull();
    const row = screen.getByRole('listitem');
    expect(row).toHaveTextContent('Flat white');
    expect(row).toHaveTextContent('Unavailable');
    expect(row.querySelector('[data-icon="chevron-right"]')).toBeNull();
  });

  it("navigation row that can't be used (P6-S5): no href, role link, aria-disabled, focusable, described by the list reason, no tag", async () => {
    const onClick = vi.fn();
    render(
      <>
        <p id="why">You can choose a swap once you're back online.</p>
        <List>
          <NavigationRow
            href="/x"
            title="Flat white"
            state="blocked"
            blockedReasonId="why"
            onClick={onClick}
          />
        </List>
      </>,
    );
    const row = screen.getByRole('link', { name: /Flat white/ });
    expect(row).not.toHaveAttribute('href');
    expect(row).toHaveAttribute('aria-disabled', 'true');
    expect(row).toHaveAttribute('tabindex', '0');
    expect(row).toHaveAccessibleDescription("You can choose a swap once you're back online.");
    expect(row).not.toHaveTextContent('Unavailable');
    await userEvent.click(row);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('item row: "{quantity} x {menu item}", tag after the name, options in menu order, price', () => {
    render(
      <List>
        <ItemRow
          quantity={2}
          name="Latte"
          options={['Regular', 'Oat milk']}
          price="£7.60"
          state="unavailable"
        />
      </List>,
    );
    const row = screen.getByRole('listitem');
    expect(row).toHaveTextContent(/^2 x LatteUnavailable/);
    expect(row).toHaveTextContent('Regular, Oat milk');
    expect(row).toHaveTextContent('£7.60');
  });

  it('item row keeps "Swapped from {old item}" in every later state and mutes Item refunded', () => {
    render(
      <List>
        <ItemRow quantity={1} name="Flat white" state="item_refunded" swappedFrom="Latte" />
      </List>,
    );
    expect(screen.getByText('Swapped from Latte')).toBeInTheDocument();
    expect(screen.getByText('1 x Flat white').className).toContain('text-text-muted');
  });

  it('item row "changed" state (tablet): accent edge and eye icon; basket option line', () => {
    const { container } = render(
      <List>
        <ItemRow quantity={1} name="Latte" state="swapped" changed unavailableOption="Oat milk" />
      </List>,
    );
    const li = container.querySelector('li')!;
    expect(li.className).toContain('border-s-accent');
    expect(li.querySelector('[data-icon="eye"]')).toBeTruthy();
    expect(li).toHaveTextContent("Oat milk isn't available right now.");
  });

  it('menu entry row: one secondary button, named "{label}, {target}", same place in both states', async () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <List>
        <MenuEntryRow name="Latte" kind="menu_item" available onToggle={onToggle}>
          <MenuEntryRow name="Oat milk" kind="option" available={false} onToggle={onToggle} />
        </MenuEntryRow>
      </List>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Mark unavailable, Latte' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Make available, Oat milk' })).toBeInTheDocument();
    rerender(
      <List>
        <MenuEntryRow name="Latte" kind="menu_item" available={false} loading onToggle={onToggle} />
      </List>,
    );
    const b = screen.getByRole('button', { name: 'Make available, Latte' });
    expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(b).toHaveTextContent('Updating…');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <List>
          <NavigationRow href="/a" title="Latte" />
          <NavigationRow href="/b" title="Flat white" state="unavailable" />
          <ItemRow quantity={2} name="Latte" state="swapped" swappedFrom="Flat white" />
          <MenuEntryRow name="Latte" kind="menu_item" available onToggle={() => {}} />
        </List>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
