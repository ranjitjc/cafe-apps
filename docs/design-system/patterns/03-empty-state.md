> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 3. Empty state

**Uses:** text in the content column, optional [button](../components/01-button.md#1-button).

For: an empty cart (P3-3), nothing available on the menu (P1-6), no orders (T1-3), nothing to make now (T1-4), no finished orders (T4-1), order not found (P6-0c).

- Centered block, `--space-7` from the top.
- A short title (`--type-title-size`), one line of explanation (`--color-text-muted`), and at most one action that gets the person going (secondary, as link when it navigates). Words from UX.
- Not used for "can't load": that's the error state.

**Empty status group on the tablet board is not an empty state (0.3.0, tablet T1-9).** When Received, Being made or Ready has no orders but another of them does, the group keeps its `<h2>` heading in its usual place and shows **nothing under it**: no title, no text, no action, no placeholder box. Its list is either omitted or an empty `<ul>` with no visible size beyond what keeps the column in place. Nothing is announced. When all three are empty, T1-3 or T1-4 applies instead. (0.2.0 listed "an empty status group" under this pattern; that is withdrawn.)

---
