**Agent role:** ux  
**Task:** Resolve DS 0.2.0 open questions (first run; interrupted, then resumed and overlapped with 03)  
**Date:** 2026-12-04

---

I stopped editing, because another agent is doing this same task in the same two files right now. It's probably a run started by the user's "restart". Some of my edits landed on top of its work, and the tablet file now has duplicate ID columns that need a cleanup. Nothing was deleted, and the contract, glossary, `docs/design-system/` and `docs/ui/` are untouched.

**What happened:** after "continue" I resumed adding the tablet row IDs. Four of my edits failed because the rows had already changed. When I looked, the other agent had already done almost all of the work:
- The tablet IDs T0-1 to T6-5 and OC-1 to OC-47, with an explanatory "State IDs" paragraph.
- Both time's-up copy keys, `offline.times_up.flag` ("Swap or refund needed. Waiting for {first name}") and `offline.times_up`, and the `finished.empty` copy key.
- OC-25 with the moved "Ready around {time}".
- Assumption TA8, a QA note, and "## 10. Change log" in the tablet file.
- In the phone file: the status line, F32, "Close" on P6-14 and P6-16, `common.close_message` now listing "P0-3, P6-N9, P6-14, P6-16", and "## 11. Change log".

It kept the edits I made before the restart: the tablet status line, the T1f line in §2.1, Later today collapsed on load in §2.3, step 3 of §2.9, the time's-up wording in §2.14, and the "When these messages clear" paragraph in §2.15. Its change log credits them.

**Duplicates I caused in /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md:**
1. **Extra ID column in all three state-inventory tables.** My find-and-replace on the table header ran after the other agent had already added an ID column. The headers at about lines 337, 392 and 432 now read "| ID | ID | Screen or component | …", and each separator row has one "| --- |" too many.
   - **Fix:** go back to a single "| ID |" header and an 8-column separator.
2. **Rows in §3.1 with the ID written twice**, for example "| T1-3 | T1-3 | T1 Order list | …". There are 33 of them:
   - T0-1
   - T1-1 to T1-8
   - T1b-1, T1b-2
   - T1c-2, T1c-3
   - T1d-1 to T1d-5
   - T1f-2
   - T4-2
   - T5-1 to T5-8
   - T6-1 to T6-5

   **Fix:** remove the first copy in each row. T1c-1, T1f-1, T1f-3 and T4-1 are not doubled, because my edits to them failed. No row in §3.2 or §3.3 is doubled.
3. **A second paragraph explaining the IDs, at about line 329.** I added it starting "**Row IDs** (DS 0.2.0 OQ 1): …". It repeats the other agent's "**State IDs** (DS 0.2.0 OQ 1) …" paragraph at about line 331, and the scheme is the same.
   - **Fix:** remove my "Row IDs" paragraph.

After those fixes, the tables in §3.2 and §3.3 will have one cell more in the header than in their rows until fix 1 is done, so fix 1 is needed whatever else happens.

**Suggested next step:** let the other agent finish, then have one agent, either that one or me if you say so, make the three fixes above. They only remove text I added by accident, but they are removals, so I haven't made them without your go-ahead. Once they're done, that agent's change list and tablet ID map are the ones to pass to UI and Design Systems. Its ID scheme is the same as the one I had planned (T0-1 … T6-5 and OC-1 … OC-47).

**Questions:**
1. Should I make the three fixes once the other agent has stopped, or will that agent do them? I recommend leaving them to that agent, so only one agent edits the file.
2. Who reports to you on "Done means"? I recommend the other agent's report, since its edits are the complete set. Mine are only partial and now overlap with its work.
