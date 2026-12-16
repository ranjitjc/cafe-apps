# Order-ahead order contract

**Status:** Revision 6 (2026-12-12: brand name only, "Kirk's Cafe" to "LEVEL Brew"; no behavior change). Revision 5 (2026-12-07: US English wording and 12-hour times, approved by the user; wording and format only; no status, transition, flag, reason or behavior changed). Previous status line: "Revision 4, awaiting Checkpoint 2 sign-off."
**Applies to:** customer phone app (`order-ahead-phone`), counter tablet app (`order-ahead-tablet`), the order server (`apps/server/`) and the shared orders package (`packages/orders/`).
**Source brief:** [docs/briefs/order-ahead.md](../../briefs/order-ahead.md) (approved 2026-12-03).
**Terms:** every bold term follows [glossary.md](./glossary.md) exactly.

This is the single source for order statuses, transitions, exceptions and status wording. Neither stream changes it alone: changes go through the Chief of Staff to UX. It is a contract, not a flow: screen-by-screen states and full copy decks live in the Phase 2 flow documents, one per device, and must not contradict this file.

Labels in this document:

- **(brief)**: settled by the approved brief. Not open for change here.
- **(confirmed)**: an open question the user has answered. Settled; it changes only through the Chief of Staff.
- **(proposal)**: a UX proposal needed to make the contract complete. Each one names its open question (OQ, section 8); the recommended default applies until answered.
- **(internal)**: exists in data and logic but is never shown to the customer as a status.

## Contents

This document is split into one file per section, so a run can read only the part it needs. Find the section here, or search the folder for a state, row or copy key ID, then open just that file. When you add, rename or remove a section, update this list.

- [Changelog](order-contract/changelog.md) (10 KB)
- [1. Ground rules](order-contract/01-ground-rules.md) (2 KB)
- [2. Order lifecycle](order-contract/02-order-lifecycle.md) (13 KB)
- [3. Order details shown on both apps](order-contract/03-order-details-shown-on-both-apps.md) (6 KB)
- [4. Mirror table](order-contract/04-mirror-table.md) (13 KB)
- [5. Shared exceptions](order-contract/05-shared-exceptions.md) (24 KB)
- [6. Status wording](order-contract/06-status-wording.md) (4 KB)
- [7. Assumptions](order-contract/07-assumptions.md) (4 KB)
- [8. Open questions](order-contract/08-open-questions.md) (8 KB)
- [9. Notes for other specialists](order-contract/09-notes-for-other-specialists.md) (3 KB)
