# QA run 2026-12-14_075701: level-brew-brand

- **Overall:** failed
- **Passed:** 99, **failed:** 2, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run) for 25 checks; HTML designs in docs/ui/ (opened from disk) for 76 checks
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| assets.spec.ts › PWA assets, files (design) › the three colour roles the icons use exist in tokens.css and are the brand values | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › badge-96.png: 96x96 with an alpha channel, transparent corners, one colour | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › contrast of the icon parts on Espresso (WCAG 1.4.11 as a guide: 3:1) | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › favicon.svg: resolved colours from the tokens, nothing external | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › favicon.ico holds 32 and 16 px images (PNG), each with the brand colours; the tablet copy is the same file | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › apple-touch-icon.png: 180x180, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › icon-192.png: 192x192, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › manifest on disk: names, colours, three icons whose files exist at the declared sizes | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › icon-512.png: 512x512, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › icon-maskable-512.png: 512x512, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| boards.spec.ts › Index (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Index (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Index (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Index (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Index (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Index (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Index (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Index (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Index links (design) › index links the three boards, the targets exist, and each board links back | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › axe WCAG 2.2 AA scan | passed |  |  |
| final-recheck-design.spec.ts › Issue 6: frame headers name design system 0.8.0 (design) › order-ahead-phone: every frame header and preview.css name 0.8.0 | passed |  |  |
| final-recheck-design.spec.ts › Issue 6: frame headers name design system 0.8.0 (design) › order-ahead-tablet: every frame header and preview.css name 0.8.0 | passed |  |  |
| contrast.spec.ts › Contrast by script (design) › Direction A Roast: recompute every ratio | passed |  |  |
| contrast.spec.ts › Contrast by script (design) › Direction B Graphite: recompute every ratio | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › the claims UI made | passed |  |  |
| final-recheck-design.spec.ts › Issue 3: blocked option name in the P2 frame (design) › every blocked option row (surface-disabled) draws its name in `text` (#281810) at >= 4.5 | passed |  |  |
| contrast.spec.ts › Contrast by script (design) › Direction C Sunshine: recompute every ratio | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › roles: compare with tokens.css colour roles | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › palette: names unique, hex format, every role names a palette entry, luminance matches | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › every pair recomputed: UI number vs exact, threshold, pass/fail | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| frames.spec.ts › Rebranded frames (design) › order-ahead-phone/index: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack | passed |  |  |
| icon.spec.ts › Icons (design) › files present | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg (favicon): markup, geometry, colours | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon-monochrome.svg (monochrome): markup, geometry, colours | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon-maskable.svg (maskable): markup, geometry, colours | passed |  |  |
| frames.spec.ts › Rebranded frames (design) › order-ahead-phone/p2-item-options: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack | passed |  |  |
| frames.spec.ts › Rebranded frames (design) › order-ahead-phone/p3-basket: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon.svg (master): markup, geometry, colours | passed |  |  |
| frames.spec.ts › Rebranded frames (design) › order-ahead-phone/p6c-cancel-confirmation: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg renders at 16 px | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg renders at 32 px | passed |  |  |
| frames.spec.ts › Rebranded frames (design) › order-ahead-phone/p6-order-page: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack | passed |  |  |
| frames.spec.ts › Rebranded frames (design) › order-ahead-tablet/passcode: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 320 px wide, text at 200% (app) › P2 Latte rows: every row ends inside the screen, no sideways scroll, the price stays inside its row at the inline end (wrapped under the name when needed); a long label wraps | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 390 px wide, text at 200% (app) › P2 Latte rows: every row ends inside the screen, no sideways scroll, the price stays inside its row at the inline end (wrapped under the name when needed); a long label wraps | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 320 px wide, text at 200% (app) › cart with three lines at 200%: no row wider than the screen (cart rows are the other row-like part) | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 390 px wide, text at 200% (app) › cart with three lines at 200%: no row wider than the screen (cart rows are the other row-like part) | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 390 px wide, text at 200% (app) › swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts) | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 320 px wide, text at 200% (app) › swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts) | failed | Error: swap confirmation at 320: nothing past the screen edge<br>- fieldset.flex.min-w-0.flex-col "MilkWhole milk2% milkOat milkU" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "Whole milk" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "2% milk" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "Oat milkUnavailable+$0.40" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "Soy milk+$0.40" 32..324 of 320<br>Error: swap confirmation at 320: no sideways scroll<br>Received:    324 | [test-failed-2.png](artifacts/level-brew-brand-final-rec-901de-f-the-other-row-like-parts--chromium/test-failed-2.png), [test-failed-1.png](artifacts/level-brew-brand-final-rec-901de-f-the-other-row-like-parts--chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-final-rec-901de-f-the-other-row-like-parts--chromium/error-context.md) |
| final-recheck.spec.ts › Issue 3: a blocked option name is `text` on surface-disabled (app) › mark Oat milk unavailable from an order; on the phone menu the Oat milk row is disabled, its name is text on surface-disabled at >= 4.5, the control keeps the disabled look | passed |  |  |
| final-recheck.spec.ts › Blocked option row at large text (app) › add mode, Oat milk unavailable: the blocked row (name, Unavailable tag, price) stays inside the screen at 320 px wide, text at 200% | failed | Error: row "Whole milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: row "2% milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: row "Oat milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: row "Soy milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: no sideways scroll<br>Received:    324 | [test-failed-2.png](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/test-failed-2.png), [test-failed-1.png](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/test-failed-1.png), [test-failed-3.png](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/test-failed-3.png), [error-context.md](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/error-context.md) |
| final-recheck.spec.ts › Blocked option row at large text (app) › add mode, Oat milk unavailable: the blocked row (name, Unavailable tag, price) stays inside the screen at 390 px wide, text at 200% | passed |  |  |
| final-recheck.spec.ts › Issue 5: links (app) › inline links and a.btn are underlined; a.row and a.ocard--summary are exempt; computed on the phone and the tablet | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › phone: title, theme-color, manifest, icons (any and maskable), apple-touch-icon and favicons answer with the declared sizes | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › push notification text from the server code: title "Order {n}", locked bodies, no brand name or old name (strings.ts) | passed |  |  |
| final-recheck.spec.ts › Numerals fix: order numbers inside headings (app) › tablet T2 heading and phone order heading: digits in Public Sans with tabular figures, text and accessible name unchanged | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › order-number page title: "Order {n} · LEVEL Brew"; cart title; no old name anywhere on the phone pages | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › phone: both woff2 files load from the app origin with the right type, document.fonts has them loaded, and nothing leaves the machine | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › tablet: both woff2 files load from the app origin with the right type, document.fonts has them loaded, and nothing leaves the machine | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › phone: headings are Fraunces (soft), body and badges Public Sans, order number, prices and times Public Sans with tabular figures | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › reflow at 320 px wide (menu, item, cart, order page): no sideways scroll, nothing cut off | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › the hidden radio and checkbox of the option rows (Build moved them to start-4): real taps, forced checks and the keyboard all work; the input is the element at its own centre | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › tablet: title and favicon links answer; no manifest or Home Screen name is promised | passed |  |  |
| rebrand-app.spec.ts › Rebrand: tablet screens at 1194 x 834 (app) › tablet at 1194 with text at 200%: no cut-off on the start screen and the board | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › tablet: "Orders" and group headings Fraunces; the clock, order numbers and times Public Sans with tabular figures; first name is a Title word | passed |  |  |
| rebrand-app.spec.ts › Rebrand: contrast of Ready, Being made and Picked up by pixels (app) › the fill really painted on screen has the contrast the README states (read from a screenshot, not the CSS) | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › menu, item, cart, pickup, pay: axe 2.2 AA, targets, focus, computed contrast, links; screenshots of menu and cart | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › order page through all five statuses: badge fill = token, label + icon, contrast; axe, targets, focus on each; screenshots of Received, Being made, Ready, Picked up | passed |  |  |
| rebrand-app.spec.ts › Rebrand: tablet screens at 1194 x 834 (app) › start, board (Received, Being made, Ready), order detail, Finished today: axe 2.2 AA, targets, focus, computed contrast, badges; screenshots of start and board | passed |  |  |
