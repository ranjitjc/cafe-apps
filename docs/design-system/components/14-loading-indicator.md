> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 14. Loading indicator

**For:** showing that something is in progress: inside a loading button (Paying, barista actions), and in the loading pattern (Checking payment, first load, reconnecting).
**Not for:** time-limited windows (use the [countdown](13-countdown.md#13-countdown)); empty content (use the empty-state pattern).

**Anatomy:** spinner (ring of `--spinner-size`, `--border-width-control` thick, in `currentColor` with a lighter quarter; CSS, not an icon); text label (visible in the loading pattern; the button's own label inside a button).

**Variants:** inline (inside a button, a banner or next to text); block (centered with visible text, loading pattern).

**States:** spinning (`--spinner-duration` per turn, linear). **Reduced motion (the one rule, also in `tokens.css` and README "Motion"):** no rotation and no other animation: a **static ring** (same anatomy, still the lighter quarter) and the text. Nothing pulses, fades, blinks or changes opacity. The tokens set `--spinner-duration` to 0 ms, which Build treats as "don't animate" (not as "animate infinitely fast"). Clarified in 0.3.1 (QA Checkpoint 4 #12): an older `tokens.css` comment that described an opacity pulse is withdrawn.

**Tokens:** `--spinner-size`, `--spinner-duration`, `--border-width-control`, `--color-action-primary` or `--color-text-on-fill` (in a primary button), `--color-text-muted` (block text), `--type-body-size`.

**Accessibility:** the spinner is `aria-hidden="true"`; the text carries meaning. The start of a long wait is announced once (patterns.md, "Loading state"). Spinner color on surface 7.83.

**Content rules:** say what is happening in the UX words ("Checking your payment…", "Reconnecting…", "Loading the menu…", "Loading orders…").

| Do | Don't |
| --- | --- |
| Pair every spinner with words. | Show a spinner alone for more than a moment. |
| Keep it short: every wait ends in a result or an error (patterns.md). | Spin forever. |
