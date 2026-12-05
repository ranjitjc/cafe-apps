import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { QuantityStepper } from '../components/QuantityStepper.tsx';
import { expectNoAxeViolations, renderWithProviders } from '../test-utils/index.ts';

function Stepper({ start = 1, mode }: { start?: number; mode?: 'add' | 'edit' }) {
  const [v, setV] = useState(start);
  return <QuantityStepper value={v} onChange={setV} mode={mode} />;
}

describe('Quantity stepper (components.md §4)', () => {
  it('named exactly "Decrease quantity" / "Increase quantity", grouped under "Quantity"', () => {
    renderWithProviders(<Stepper />);
    expect(screen.getByRole('group', { name: 'Quantity' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeInTheDocument();
  });

  it('changes the value and announces "Quantity {quantity}" politely', async () => {
    renderWithProviders(<Stepper />);
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(document.querySelector('output')).toHaveTextContent('2');
    await act(() => new Promise((r) => setTimeout(r, 200)));
    expect(screen.getByTestId('live-polite')).toHaveTextContent('Quantity 2');
  });

  it('at 1: decrease is aria-disabled (focusable) with "The lowest quantity is 1."', async () => {
    renderWithProviders(<Stepper />);
    const dec = screen.getByRole('button', { name: 'Decrease quantity' });
    expect(dec).toHaveAttribute('aria-disabled', 'true');
    expect(dec).toHaveAccessibleDescription('The lowest quantity is 1.');
    await userEvent.click(dec);
    expect(document.querySelector('output')).toHaveTextContent('1');
  });

  it('edit mode uses the longer minimum reason', () => {
    renderWithProviders(<Stepper mode="edit" />);
    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toHaveAccessibleDescription(
      'The lowest quantity is 1. To take it out, remove it from your basket.',
    );
  });

  it('at 10: increase is aria-disabled with "You can order up to 10 of each item."', () => {
    renderWithProviders(<Stepper start={10} />);
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toHaveAccessibleDescription(
      'You can order up to 10 of each item.',
    );
  });

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(<Stepper start={10} />);
    await expectNoAxeViolations(container);
  });
});
