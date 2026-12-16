# QA run 2026-12-14_062630: level-brew-brand

- **Overall:** failed
- **Passed:** 50, **failed:** 6, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| boards.spec.ts › Index (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Index (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Index (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Index (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Index (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Index (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Index (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Index (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › loads offline: no network, no console or page errors, files only from the brand folder | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › page basics, headings and landmarks | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › reflow at 320 px (informational: boards are desktop documents) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Index links (design) › index links the three boards, the targets exist, and each board links back | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › every pair recomputed: UI number vs exact, threshold, pass/fail | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › the claims UI made | failed | Error: board value #0868A0 lowest is 4.35<br>Received: 4.23 | [error-context.md](artifacts/level-brew-brand-final-val-1cdaa-ues-data-the-claims-UI-made-chromium/error-context.md) |
| contrast.spec.ts › Contrast by script (design) › Direction B Graphite: recompute every ratio | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › roles: compare with tokens.css colour roles | failed | Error: roles in the values file not in tokens.css<br>- --color-brand-accent | [error-context.md](artifacts/level-brew-brand-final-val-ee966-ith-tokens-css-colour-roles-chromium/error-context.md) |
| contrast.spec.ts › Contrast by script (design) › Direction C Sunshine: recompute every ratio | passed |  |  |
| contrast.spec.ts › Contrast by script (design) › Direction A Roast: recompute every ratio | failed | Error: role pairs below AA<br>- text-link on selected-bg (link on selected row): 4.351 < 4.5 | [test-failed-1.png](artifacts/level-brew-brand-contrast--84fbc-Roast-recompute-every-ratio-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-contrast--84fbc-Roast-recompute-every-ratio-chromium/error-context.md) |
| icon.spec.ts › Icons (design) › favicon.svg (favicon): markup, geometry, colours | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon-monochrome.svg (monochrome): markup, geometry, colours | failed | Error: level-brew-icon-monochrome.svg viewBox<br>Received: "0 0 96 96" | [test-failed-1.png](artifacts/level-brew-brand-icon-Icon-d8c2b-ome-markup-geometry-colours-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-icon-Icon-d8c2b-ome-markup-geometry-colours-chromium/error-context.md) |
| icon.spec.ts › Icons (design) › files present | passed |  |  |
| final-values.spec.ts › Direction A final values (data) › palette: names unique, hex format, every role names a palette entry, luminance matches | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg renders at 16 px | passed |  |  |
| icon.spec.ts › Icons (design) › favicon.svg renders at 32 px | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon-maskable.svg (maskable): markup, geometry, colours | failed | Error: level-brew-icon-maskable.svg maskable within 32% radius (brief)<br>Received:    0.3239340393835416 | [test-failed-1.png](artifacts/level-brew-brand-icon-Icon-84d0c-ble-markup-geometry-colours-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-icon-Icon-84d0c-ble-markup-geometry-colours-chromium/error-context.md) |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| icon.spec.ts › Icons (design) › level-brew-icon.svg (master): markup, geometry, colours | failed | Error: page.evaluate: EncodingError: The source image cannot be decoded. | [test-failed-1.png](artifacts/level-brew-brand-icon-Icon-717cf-ter-markup-geometry-colours-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-icon-Icon-717cf-ter-markup-geometry-colours-chromium/error-context.md) |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
