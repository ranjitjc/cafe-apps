/**
 * Test helpers for the design system and both apps:
 *   import { expectNoAxeViolations, renderWithProviders } from '@levelbrew/design-system/test-utils';
 */
import { render, type RenderOptions } from '@testing-library/react';
import axe from 'axe-core';
import { createElement, type ReactElement, type ReactNode } from 'react';
import { expect } from 'vitest';
import { DesignSystemProvider, type DesignSystemProviderProps } from '../provider.tsx';

/**
 * Runs axe-core on an element. Color contrast can't be computed in jsdom (no layout), so
 * that rule is off here; contrast is fixed by the token pairs in the design-system README.
 */
export async function axeViolations(node: Element = document.body) {
  const result = await axe.run(node, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  return result.violations;
}

export async function expectNoAxeViolations(node: Element = document.body) {
  const violations = await axeViolations(node);
  const summary = violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  );
  expect(summary).toEqual([]);
}

/**
 * Render inside the design-system providers (format, live regions, toasts). UTC, and the app
 * defaults: `en-US`, 12-hour times ("7:30\u202FAM", contract §3 revision 5) and US dollars.
 */
export function renderWithProviders(
  ui: ReactElement,
  options: RenderOptions & { provider?: Partial<Omit<DesignSystemProviderProps, 'children'>> } = {},
) {
  const { provider, ...rest } = options;
  const Wrapper = ({ children }: { children: ReactNode }) =>
    createElement(DesignSystemProvider, {
      timeZone: 'UTC',
      ...provider,
      children,
    });
  return render(ui, { wrapper: Wrapper, ...rest });
}
