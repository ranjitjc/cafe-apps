> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 4. Loading state

**Uses:** [loading indicator](../components/14-loading-indicator.md#14-loading-indicator), [button](../components/01-button.md#1-button) loading state, [live region](../components/12-live-region.md#12-live-region).

| Situation | Show |
| --- | --- |
| An action the person tapped | Button loading state (UX in-progress label or "Updating…" for screen readers); repeat taps ignored; the result replaces it |
| First load of a screen (P1-1, P6-0, P6-S3, T1 Loading, T5 Loading) | Block loading indicator with the UX text in the content area; keep the header and banners visible |
| Refreshing data already on screen (P1-9, T1-6 Refreshing after reconnect) | Keep showing the current content; no spinner over it; actions stay blocked until the fetch completes (tablet, with `blocked.refreshing`, §9) |
| Checking payment | See [checkout states](10-checkout-states.md#10-checkout-states) |

- Show the indicator only if the wait lasts longer than `--loading-show-delay`, to avoid flicker. Button loading states follow the same delay; the button ignores repeat taps from the first tap regardless.
- Announce the start of a long wait once via the live region; announce the result.
- Every wait ends in content, an error state, or the offline state. No endless spinners.

---
