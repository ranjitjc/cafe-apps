> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 4. Quantity stepper

**For:** setting how many of an item (1 to 10, contract §3) in the item view (P2).
**Not for:** prices or free numbers; the swap-mode quantity, which is fixed and shown as text (P2-8).

**Anatomy:** visible label "Quantity" (`item.quantity_label`); decrease button (`minus` icon); current value; increase button (`plus` icon); blocked reason at a limit.

**Variants:** one. Sizes come from device tokens.

**Layout:** two square buttons of `--target-min` by `--target-min`, edge `--border-width-control` `--color-border-control`, radius `--radius-md`, icons at `--icon-size` in `--color-action-primary`; value between them in `--type-title-size`, `--font-numeric`, min width `--target-min`, centered. Gap between parts `--space-2` (`--space-target-gap` on tablet).

**States**

| State | Look |
| --- | --- |
| Default | as above |
| Hover / active | button fill `--color-action-primary-subtle` |
| Focus | focus ring on the focused button |
| At minimum or maximum | that button `aria-disabled="true"`, icon `--color-text-disabled`, fill `--color-surface-disabled`; blocked reason next to it ("The lowest quantity is 1." / edit mode "The lowest quantity is 1. To take it out, remove it from your cart." / "You can order up to 10 of each item.") |
| Can't be used | both buttons as above (with the screen's blocked reason) |

**Tokens:** `--target-min`, `--color-border-control`, `--color-action-primary`, `--color-action-primary-subtle`, `--color-text`, `--color-text-muted`, `--color-surface-disabled`, `--color-text-disabled`, `--border-width-control`, `--radius-md`, `--space-2`, `--space-target-gap`, `--icon-size`, `--type-title-size`, `--font-numeric`.

**Accessibility**
- Two `<button>`s and an `<output>`, grouped with `role="group"` and `aria-labelledby` the "Quantity" label.
- **Accessible names: "Decrease quantity" and "Increase quantity"** (`item.decrease`, `item.increase`), exactly. The icons are `aria-hidden="true"`.
- After each change the new value is announced politely as "Quantity {quantity}" (`item.quantity_label` plus value).
- At a limit the button stays focusable (`aria-disabled`) and its blocked reason is linked with `aria-describedby`.
- Icon contrast 7.83 on surface; edge 4.42.

**Content rules:** value shows the number only; elsewhere quantity reads "2 x Latte" (contract §3).

| Do | Don't |
| --- | --- |
| Keep both buttons at least `--target-min` square. | Shrink the buttons to fit a narrow row: wrap the row instead. |
| Name the buttons exactly "Decrease quantity" / "Increase quantity". | Rely on "minus" / "plus" icons or invent other names. |

---
