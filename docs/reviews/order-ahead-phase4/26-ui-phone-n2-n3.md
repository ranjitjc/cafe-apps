**Agent role:** ui  
**Task:** Phone N2, N3 fixes  
**Date:** 2026-12-04

---

I fixed both issues (N2 and N3) in two files inside `docs/ui/order-ahead-phone/`. Nothing else was touched and no file was deleted.

**What I changed**
- **N2:** In `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p2-item-options.html`, line 363, the P2-11 Back link now points to `p6s-swap-picker.html#f-p6-s5` instead of `#f-p6-s1`. The target exists: `p6s-swap-picker.html` line 120 has `id="f-p6-s5"`, the frame "P6-S5 Offline: list loaded, items blocked". In the P2-11 note, I also linked the words "with the Offline banner still showing" to P6-S5.
- **N3:** I rewrote three notes so they say the phone flow (2026-12-04e) and the design agree, with no correction pending:
  - `p2-item-options.html` line 29 (the Back action entry) now quotes the flow's P2-11 row ("Back: P6-S").
  - `p2-item-options.html` line 385 (the P2-11 frame note).
  - `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html` line 74 (the P2-11 note).

**How I checked it**
- A search for "is correcting" across `docs/ui/order-ahead-phone/` finds nothing.
- A search for `f-p6-s1` in `p2-item-options.html` finds only lines 288 and 330. Those are Back links in two earlier swap-mode frames, not P2-11, and they were not part of the issue, so I left them alone. The P2-11 frame (lines 359 to 388) has no `#f-p6-s1`.
- Other `f-p6-s1` matches are in `p6s-swap-picker.html` (the anchor itself and its back-online note) and in `p6-order-page.html` ("Choose a swap" links). Both are correct and I did not change them.

No open questions.
