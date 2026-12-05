import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon, icons, type IconName } from '../icons.tsx';

/** Every icon named in the design-system README "Icons" table. */
const readmeIcons: IconName[] = [
  'inbox',
  'coffee',
  'bell-ring',
  'circle-check',
  'circle-x',
  'triangle-alert',
  'clock',
  'hourglass',
  'ban',
  'arrow-left-right',
  'undo-2',
  'info',
  'door-closed',
  'circle-check',
  'triangle-alert',
  'volume-x',
  'circle-x',
  'cloud-off',
  'pause',
  'sparkles',
  'alarm-clock',
  'eye',
  'timer',
  'minus',
  'plus',
  'x',
  'chevron-right',
  'chevron-down',
  'check',
];

describe('Icons (README "Icons": Lucide, inline SVG)', () => {
  it('every README icon exists in the pinned Lucide set', () => {
    for (const name of readmeIcons) expect(icons[name]).toBeTruthy();
  });

  it.each(Object.keys(icons) as IconName[])(
    '%s renders as decorative inline SVG with the token stroke and size',
    (name) => {
      const { container } = render(<Icon name={name} />);
      const svg = container.querySelector('svg')!;
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveAttribute('focusable', 'false');
      expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
      expect(svg).toHaveAttribute('stroke', 'currentColor');
      expect(svg.getAttribute('class')).toContain('icon-stroke');
      expect(svg.getAttribute('class')).toContain('size-icon-size');
    },
  );
});
