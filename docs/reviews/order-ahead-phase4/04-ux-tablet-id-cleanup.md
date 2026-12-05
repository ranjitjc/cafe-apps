**Agent role:** ux  
**Task:** Clean up duplicate tablet ID column  
**Date:** 2026-12-04

---

I fixed the duplication in the tablet flow, and all your checks pass. I changed only `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md`.

Everything matched your description, so I didn't need to stop. Each of the 33 rows you listed had its ID twice, and the other four 3.1 rows (T1c-1, T1f-1, T1f-3, T4-1) had it once. No row in 3.2 or 3.3 was doubled. The file has no escaped pipes, so the cell counts are reliable.

**What I changed:**
1. **Table headers:** all three state-inventory headers now have a single "| ID |" column, and each separator row has a matching 8 cells.
2. **Doubled rows:** in each of the 33 rows I removed only the leading duplicate ID cell. I did this one targeted edit per row, so the rest of each row is untouched.
3. **The two paragraphs:** the "**Row IDs**" paragraph had one fact the "**State IDs**" paragraph didn't: OC IDs apply to both the card (T1a) and the detail (T2). I merged that into "State IDs", which now reads "Order card rows use **OC**, apply to both the card (T1a) and the detail (T2), and are numbered in one run across 3.2 and 3.3 (OC-1 to OC-47)." I then removed the "Row IDs" paragraph. Its other points were already covered: the ID format, mirroring the phone's P-IDs, OC-1 to OC-47, and that IDs are never shown on screen. "Unique" is implied by "never reused or renumbered".
4. **§10 change log:** I added the row "Removed a duplicated ID column and paragraph left by overlapping edits; no content change." It is dated 2026-12-04 and labelled revision "Phase 4, 2026-12-04b", the same label as the row above it, because this is a fix within that revision. Change the label if you want a separate revision.

**Before and after counts:**

| Table | Rows (before / after) | Header cells (before / after) | Rows with the ID twice (before / after) |
| --- | --- | --- | --- |
| 3.1 | 37 / 37 | 9 / 8 | 33 / 0 |
| 3.2 | 35 / 35 | 9 / 8 | 0 / 0 |
| 3.3 | 21 / 21 | 9 / 8 | 0 / 0 |

- **Before:** the 33 doubled rows had 9 cells and the other 60 rows had 8, so nothing lined up with the 9-cell headers.
- **After:** a pattern search finds 93 rows starting with an ID, and all 93 have exactly 8 cells, matching their header.
- **One ID per row:** no row has an ID in its second cell, and no "| ID | ID" header is left.
- **93 unique IDs:**
  - 3.1: T0-1, T1-1 to T1-8, T1b-1 to T1b-2, T1c-1 to T1c-3, T1d-1 to T1d-5, T1f-1 to T1f-3, T4-1 to T4-2, T5-1 to T5-8, T6-1 to T6-5.
  - 3.2: OC-1 to OC-35.
  - 3.3: T2-1 to T2-2, T3-1 to T3-6, T1f-4, OC-36 to OC-47.
- **No stray rows:** each table's rows run continuously from its header, so there are no rows without an ID.

**Nothing else changed:** every edit was an exact match on one unique piece of text, so no other text could be touched. However, I had no shell, so I couldn't run `git diff` to confirm it independently. If you diff against HEAD, you'll also see the earlier uncommitted Phase 4 edits, because the file was already modified (as was the phone flow, which I didn't touch). A useful quick check is that the diff of my edits should only show the 3 header and 3 separator lines, the 33 row starts, the paragraph merge, and the change-log row.

I didn't spot anything else wrong in the parts I read, and there are no open questions.

**For UI and Design Systems:** nothing in the content changed. IDs, copy and row order are the same, so their references by state ID still hold.
