> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 2. Forms and validation

**Uses:** [text input](../components/02-text-input.md#2-text-input), [option chooser](../components/03-option-chooser.md#3-option-chooser), [quantity stepper](../components/04-quantity-stepper.md#4-quantity-stepper), [button](../components/01-button.md#1-button) (primary submit), [banner](../components/09-banner.md#9-banner) (error, for a summary).

- Fields stacked in one column, `--space-4` apart; label above field, `--space-2` to the hint.
- Validate on leaving a field and on submit, not on every keystroke. On submit with errors: keep everything entered (**one exception, 0.7.0:** a secret entry the server says is wrong, the tablet passcode, is cleared; [§20](20-passcode-step-tablet.md#20-passcode-step-tablet), components.md §2), show each field's error under it, move focus to the first field in error (P4-3, P5-2, P5-13a). If there are several errors, an error banner at the top lists them, each a link to its field.
- The submit button stays usable (not blocked) so people can find out what's missing; the exception is when the action is forbidden by a condition the person can't fix on this screen (closed, paused, offline, server unreachable, an unavailable item), where it is blocked with the reason ([Blocked controls](15-blocked-controls.md#15-blocked-controls)).
- Submitting shows the button's loading state and ignores repeat taps (contract §5.7).

---
