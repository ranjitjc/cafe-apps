# QA run 2026-12-10_063759: order-ahead-tablet

- **Overall:** failed
- **Passed:** 42, **failed:** 1, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run) for 14 checks; HTML designs in docs/ui/ (opened from disk) for 29 checks
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| passcode-design.spec.ts › Passcode step (design) › every frame T0-2 to T0-14 and T0-17, the 390 px / 200% variants and the keyboard frames are present | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › page basics: lang, title, header (feature, source, design system version, assumptions) and no copy placeholders | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › index.html links the passcode screen | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › copy deck text is shown word for word in each frame (passcode.md 4.1) | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › field, labels, hints and attributes follow accessibility notes 1 to 6 on every frame with a field | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › state facts: invalid, busy, wrong, lockouts, success of lockout, offline, failure (passcode.md section 3 and 5) | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › axe (WCAG 2.2 AA) on every frame | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › targets are at least 24 px (WCAG 2.5.8) and 44 px (design system) in every frame | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › focus is visible: every control shows a ring on keyboard focus, and the drawn focus frames match UX | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › no horizontal scroll inside the 390 px frames (also at 200% text) and nothing cut off in any frame | passed |  |  |
| passcode-design.spec.ts › Passcode step (design) › the tries-left and keyboard frames keep field, message and button visible together | passed |  |  |
| passcode-hardening.spec.ts › Barista passcode hardening (app) › issue 4: client-chosen values (client id of a tablet, of a phone, of a refused hello) cannot forge a log line | passed |  |  |
| passcode-hardening.spec.ts › Barista passcode hardening (app) › issue 5a: a socket that sends no hello is closed after about 30 s (4004); a phone that said hello is not; the phone still works | passed |  |  |
| passcode-hardening.spec.ts › Barista passcode hardening (app) › issue 5b: 20 messages in 10 s are answered, the 21st closes the socket (1008); a fresh socket, a phone and a signed-in tablet are not capped | passed |  |  |
| passcode-hardening.spec.ts › Barista passcode hardening (app) › normal tablet use is unaffected: the passcode step left idle for 40 s still accepts the passcode; a tablet with a token left at "Show orders" for 40 s still opens the list | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-3 then T0-4: the tablet with no token and no server says it is offline, then shows the passcode step by itself; the step is accessible at 1194 px, 390 px and 200% text | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-6, T0-7, T0-9: show/hide, invalid entries (not counted, kept, a 9+ digit paste is not cut), wrong tries count down 4, 3, 2, 1 | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-7 focus rule (3.2 rule 3): after every invalid submit by tap, focus is in the field, also the second time in a row with the same message; Enter in the field submits | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-10 and T0-11: a tap (or Enter) on the blocked "Show orders" changes nothing; the lockout message, countdown and blocked controls stay until the countdown ends (passcode.md 3.1 rule 2, accessibility note 7) | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s) | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-15 and persistence: a correct passcode opens the order list, the token stays in the tablet across reloads, the passcode is never stored or logged; a second browser is asked again; the phone is untouched | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-5 and T0-16: a restart with a changed passcode signs the open tablet out (order screens gone, nothing sent), a restart with the same passcode does not, signing in again brings the list back | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-17: signed out and locked out together shows one focused message (T0-5) and the lockout inline; opening already locked is static, not announced | passed |  |  |
| passcode.spec.ts › Barista passcode, server security (app) › the barista role is unreachable without a valid token: no hello, bad tokens, customer sockets, dev messages, upgrade attempts | passed |  |  |
| passcode.spec.ts › Barista passcode, server security (app) › wrong tries are counted across separate connections, the fifth locks the cafe, the right passcode is refused while locked, and new connections see the lockout | passed |  |  |
| passcode.spec.ts › Barista passcode, server security (app) › device tokens: a token works on the server that issued it, tampered tokens do not, a changed passcode invalidates every token, the same passcode keeps them | failed | Error: tampered token (flipped) is refused<br>Received: true<br>Error: tampered token (flipped) gets auth_required<br>Error: tampered token (flipped) closed with 4003<br>Received: null | [error-context.md](artifacts/order-ahead-tablet-passcod-45c64-he-same-passcode-keeps-them-chromium/error-context.md) |
| passcode.spec.ts › Barista passcode, server security (app) › limits on unauthenticated messages: not JSON, binary, 70 KB, an over-long entry; and how much an unauthenticated client can send without a throttle | passed |  |  |
| passcode.spec.ts › Barista passcode, server security (app) › the origin check is intact and the barista role is still not reachable with an allowed origin | passed |  |  |
| passcode.spec.ts › Barista passcode, server security (app) › start-up: no passcode on a network address refuses to start; a bad passcode refuses; the messages are plain and never contain the passcode | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1194x834 › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1024x768 › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1366x1024 › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1194x834 with text at 200% › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1024x768 with text at 200% › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| sound-banner.spec.ts › Tablet sound-off banner (app), 390 wide, text at 200% › T1-8: "Turn on sounds" breaks between words only and the page does not scroll sideways | passed |  |  |
| sound-banner.spec.ts › Tablet sound-off banner (app), 1024 wide, text at 200% › T1-8: "Turn on sounds" breaks between words only and the page does not scroll sideways | passed |  |  |
| sound-banner.spec.ts › Tablet sound-off banner (app), 1194 wide, text at 200% › T1-8: "Turn on sounds" breaks between words only and the page does not scroll sideways | passed |  |  |
| states.spec.ts › Tablet states (app) › T1-3 empty board is accessible and says what to expect | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-1, OC-7, OC-11, OC-17: Just in, Start making with Undo, Mark ready, Mark picked up; names follow "{label}, {target}" | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-19 customer cancels: Check this order, 1 order to check, Got it moves it on; Canceled by customer | passed |  |  |
| states.spec.ts › Tablet states (app) › T1d-1 and T1d-2 offline: banner is a status, actions are aria-disabled with the visible reason, then back online | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-25 Running late and OC-28 Pickup overdue: tags, Add 5 min, accessible | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-29 closing sweep: orders leave the board and Finished today shows the reasons | passed |  |  |
