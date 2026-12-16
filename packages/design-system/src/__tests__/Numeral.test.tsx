import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fillWithNumerals, Numeral } from '../components/Numeral.tsx';

describe('Numeral', () => {
  it('draws the number in the base family with tabular figures, in its own element', () => {
    render(<h1>Order {<Numeral>42</Numeral>}</h1>);
    const n = screen.getByText('42');
    expect(n.tagName).toBe('SPAN');
    expect(n.className).toContain('font-base');
    expect(n.className).toContain('font-numeric');
  });

  it('fillWithNumerals wraps only the named values and keeps the text identical', () => {
    render(
      <h1>{fillWithNumerals('Order {n}, {first name}', { n: 42, 'first name': 'Sam' }, ['n'])}</h1>,
    );
    const h = screen.getByRole('heading', { level: 1 });
    expect(h).toHaveTextContent('Order 42, Sam');
    expect(h.querySelectorAll('[data-part="numeral"]')).toHaveLength(1);
    expect(screen.getByText('42').className).toContain('font-base');
    expect(screen.queryByText('Sam')).toBeNull(); // plain text, in the heading's family
  });

  it('throws on a missing value, like fill()', () => {
    expect(() => fillWithNumerals('Order {n}', {}, ['n'])).toThrow(/Missing value/);
  });
});
