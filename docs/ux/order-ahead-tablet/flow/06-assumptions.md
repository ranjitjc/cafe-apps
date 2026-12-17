> Part of [Counter tablet: order-ahead flow (`order-ahead-tablet`)](../flow.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 6. Assumptions

| # | Assumption | How to validate |
| --- | --- | --- |
| TA1 | The tablet stays powered, on and in the browser all day, and may be reloaded now and then. | Ask the owner; observe at the counter. |
| TA2 | Peak load is roughly 20 active orders, so one grouped list works without search (confirmed for Finished today: no search). | Ask the owner for peak volume; revisit if higher. |
| TA3 | The tablet sits on the barista's side of the counter, so no lock or sign-in is needed (contract A4). | Confirm with the owner. |
| TA4 | Baristas find orders at handover by first name and order number. | Walk through a handover with a barista. |
| TA5 | The browser needs one tap before it can play sound; T0 provides it after every reload. | Build checks on the target tablet browser. |
| TA6 | The affected-orders list in T3 and T6 is a preview from the tablet's current data. The server applies B8 to whatever matches when the request arrives, and the result shows on the cards. A difference can only come from changes in the last few seconds. | Build confirms. A server-side preview could be added if needed. |
| TA7 | Few enough orders are affected by one B8 that listing them all in the dialog is readable. | Observe; if lists get long, show a count with the first few. |
| TA8 | Whether Later today is collapsed or expanded is kept on the tablet for the session only (until a reload brings back T0), not stored on the server. With one shared tablet (TA3), that is enough. | Build confirms; revisit if a second tablet is added. |
| TA9 | With one shared tablet (TA3), keeping "Just in" and "Time to start" in the tablet's own browser storage (2.5 rule 8) is enough to carry them through a reload; they don't need the server. Browser storage normally survives a reload. | Build checks on the target tablet browser that storage survives a reload and a browser restart. Revisit (move cues to the server) if a second tablet is added. |

---
