**Agent role:** build  
**Task:** rows, push hosts, DS 0.6.7 docs commit  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

All five items are done and committed on `claude/order-ahead-phase6`, not pushed. Root checks pass on Node 22. Overflow measures 0 px everywhere you listed. The push host list changed in two places, and one new entry (`jmt17.google.com`) is not confirmed against Chromium's current source.

**1. Design-system docs.** The four 0.6.7 files were the only changes in `docs/design-system`, so I committed them as `b6601c2`.

**2. Cart item row and tablet menu entry row.** Neither followed the rule, so I changed both.
- **`ItemRow`, actions `below`:** the line is now a wrapping row. The text uses `row-leading`. The price is `flex-none ms-auto`, so it drops under the text when the line is full.
- **`MenuEntryRow`:** the title group uses `row-leading`. The button sits in a `flex-none ms-auto` wrapper (`data-part="entry-action"`), so it wraps under the title.
- **"Inline end" vs "inline start":** the DS text in `components.md` §6 says wrapped parts sit at the inline end, but your brief said inline start. I followed the DS text. If you want inline start, Design Systems would need to change the rule.
- **Tests:** two new tests in `ListRow.test.tsx`. The design-system package now has 198 tests (was 196).
- **Measurement:** a throwaway Playwright script in the scratchpad (`measure.mjs`, not in the repo). It builds the production apps, starts the real server and previews, and sets `html{font-size:200%}`. I did not run QA's specs.

| Screen | Width | Overflow |
| --- | --- | --- |
| Phone menu | 390 and 320 | 0 px |
| P2 option rows | 390 and 320 | 0 px |
| Phone cart (two items, Change and Remove) | 390 and 320 | 0 px |
| Phone order page with the P6-N9 banner (banner was present) | 390 and 320 | 0 px |
| Tablet T2 | 1024 | 0 px |
| Tablet T5 | 1024 | 0 px |

I also looked at screenshots. The cart price wraps under the item text at the end, and the T5 button wraps under the title. At 1024 px with 200% text the T5 "Mark unavailable" button is as wide as the row, so it fills the row.

**3. Push host allow-list.** The list is now:

| Entry | Evidence | Confirmed? |
| --- | --- | --- |
| `fcm.googleapis.com` | An old Chromium branch's `push_messaging_constants.cc` (`https://fcm.googleapis.com/fcm/send/`) and Pushpad's list. | Yes for Chrome. Opera, Brave, Samsung Internet and Edge use it per third-party sources only. |
| `jmt17.google.com` (new) | Third-party GitHub reports that quote the Chromium source. They say Chromium Beta, Dev, Canary and unbranded builds use it, and Stable does not. | **Not confirmed.** I couldn't reach Chromium's current source. I added it because it is a Google host and a missing entry silently stops notifications on those channels. |
| `push.services.mozilla.com` | Mozilla autopush docs and Mozilla's VAPID blog post show `updates.push.services.mozilla.com/wpush/...`, which this entry covers. | Yes. The `mozaws.net` stage and dev hosts are not production, so they are not listed. |
| `push.apple.com` (was `web.push.apple.com`) | Apple's Web Push documentation and the WebKit blog both say to allow `*.push.apple.com`. | Yes for the `push.apple.com` domain. The exact `web.push.apple.com` name is from third-party sources only. |
| `notify.windows.com` | Microsoft's WNS overview says a channel must be on this domain and the sub-domain changes. | Yes for WNS. That Edge uses WNS for web push is from third-party reports only. Both this entry and `fcm.googleapis.com` are listed. |

- **MDN:** its Push API and `PushSubscription.endpoint` pages name no host, so they confirm nothing.
- **Matching and tests:** whole-label matching is unchanged. `protocol.test.ts` allows the real endpoint shapes and refuses look-alikes such as `jmt17.google.com.evil.example`, `evilpush.apple.com`, `evilnotify.windows.com` and plain `google.com`.
- **Notes:** the table and sources are in `docs/build/order-ahead.md` §9.8. Each entry also has a source comment above `KNOWN_PUSH_HOST_SUFFIXES` in `packages/orders/src/protocol.ts`.
- **Other browsers:** a browser on a host not listed needs `PUSH_ALLOWED_HOST_SUFFIXES`.

**4. Root checks (Node 22.23.5).**
- `pnpm typecheck`: pass.
- `pnpm lint`: 0 errors, 19 known warnings, Prettier clean.
- `pnpm test`: 1133 passed (`@kirks/orders` 561, `@kirks/server` 101, `@kirks/design-system` 198, phone 165, tablet 108).
- `pnpm build`: pass.
- `pnpm tokens:check`: in sync.
- I did not run `pnpm test:e2e`.
- **Possible e2e impact:** the `ItemRow` and `MenuEntryRow` markup changed (extra wrapper, `data-part="entry-action"`). Role and name locators should be unaffected. The push allow-list change only adds hosts.

**5. Commits** (explicit paths, trailer included):
- `b6601c2` Docs: design system 0.6.7
- `b73b0ef` Design system: item row price and menu entry button wrap at large text (`ListRow.tsx`, `ListRow.test.tsx`)
- `d1dda7c` Push allow-list (`protocol.ts`, `protocol.test.ts`)
- `c8e8df8` Docs: build notes for the follow-up batch (§9.8 and new §12.8)

The working tree still has the UX agent's `docs/ux/order-ahead/order-contract.md` edit and QA's untracked `docs/qa/` and `tests/qa/order-ahead*/`. I left all of them untouched and unstaged.

**Question.** Should `jmt17.google.com` stay? My recommendation is yes. Remove it if only Chrome Stable matters, because I couldn't confirm it from Chromium's own source. Owner: you, via the Chief of Staff.
