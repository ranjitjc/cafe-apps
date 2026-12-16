> Part of [Counter tablet: order-ahead flow (`order-ahead-tablet`)](../flow.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 3. State inventory

**C** = contract or glossary copy (word for word). **T** = tablet copy (section 4).

**State IDs** (DS 0.2.0 OQ 1) mirror the phone's P-IDs: `{screen or component}-{n}`, numbered top to bottom. T0, T1, T1b, T1c, T1d, T1f, T2, T3, T4, T5 and T6 use the IDs in 2.1 (for example T1-3, T1c-2). Order card rows use **OC**, apply to both the card (T1a) and the detail (T2), and are numbered in one run across 3.2 and 3.3 (OC-1 to OC-48). The T1f rows also run across 3.1 and 3.3 (T1f-1 to T1f-4). IDs are for tracing only and never appear on screen. New rows get the next free number; existing IDs are never reused or renumbered.

**Refusal and failure messages** anywhere in this section ("Order {n} changed before your tap went through…", "Too late to undo…", "Couldn't update…", "Couldn't load the menu…") are never cleared by a timer. They stay until the barista's next action, as set out in 2.15 (DS 0.2.0 OQ 5).
