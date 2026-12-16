> Part of [LEVEL Brew design system](../README.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

### Motion

- Durations: `--duration-fast` (color changes on hover and press), `--duration-base` (toast, banner and dialog entering), `--duration-slow` (attention highlight fading in). Easing: `--easing-standard` for entering, `--easing-exit` for leaving.
- Nothing essential depends on motion. Status changes are shown by the new label, not by an animation.
- **`prefers-reduced-motion: reduce`:** `tokens.css` sets every duration to 0 ms, so transitions become instant. Spinners stop rotating and show a **static ring**; nothing pulses or changes opacity (components.md §14). Countdown bars update in steps. Nothing slides, scales or bounces.
- No flashing: nothing flashes more than three times a second (WCAG 2.3.1), including tablet alerts.
