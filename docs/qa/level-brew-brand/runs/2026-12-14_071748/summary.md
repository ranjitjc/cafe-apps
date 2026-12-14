# QA run 2026-12-14_071748: level-brew-brand

- **Overall:** failed
- **Passed:** 76, **failed:** 5, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run) for 14 checks; HTML designs in docs/ui/ (opened from disk) for 67 checks
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| assets.spec.ts › PWA assets, files (design) › the three colour roles the icons use exist in tokens.css and are the brand values | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › badge-96.png: 96x96 with an alpha channel, transparent corners, one colour | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › favicon.svg: resolved colours from the tokens, nothing external | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › favicon.ico holds 32 and 16 px images (PNG), each with the brand colours; the tablet copy is the same file | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › contrast of the icon parts on Espresso (WCAG 1.4.11 as a guide: 3:1) | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › apple-touch-icon.png: 180x180, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › icon-192.png: 192x192, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › manifest on disk: names, colours, three icons whose files exist at the declared sizes | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › icon-512.png: 512x512, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| assets.spec.ts › PWA assets, files (design) › icon-maskable-512.png: 512x512, opaque, Espresso corners, cup and level line in token colours, drawn inside the safe circle | passed |  |  |
| boards.spec.ts › Index (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Index (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Index (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Index (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Index (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Index (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Index (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Index (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Index links (design) › index links the three boards, the targets exist, and each board links back | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › axe WCAG 2.2 AA scan | passed |  |  |
| contrast.spec.ts › Contrast by script (design) › Direction B Graphite: recompute every ratio | passed |  |  |
| contrast.spec.ts › Contrast by script (design) › Direction A Roast: recompute every ratio | failed | Error: role pairs below AA<br>- text-link on selected-bg (link on selected row): 4.351 < 4.5 | [test-failed-1.png](artifacts/level-brew-brand-contrast--84fbc-Roast-recompute-every-ratio-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-contrast--84fbc-Roast-recompute-every-ratio-chromium/error-context.md) |
| final-values.spec.ts › Direction A final values (data) › the claims UI made | failed | Error: board value #0868A0 lowest is 4.35<br>Received: 4.23 | [error-context.md](artifacts/level-brew-brand-final-val-1cdaa-ues-data-the-claims-UI-made-chromium/error-context.md) |
| contrast.spec.ts › Contrast by script (design) › Direction C Sunshine: recompute every ratio | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › every pair recomputed: UI number vs exact, threshold, pass/fail | passed |  |  |
| icon.spec.ts › Icons (design) › files present | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg (favicon): markup, geometry, colours | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon-monochrome.svg (monochrome): markup, geometry, colours | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon-maskable.svg (maskable): markup, geometry, colours | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg renders at 16 px | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon.svg (master): markup, geometry, colours | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › roles: compare with tokens.css colour roles | failed | Error: roles in the values file not in tokens.css<br>- --color-bg-page<br>- --color-surface<br>- --color-surface-sunken<br>- --color-surface-disabled<br>- --color-surface-inverse<br>- --color-scrim<br>- --color-text<br>- --color-text-muted<br>- --color-text-disabled<br>- --color-text-on-fill<br>- --color-text-inverse<br>- --color-text-link<br>- --color-border-subtle<br>- --color-border-control<br>- --color-focus<br>- --color-focus-inverse<br>- --color-brand-accent<br>- --color-action-primary<br>- --color-action-primary-hover<br>- --color-action-primary-active<br>- --color-action-primary-subtle<br>- --color-action-destructive<br>- --color-action-destructive-hover<br>- --color-action-destructive-active<br>- --color-selected-border<br>- --color-selected-bg<br>- --color-info-strong<br>- --color-info-subtle<br>- --color-info-text<br>- --color-success-strong<br>- --color-success-subtle<br>- --color-success-text<br>- --color-warning-strong<br>- --color-warning-subtle<br>- --color-warning-text<br>- --color-error-strong<br>- --color-error-subtle<br>- --color-error-text<br>- --color-neutral-strong<br>- --color-neutral-subtle<br>- --color-neutral-text<br>- --color-attention-border<br>- --color-attention-bg<br>- --color-status-received<br>- --color-status-being-made<br>- --color-status-ready<br>- --color-status-picked-up<br>- --color-status-cancelled<br>- --color-flag-bg<br>- --color-flag-border<br>- --color-flag-icon<br>- --color-item-unavailable-bg<br>- --color-item-unavailable-text<br>- --color-item-swapped-bg<br>- --color-item-swapped-text<br>- --color-item-refunded-bg<br>- --color-item-refunded-text<br>- --color-countdown-track<br>- --color-countdown-fill<br>- --color-countdown-fill-low | [error-context.md](artifacts/level-brew-brand-final-val-ee966-ith-tokens-css-colour-roles-chromium/error-context.md) |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › palette: names unique, hex format, every role names a palette entry, luminance matches | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg renders at 32 px | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › push notification text from the server code: title "Order {n}", locked bodies, no brand name or old name (strings.ts) | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › phone: title, theme-color, manifest, icons (any and maskable), apple-touch-icon and favicons answer with the declared sizes | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › tablet: title and favicon links answer; no manifest or Home Screen name is promised | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › phone: both woff2 files load from the app origin with the right type, document.fonts has them loaded, and nothing leaves the machine | passed |  |  |
| rebrand-app.spec.ts › Rebrand: head, manifest, icons (app) › order-number page title: "Order {n} · LEVEL Brew"; cart title; no old name anywhere on the phone pages | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › tablet: both woff2 files load from the app origin with the right type, document.fonts has them loaded, and nothing leaves the machine | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › phone: headings are Fraunces (soft), body and badges Public Sans, order number, prices and times Public Sans with tabular figures | passed |  |  |
| rebrand-app.spec.ts › Rebrand: fonts and no outside requests (app) › tablet: "Orders" and group headings Fraunces; the clock, order numbers and times Public Sans with tabular figures; first name is a Title word | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › the hidden radio and checkbox of the option rows (Build moved them to start-4): real taps, forced checks and the keyboard all work; the input is the element at its own centre | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › reflow at 320 px wide (menu, item, cart, order page): no sideways scroll, nothing cut off | passed |  |  |
| rebrand-app.spec.ts › Rebrand: tablet screens at 1194 x 834 (app) › tablet at 200% text and the 390 px width (the start of the supported range): no cut-off on the start screen and the board | failed | Error: tablet start at 390, text 200%: page is wider than the viewport (WCAG 1.4.10): div.grid.grid-cols-layout-tablet-columns.gap-x-layout-grid-gap right=576 "OrdersTap Show orders so the t" \| h1.text-heading.font-bold.text-text right=429 "Orders" \| p.text-body.text-text right=429 "Tap Show orders so the tablet " \| p.mt-4.w-full right=429 "Show orders" \| button.inline-flex.items-center.justify-center right=429 "Show orders" \| span.inline-flex.min-w-0.max-w-full right=397 "Show orders"<br>Received:    186 | [test-failed-2.png](artifacts/level-brew-brand-rebrand-a-8451e--start-screen-and-the-board-chromium/test-failed-2.png), [test-failed-1.png](artifacts/level-brew-brand-rebrand-a-8451e--start-screen-and-the-board-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-rebrand-a-8451e--start-screen-and-the-board-chromium/error-context.md) |
| rebrand-app.spec.ts › Rebrand: contrast of Ready, Being made and Picked up by pixels (app) › the fill really painted on screen has the contrast the README states (read from a screenshot, not the CSS) | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › menu, item, cart, pickup, pay: axe 2.2 AA, targets, focus, computed contrast, links; screenshots of menu and cart | failed | Error: axe-core WCAG 2.2 AA violations<br>- target-size (serious): All touch targets must be 24px large, or leave sufficient space [wcag22aa, wcag258] at a[href$="toastie"] | [test-failed-2.png](artifacts/level-brew-brand-rebrand-a-2ef53-creenshots-of-menu-and-cart-chromium/test-failed-2.png), [test-failed-1.png](artifacts/level-brew-brand-rebrand-a-2ef53-creenshots-of-menu-and-cart-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-rebrand-a-2ef53-creenshots-of-menu-and-cart-chromium/error-context.md) |
| rebrand-app.spec.ts › Rebrand: tablet screens at 1194 x 834 (app) › start, board (Received, Being made, Ready), order detail, Finished today: axe 2.2 AA, targets, focus, computed contrast, badges; screenshots of start and board | passed |  |  |
| rebrand-app.spec.ts › Rebrand: phone screens at 390 px with the new radius and fonts (app) › order page through all five statuses: badge fill = token, label + icon, contrast; axe, targets, focus on each; screenshots of Received, Being made, Ready, Picked up | passed |  |  |
