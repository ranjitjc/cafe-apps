import { expectNoAxeViolations } from '@kirks/design-system/test-utils';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('phone app shell', () => {
  it('renders the placeholder page from design-system components, with an assertive live region', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Phone app shell');
    expect(screen.getByTestId('live-assertive')).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });
});
