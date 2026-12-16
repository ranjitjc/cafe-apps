/**
 * Numerals in display-family headings (README "Typography", 0.8.0; patterns.md §21): a number
 * inside an h1 or h2 ("Order 42, Sam") is drawn in the base family (Public Sans) with tabular
 * figures, wrapped in its own element. The words around it stay in the heading's display family.
 */
import { Fragment, type ReactNode } from 'react';

/** A number (or other digits such as a price) in the base family, tabular figures. */
export function Numeral({ children }: { children: ReactNode }) {
  return (
    <span className="font-base font-numeric" data-part="numeral">
      {children}
    </span>
  );
}

/**
 * Fills a copy template ("Order {n}, {first name}") and wraps each value named in `numerals` in a
 * Numeral. The text content is identical to the plain filled string, so accessible names and
 * document titles are unchanged.
 */
export function fillWithNumerals(
  template: string,
  values: Record<string, string | number>,
  numerals: readonly string[],
): ReactNode {
  const parts = template.split(/(\{[^{}]+\})/);
  return parts.map((part, i) => {
    const m = /^\{([^{}]+)\}$/.exec(part);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    const name = m[1] as string;
    const v = values[name];
    if (v === undefined) throw new Error(`Missing value for {${name}} in "${template}"`);
    return numerals.includes(name) ? (
      <Numeral key={i}>{String(v)}</Numeral>
    ) : (
      <Fragment key={i}>{String(v)}</Fragment>
    );
  });
}
