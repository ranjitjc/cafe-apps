> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 17. Start screen (tablet sound unlock)

**Uses:** [page layout](01-page-layouts.md#1-page-layouts) (tablet), heading, body text, [button](../components/01-button.md#1-button) primary, [empty state](03-empty-state.md#3-empty-state) layout.

For: T0, shown when the tablet app opens or reloads, so one tap lets the browser play order sounds.

- Centered block like the empty state: `<h1>` "Orders" (`--type-heading-size`), one line of body text, and one primary button "Show orders" (`--control-height`, at least `--target-min`, wide enough to hit easily; full width of the block is fine).
- **Block width (0.3.2):** the middle 4 of the tablet's `--layout-tablet-columns` (12) columns, that is columns 5 to 8, with `--layout-grid-gap` between columns and `--space-page-margin` outside them, as on the board. Across the tablet's 1024 to 1366 px range this is about 310 to 420 px: a comfortable line length for the body text and a large, easy button, and never narrower than `--layout-order-card-min-width`. **Not** `--layout-content-max-width`: that is the phone's content column (README "Layout") and would make the tablet's only screen of this kind follow a phone value; **not** `--dialog-max-width` (T0 is a page, not a dialog; QA #8). This is what the approved T0 preview draws (`docs/ui/order-ahead-tablet/preview.css`, `.cols--start`). The block is centered vertically in the full-height page, as in the preview; "like the empty state" refers to its contents, not to the empty state's `--space-7` top spacing.
- Focus starts on the button. Nothing else on the screen is interactive.
- After the tap, T1's loading state, then the board. If sound is still blocked, T1 shows the sound off banner.
- **Three faces (0.7.0).** T0 is still the only screen that opens the app, in one block of the same width and place. T0-1 (above) is unchanged. T0-2 "Getting ready…" and T0-3 "Can't load orders" are shown while the tablet asks the server whether a passcode is needed (no stored device token). The **passcode step** (T0-4 to T0-14 and T0-17) replaces T0-1 when one is needed: see [§20](20-passcode-step-tablet.md#20-passcode-step-tablet). The passcode step reuses this block, the `<h1>` size and the primary "Show orders" button, so the barista's habit ("tap Show orders") and the sound-unlock tap are the same. Focus goes to the button **only on T0-1**; on the passcode step it goes by §20.

---
