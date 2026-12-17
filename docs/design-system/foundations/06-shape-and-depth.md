> Part of [LEVEL Brew design system](../README.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

### Shape and depth

- Radius (0.8.0: 6 / 12 / 20 px, was 4 / 8 / 12): `--radius-sm` (tags; 6 px, leaving a 4 px inner radius inside a 2 px edge), `--radius-md` (buttons, inputs, option rows, banners; 12 px, 10 px inner), `--radius-lg` (cards, dialogs, toasts; 20 px), `--radius-pill` (status badge only, unchanged, so the status shape is recognizable). Nested shapes: an inner shape's radius is the outer radius minus the padding or edge between them, never more than the outer one.
- Shadows (0.8.0) are tinted with Espresso (`rgb(40 24 16 / alpha)`), same offsets and alphas as before. Decorative; never relied on for contrast.
- Borders: `--border-width` decorative; `--border-width-control` on inputs, secondary buttons, option rows, stepper, flag and cue tags; `--border-width-accent` on the banner's leading edge and the item row "changed" edge; `--border-width-attention` on tablet cards in either attention state.
- Depth: `--shadow-raised` for cards; `--shadow-overlay` for dialogs and toasts. Depth is never the only way to show something is interactive or separate.
