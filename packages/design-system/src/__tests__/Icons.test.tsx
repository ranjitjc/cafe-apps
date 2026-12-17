import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { TriangleExclamationPoint } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { Icon, icons, type IconName } from '../icons.tsx';

/** Every icon named in the design-system README "Icons" table. */
const readmeIcons: IconName[] = [
  'inbox',
  'coffee',
  'bell-ring',
  'circle-check',
  'circle-x',
  'triangle-exclamation-point',
  'clock',
  'hourglass',
  'ban',
  'arrow-left-right',
  'undo-2',
  'info',
  'door-closed',
  'circle-check',
  'triangle-exclamation-point',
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

  it('uses the canonical Lucide names (0.3.2), not aliases', () => {
    expect(icons['triangle-exclamation-point']).toBe(TriangleExclamationPoint);
    expect(Object.keys(icons)).not.toContain('triangle-alert');
  });

  it('every icon named in the README "Icons" table is in the map, under that exact name', () => {
    // The README's foundations are one file each; "Icons" is foundations/09-icons.md.
    const readme = readFileSync(
      resolve(import.meta.dirname, '../../../../docs/design-system/foundations/09-icons.md'),
      'utf8',
    );
    const section = readme.split(/^### Icons$/m)[1]!.split(/^Build: /m)[0]!;
    const rows = section.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Use'));
    const names = new Set(
      rows.flatMap((r) => [...r.split('|')[2]!.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]!)),
    );
    expect(names.size).toBeGreaterThan(20);
    for (const name of names) expect(Object.keys(icons)).toContain(name);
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
