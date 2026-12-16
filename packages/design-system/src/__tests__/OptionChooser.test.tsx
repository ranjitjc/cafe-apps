import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  CheckboxGroup,
  RadioGroup,
  SelectField,
  type ChoiceOption,
} from '../components/OptionChooser.tsx';
import { expectNoAxeViolations } from '../test-utils/index.ts';

const milk: ChoiceOption[] = [
  { value: 'whole', label: 'Whole milk' },
  { value: 'oat', label: 'Oat milk', secondary: '+$0.40' },
  { value: 'soya', label: 'Soy milk', secondary: '+$0.40', unavailable: true },
];

function Milk() {
  const [v, setV] = useState<string | null>('whole');
  return <RadioGroup legend="Milk" name="milk" options={milk} value={v} onChange={setV} />;
}

describe('Option chooser (components.md §3)', () => {
  it('single choice: a labelled group of native radios; tapping the row selects; arrow keys move', async () => {
    render(<Milk />);
    expect(screen.getByRole('group', { name: 'Milk' })).toBeInTheDocument();
    const whole = screen.getByRole('radio', { name: 'Whole milk' });
    const oat = screen.getByRole('radio', { name: 'Oat milk' });
    expect(whole).toBeChecked();
    await userEvent.click(screen.getByText('Oat milk'));
    expect(oat).toBeChecked();
    expect(oat).toHaveAccessibleDescription('+$0.40');
    expect(oat.closest('label')).toHaveAttribute('data-state', 'selected');
    oat.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(whole).toBeChecked();
  });

  it('the hidden input sits clear of the row corner (start-4), so a scripted click on it lands on the row (radius-md is 12px since 0.8.0)', () => {
    render(<Milk />);
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio.className).toContain('sr-only');
      expect(radio.className).toContain('start-4');
      expect(radio.className).not.toContain('start-0');
    }
  });

  it('keyboard focus on a hidden input scrolls the whole row into view (0.6.8, N2)', async () => {
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (
      this: Element,
      arg?: boolean | ScrollIntoViewOptions,
    ) {
      scroll(this, arg);
    };
    try {
      render(<Milk />);
      const row = screen.getByRole('radio', { name: 'Oat milk' }).closest('label')!;
      expect(row).toHaveClass('scroll-margin-ring');
      expect(screen.getByRole('radio', { name: 'Oat milk' })).toHaveClass('top-0');
      await userEvent.tab(); // Whole milk is checked: Tab lands on it
      expect(scroll).toHaveBeenCalledTimes(1);
      const whole = screen.getByRole('radio', { name: 'Whole milk' }).closest('label');
      expect(scroll).toHaveBeenCalledWith(whole, { block: 'nearest' });
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it('radio dot: half the indicator (size-radio-dot), centered, --color-selected-border, shown when selected (0.3.2)', () => {
    render(<Milk />);
    const row = screen.getByRole('radio', { name: 'Whole milk' }).closest('label')!;
    const dot = row.querySelector('[data-part="radio-dot"]')!;
    expect(dot.className.split(' ')).toEqual(
      expect.arrayContaining(['size-radio-dot', 'rounded-pill', 'bg-selected-border']),
    );
    expect(dot.className).not.toMatch(/(^|\s)size-2(\s|$)/);
    expect(dot.className).toContain('group-has-checked:block');
    expect(dot.parentElement!.className.split(' ')).toEqual(
      expect.arrayContaining(['size-icon-size', 'items-center', 'justify-center']),
    );
  });

  it('unavailable option: shown with the tag, disabled, named "{option}, unavailable"', () => {
    render(<Milk />);
    const soya = screen.getByRole('radio', { name: 'Soy milk, unavailable' });
    expect(soya).toBeDisabled();
    expect(soya.closest('label')).toHaveAttribute('data-state', 'cant-be-chosen');
    expect(soya.closest('label')).toHaveTextContent('Unavailable');
  });

  it('an option that costs more: disabled with the reason as its description', () => {
    render(
      <RadioGroup
        legend="Extras"
        name="x"
        value={null}
        onChange={() => {}}
        options={[
          {
            value: 'shot',
            label: 'Extra shot',
            secondary: '+$0.60',
            blockedReason: 'Costs more than your original item',
          },
        ]}
      />,
    );
    const r = screen.getByRole('radio', { name: 'Extra shot' });
    expect(r).toBeDisabled();
    expect(r).toHaveAccessibleDescription('+$0.60 Costs more than your original item');
  });

  it('P4-7: an option can be described by a reason elsewhere (the Closed banner)', () => {
    render(
      <>
        <p id="closed">We're closed. Ordering ahead opens at 07:30.</p>
        <RadioGroup
          legend="When"
          name="w"
          value="asap"
          onChange={() => {}}
          options={[
            { value: 'asap', label: 'ASAP' },
            { value: 'later', label: 'Later today', describedById: 'closed' },
          ]}
        />
      </>,
    );
    const later = screen.getByRole('radio', { name: 'Later today' });
    expect(later).toBeDisabled();
    expect(later).toHaveAccessibleDescription("We're closed. Ordering ahead opens at 07:30.");
  });

  it('group error under the legend, described on the fieldset; message slot for an inline banner', () => {
    render(
      <RadioGroup
        legend="Milk"
        name="m"
        value={null}
        onChange={() => {}}
        options={milk}
        error="Choose a pickup time."
        message={<p>Moved</p>}
      />,
    );
    expect(screen.getByRole('group', { name: 'Milk' })).toHaveAccessibleDescription(
      'Choose a pickup time.',
    );
    expect(screen.getByText('Moved')).toBeInTheDocument();
  });

  it('multiple choice: checkboxes toggle with Space', async () => {
    const onChange = vi.fn();
    render(
      <CheckboxGroup
        legend="Extras"
        name="e"
        values={[]}
        onChange={onChange}
        options={[
          { value: 'shot', label: 'Extra shot' },
          { value: 'vanilla', label: 'Vanilla syrup' },
        ]}
      />,
    );
    const shot = screen.getByRole('checkbox', { name: 'Extra shot' });
    shot.focus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(['shot']);
  });

  it('dropdown: native select with a visible label and error', async () => {
    const onChange = vi.fn();
    render(
      <SelectField
        label="Pickup time"
        options={[
          { value: 'a', label: '10:15' },
          { value: 'b', label: '10:30' },
        ]}
        placeholder=""
        onChange={(e) => onChange(e.target.value)}
        error="Choose a pickup time."
      />,
    );
    const select = screen.getByLabelText('Pickup time');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('Choose a pickup time.');
    await userEvent.selectOptions(select, 'b');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('wraps inside the column (text at 200%, 320 px): the group may shrink, the label breaks, the price stays whole', () => {
    render(<Milk />);
    const group = screen.getByRole('group', { name: 'Milk' });
    expect(group.className).toContain('min-w-0');
    const row = screen.getByText('Oat milk').closest('[data-part="option-row"]')!;
    expect(row.className).toContain('w-full');
    expect(screen.getByText('Oat milk').className).toContain('min-w-0');
    expect(screen.getByText('Oat milk').className).toContain('wrap-anywhere');
    expect(row.querySelector('[id$="-secondary"]')!.className).toContain('flex-none');
  });

  it('row is a wrapping flex row: the price drops under the label instead of overflowing (QA 2026-12-14, 320 px at 200% text)', () => {
    render(<Milk />);
    const row = screen.getByText('Oat milk').closest('[data-part="option-row"]')!;
    expect(row.className).toContain('flex-wrap');
    expect(row.className).toContain('max-w-full');
    expect(row.className).toContain('min-w-0');
    expect(row.className).not.toMatch(/nowrap/);
    const text = screen.getByText('Oat milk').parentElement!;
    // grows and shrinks with a floor (6 body-size units), so the price wraps before the label squeezes
    expect(text.className).toContain('option-text');
    expect(row.querySelector('[id$="-secondary"]')!.className).toContain('ms-auto');
  });

  it('the Unavailable tag may shrink and break its word as a last resort, so it never widens the row (QA 2026-12-14 issue 8, 320 px at 200% text)', () => {
    render(<Milk />);
    const row = screen.getByText('Soy milk').closest('[data-part="option-row"]')!;
    const wrap = row.querySelector('[data-part="option-tag"]')!;
    expect(wrap).not.toBeNull();
    // `option-tag` (utilities.css): min-width 0, max-width 100%, tag may shrink, word may break last
    expect(wrap.className).toContain('option-tag');
    expect(wrap.className).not.toMatch(/nowrap/);
    expect(wrap.querySelector('[data-part="item-state-tag"]')).not.toBeNull();
    // the tag stays in the text span, next to the label (blocked-name rule unchanged)
    expect(wrap.parentElement).toBe(screen.getByText('Soy milk').parentElement);
  });

  it('a blocked option: name in --color-text, reason muted, only the control and price use disabled colors', () => {
    render(<Milk />);
    const row = screen.getByText('Soy milk').closest('[data-part="option-row"]')!;
    expect(row.className).toContain('bg-surface-disabled');
    expect(row.className).toMatch(/(^|\s)text-text(\s|$)/);
    expect(row.className).not.toContain('text-text-disabled');
    expect(row.querySelector('[id$="-secondary"]')!.className).toContain('text-text-disabled');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Milk />
        <CheckboxGroup
          legend="Extras"
          name="e"
          values={['shot']}
          onChange={() => {}}
          options={[{ value: 'shot', label: 'Extra shot' }]}
        />
        <SelectField label="Pickup time" options={[{ value: 'a', label: '10:15' }]} />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
