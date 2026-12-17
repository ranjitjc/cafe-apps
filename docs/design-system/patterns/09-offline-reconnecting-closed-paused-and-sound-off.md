> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 9. Offline, reconnecting, closed, paused and sound off

**Uses:** [banner](../components/09-banner.md#9-banner) (offline, closed, paused, sound off, info), [blocked controls](15-blocked-controls.md#15-blocked-controls), [order card](../components/07-order-card.md#7-order-card) offline state.

| Situation (contract) | Phone | Tablet |
| --- | --- | --- |
| Offline (§5.5) | Page-level offline banner, sticky, "You're offline. Last updated {time}."; order and pay actions blocked with reasons; content kept | Page-level offline banner, sticky, "Tablet offline. Last updated {time}. Orders may be out of date."; every order and menu action and "Got it" blocked with "Can't be used while the tablet is offline."; Undo removed |
| Reconnecting (§5.5) | Same banner, text in place "Reconnecting…" with an inline loading indicator | Still offline and retrying: the offline line stays and "Reconnecting…" shows with it; blocked reason stays "Can't be used while the tablet is offline." |
| Refreshing after reconnect (tablet T1-6, 0.3.0) | (phone: content refreshes in place, P1-9, P6-N3) | Connected, still fetching: the same offline banner **drops** the "Tablet offline. Last updated {time}. Orders may be out of date." line and keeps "Reconnecting…" with its loading indicator; the paused line, if shown, stays until the fetch finishes (S6). Every order and menu action and "Got it" stay blocked, with the reason **replaced in place** by "Can't be used until the tablet is back online." (`blocked.refreshing`). On T1, T2 and T5. When the fetch finishes: reasons go, then "Back online." or "Back online. Customers can order again." |
| Offline, ordering paused (S5) | (phone sees the paused banner below) | Extra line inside the offline banner: "Customers can't order ahead until the tablet is back online." |
| Back online (§5.5, S6) | Banner goes; content refreshes in place; changes announced once | Offline banner replaced by an info banner "Back online." or "Back online. Customers can order again.", cleared after `--banner-auto-clear-duration`; offline-time changes get their attention cues |
| First load offline (§5.5) | Offline banner in the content area, no "Last updated", automatic retry | Same, with the copy deck's retry line |
| Server unreachable (§5.5) | Offline banner, "We can't take orders right now. Please try again in a few minutes." | Behaves as offline |
| Closed (S9, OQ 15) | Page-level **closed** banner on P1 to P5, "We're closed. Ordering ahead opens at {time}."; paying blocked (P5-8) | Nothing extra (tablet flow §2.13) |
| Ordering paused (S5) | Page-level paused banner on P1 to P5; paying blocked (P5-9); cart kept | (offline banner, above) |
| Ordering resumes (S6) | Info banner, dismissible with a "Close" button (accessible name "Close message"), replaces the paused banner | (back online, above) |
| Sound blocked (tablet flow §2.5 rule 6) | — | Page-level **sound off** banner, "Order sounds are off." with secondary "Turn on sounds"; stays until sound works |

- Phone ordering banners: one at a time, priority offline / reconnecting / server unreachable, then closed, then paused (phone flow §4.1).
- Never queue order actions while offline (contract §5.5); controls stay visibly blocked instead.
- Banners use `role="status"`; each change is announced once.

---
