> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 9. Notes for other specialists

- **Build (`packages/orders/`, `apps/server/`):**
  - **Data:** statuses, checkout states, flags (worked out from conditions, ground rule 8), item states, cancellation reasons (with both audience labels), payment states, `startBy`, and menu availability for menu items and options, all with the suggested keys.
  - **Rules:** enforce the transitions and owners in section 2.2 on the server only, with version numbers for first-request-wins. No client-side queuing of order actions.
  - **Checkout:** checks R1 to R4 before taking payment. Checkout key rules in 5.7: the same key for repeats and Checking payment, a new key for Try again and after a refusal. The payment stub must be able to simulate failure.
  - **Events and timers:** a ready confirmed event 10 s after Mark ready, only if the order is still Ready, which drives the push and the phone's in-page Ready alert. The pause after 2 minutes offline and resume on reconnect. Ordering hours (OQ 15). The closing sweep. The start-by move for Later today.
  - **Menu and swaps:** B8 applies to every matching item in open Received or Being made orders; B9 changes nothing on open orders. Swap price compared per unit, quantity kept, earlier price differences taken into account.
  - **Tablet-only data:** "Got it" acknowledgements stored per order.
- **Design Systems / UI:** one shared order-status component shows the five labels, the flag list (Swap or refund needed once per order), the time-added line, the cancellation reason label for the audience, and the customer description. It must not rely on color alone. Labels and descriptions in section 6 are fixed text.
- **Phone and tablet flows:** update to revision 4. Points that land on both apps:
  - time-added line (5.3);
  - per-item notices with time left (5.1);
  - ready confirmed (B3, S10);
  - refusal outcomes R1 to R4 (5.6);
  - last-item Canceled view (5.1);
  - system-cancellation conflict messages (5.8);
  - first-load offline wording (5.5);
  - Menu screen and menu effects (2.5);
  - Later today (2.2);
  - closing-sweep treatment (5.4).
- **QA:** use sections 4 and 5 as the cross-device sync checklist at checkpoints 2, 4 and 6: for every row, perform the action on one device and check the other. B8 and B9 also need checking against the phone's menu and cart.
- **Translation:** all text in section 6 and the quoted messages in sections 4 and 5, plus the `{first name}`, `{item}`, `{old item}`, `{new item}`, `{menu item}`, `{option}`, `{amount}`, `{time}`, `{n}`, `{m}`, `{status}`, `{customer reason label}` placeholders.
