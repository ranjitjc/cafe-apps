import { expectNoAxeViolations } from '@kirks/design-system/test-utils';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('tablet app shell', () => {
  it('opens on the start screen (T0) with focus on "Show orders", then the placeholder board', async () => {
    render(<App />);
    const button = screen.getByRole('button', { name: 'Show orders' });
    expect(button).toHaveFocus();
    await expectNoAxeViolations(document.body);
    await userEvent.click(button);
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Tablet app shell');
    expect(screen.queryByTestId('live-assertive')).toBeNull();
  });
});
