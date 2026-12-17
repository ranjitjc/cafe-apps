> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 1. Ground rules

1. **The order server is the only source of truth.** Both apps show what the server says. Neither app changes an order's status locally and then "tells" the server; every action is a request the server accepts or refuses, and both apps then show the server's result.
2. **One status at a time.** Every order has exactly one of the five statuses (brief, decision 4). Extra situations are **flags** shown alongside the status, never instead of it.
3. **Same words on both sides.** The five status labels, the flag labels and the item-state labels are identical on the phone and the tablet. The only label that differs by audience is the cancellation reason for a customer's own cancellation ("Canceled by you" on the phone, "Canceled by customer" on the tablet); both are recorded in the glossary as the two audience labels of one reason. Descriptions and action buttons also differ by audience.
4. **Nothing unseen.** Every action that changes an order or the menu on one side shows on the other side (section 4). Purely local view actions (opening an order, scrolling, filtering) don't change anything and are not mirrored. Acknowledging a change with "Got it" is stored on the server per order, so a tablet reload neither loses an unacknowledged change nor shows an acknowledged one again. It is tablet-only data: it doesn't change the order and the customer never sees it.
5. **First request wins.** If two requests conflict (for example the customer cancels at the same moment the barista taps Start making), the server applies whichever arrives first and refuses the other. The refused side is told why in plain words and shown the current state (section 5.8).
6. **An order exists only once it is paid.** Until payment succeeds, the customer has a **cart**, not an order, and the barista sees nothing (brief, decisions 2 and 13; section 5.6).
7. **Status is never shown by color alone.** Both apps always show the status label as text. Status changes are announced to assistive technology on both apps (detail in the Phase 2 flows).
8. **Flags are conditions, not events.** The server works out each flag from the order's current data every time the order changes or a timer fires. If the condition is true the flag is shown; if not, it isn't. Nobody sets or clears a flag by hand.

---
