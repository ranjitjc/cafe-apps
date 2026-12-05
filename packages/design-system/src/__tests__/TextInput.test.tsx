import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TextInput } from '../components/TextInput.tsx';
import { expectNoAxeViolations } from '../test-utils/index.ts';

describe('TextInput (components.md §2)', () => {
  it('has a visible label tied to the input and the hint as its description', () => {
    render(
      <TextInput
        label="Your first name"
        hint="We'll call this name at the counter."
        autoComplete="given-name"
        maxLength={20}
      />,
    );
    const input = screen.getByLabelText('Your first name');
    expect(input).toHaveAccessibleDescription("We'll call this name at the counter.");
    expect(input).toHaveAttribute('maxlength', '20');
    expect(input).toHaveAttribute('autocomplete', 'given-name');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('error state: aria-invalid, error text with icon, described, value kept', async () => {
    render(
      <TextInput
        label="Your first name"
        error="Enter your first name so we know who to call at the counter."
        defaultValue="Sa"
      />,
    );
    const input = screen.getByLabelText('Your first name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      'Enter your first name so we know who to call at the counter.',
    );
    expect(input).toHaveValue('Sa');
    expect(input.className).toContain('border-error-strong');
    await userEvent.type(input, 'm');
    expect(input).toHaveValue('Sam');
  });

  it("can't be used: aria-disabled and read only, with the reason", () => {
    render(
      <>
        <TextInput label="Your first name" blocked blockedReasonId="r" />
        <p id="r">Paying…</p>
      </>,
    );
    const input = screen.getByLabelText('Your first name');
    expect(input).toHaveAttribute('aria-disabled', 'true');
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveAccessibleDescription('Paying…');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <TextInput label="Your first name" hint="Hint" error="Use up to 20 characters." />,
    );
    await expectNoAxeViolations(container);
  });
});
