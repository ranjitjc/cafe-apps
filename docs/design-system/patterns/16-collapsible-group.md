> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 16. Collapsible group

**Uses:** section heading (`<h2>`), [button](../components/01-button.md#1-button) quiet with leading icon, caption text, optional [order card](../components/07-order-card.md#7-order-card) cue tag.

For: the tablet's Later today group (T1c). Reuse it for any group that may be folded away but must keep its summary visible.

- The heading contains one quiet button: leading icon `chevron-right` (collapsed) or `chevron-down` (expanded), label = the group label with count ("Later today ({count})"), `aria-expanded`, `aria-controls` the list. Target `--control-height` tall. The button's label takes the **heading's** type size (`--type-title-size` for an `<h2>` group heading) rather than `--type-label-size`, so the group heading reads like the other group headings (0.3.0).
- **Initial state:** collapsed when the screen first loads; after that it keeps whatever the person chose for the session (until reload). Tablet T1c-1, T1c-2.
- **Right after the heading, in the same wrapping row** (0.6.0, as the approved T1 previews draw; 0.2.0 to 0.5.0 said "directly under it"), always visible: the summary line in `--type-body-size`, `--color-text`, `--font-numeric` ("Next start by {time}", for example "Next start by 12:45 PM"; never wraps inside the time: components.md §8, "Times on one line"), then the "Check this order" cue tag when any order inside has a change waiting for "Got it". The row: items centered, row gap `--space-2`, column gap `--space-target-gap`. The summary sits **beside** "Later today ({count})" when there is room (always at 100% text on the tablet) and drops **under** it only when the row is full (large text). It is a `<p>` after the `<h2>`, not inside it, so the heading's name stays "Later today ({count})".
- Expanded: the list of order cards below. Collapsed: the list is hidden (`hidden`), not just visually.
- Toggling never moves focus; under reduced motion it opens instantly.
- Empty group: not shown (T1c Empty).

---
