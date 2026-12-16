> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 5. Card

**For:** grouping related content on a surface: the order summary on Check and pay, the payment section, the notifications offer, the phone's "Your orders" panel.
**Not for:** orders themselves (use the [order card](07-order-card.md#7-order-card)); messages (use a [banner](09-banner.md#9-banner)); a single line in a list (use a [list row](06-list-row.md#6-list-row)).

**Anatomy:** container; optional title (`--type-title-size`, `--font-weight-semibold`); body; optional footer with actions.

**Variants:** default (on `--color-bg-page`, with `--shadow-raised` and `--border-width` `--color-border-subtle`); flat (no shadow, for cards inside cards or sections inside a page; avoid nesting more than one level).

**A list in the card's body** (P7): rows sit flush with the card's content edge, with no inline padding of their own ([list row](06-list-row.md#6-list-row), "List inside a card", 0.6.0).

**States:** static. If the whole card is a link, follow [navigation row](06-list-row.md#6-list-row) rules (focus ring, one target); never put buttons inside a card that is itself a link.

**Tokens:** `--color-surface`, `--color-border-subtle`, `--shadow-raised`, `--radius-lg`, `--space-card-padding`, `--space-4`, `--type-title-size`, `--font-weight-semibold`, `--border-width`.

**Accessibility:** a title is a real heading at the right level (`<h2>`/`<h3>`). The card's edge and shadow are decorative; the title and spacing carry the grouping.

**Content rules:** title is a short noun phrase; no period.

| Do | Don't |
| --- | --- |
| Use the title as a heading so people can jump between cards. | Put a whole page in one card. |

---
