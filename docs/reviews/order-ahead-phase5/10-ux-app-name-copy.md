**Agent role:** ux  
**Task:** app name copy  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I added the app name keys to the phone copy deck and bumped the revision to 2026-12-05c.

**File changed (one only):** /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md

**Keys and exact strings** (new rows at the top of copy deck section 5.2, "New screen copy"):

| Key | Used for | Text |
| --- | --- | --- |
| `app.name` | Manifest `name` (the Android install prompt and splash screen) | Kirk's Cafe |
| `app.short_name` | Manifest `short_name` and `<meta name="apple-mobile-web-app-title">` (the name under the Home Screen icon) | Kirk's Cafe |
| `app.title` | Browser tab `<title>` on every phone screen (also shows in the app switcher and bookmarks) | Kirk's Cafe |

The note on `app.short_name` says the name is 11 characters, including the space and apostrophe. It also says to keep it to 12 or fewer, and to write a shorter form there if the name ever gets longer, rather than letting it be cut off under the icon. All three use a straight apostrophe, like the rest of the deck. There was no tab-title key before, so `app.title` is new rather than a confirmation of an existing one.

**Sections changed:**
- **Header status line:** now revision 2026-12-05c; 2026-12-05b moved into "Previous".
- **Copy deck 5.2:** the three new rows.
- **Section 10, Build (phone):** a new "App name" bullet that maps each key to its manifest field or HTML tag. It confirms the Design System 0.4.0 proposal (patterns.md §19.1), so nothing Build already uses changes. It also says that `{cafe site}` in `order.saved_here` stays a placeholder (CoS Q12): it means the site's web address, not the app name.
- **Section 10, Translation:** the `app.*` strings are the cafe's name and stay the same in every language unless the owner says otherwise.
- **Section 11 change log:** a new 2026-12-05c entry.

**Done means:**
- The keys and strings are in copy deck 5.2.
- The revision is bumped to 2026-12-05c and the change log has the new entry.

**Key decisions:**
- I used one fixed tab title for the whole site. Titles per screen (for example "Menu · Kirk's Cafe") aren't needed in this revision, because each screen's heading already tells the customer where they are. If you want them later, it's a small follow-up.
- I left `{cafe site}` as a placeholder because it's a different thing from the app name.

**Open questions:** none blocking. One optional decision: do you want titles per screen ("{screen heading} · Kirk's Cafe") in a later revision? I recommend not doing it now.

**Notes for other specialists:**
- **Design Systems:** patterns.md §19.1 still marks the name as "copy: UX to confirm". It can now point to `app.name` and `app.short_name` in the phone copy deck. I didn't edit it because it's outside `docs/ux/`.
- **Build:** no code change is needed if it already uses "Kirk's Cafe" for all three. If it doesn't, it should take these three strings from the keys above.

Nothing was deleted.
