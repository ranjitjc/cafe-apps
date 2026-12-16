# QA run 2026-12-12_173659: level-brew-brand

- **Overall:** failed
- **Passed:** 28, **failed:** 17, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| boards.spec.ts › Index (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Index (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Index (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Index (design) › reflow at 320 px (informational: boards are desktop documents) | failed | Error: page is wider than the viewport (WCAG 1.4.10)<br>Received:    17 | [test-failed-1.png](artifacts/level-brew-brand-boards-In-41564-ards-are-desktop-documents--chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-In-41564-ards-are-desktop-documents--chromium/error-context.md) |
| boards.spec.ts › Index (design) › loads offline: no network, no console or page errors, files only from the brand folder | failed | Error: brand.css applied (.page max-width)<br>Received: "none" | [test-failed-1.png](artifacts/level-brew-brand-boards-In-857fe--only-from-the-brand-folder-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-In-857fe--only-from-the-brand-folder-chromium/error-context.md) |
| boards.spec.ts › Index (design) › page basics, headings and landmarks | failed | Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)<br>Received: 0 | [test-failed-1.png](artifacts/level-brew-brand-boards-In-0b12e-sics-headings-and-landmarks-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-In-0b12e-sics-headings-and-landmarks-chromium/error-context.md) |
| boards.spec.ts › Index (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › loads offline: no network, no console or page errors, files only from the brand folder | failed | Error: brand.css applied (.page max-width)<br>Received: "none" | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-5d5db--only-from-the-brand-folder-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-5d5db--only-from-the-brand-folder-chromium/error-context.md) |
| boards.spec.ts › Direction A Roast (design) › page basics, headings and landmarks | failed | Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)<br>Received: 0 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-88d56-sics-headings-and-landmarks-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-88d56-sics-headings-and-landmarks-chromium/error-context.md) |
| boards.spec.ts › Index (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › loads offline: no network, no console or page errors, files only from the brand folder | failed | Error: brand.css applied (.page max-width)<br>Received: "none" | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-f9a43--only-from-the-brand-folder-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-f9a43--only-from-the-brand-folder-chromium/error-context.md) |
| boards.spec.ts › Direction B Graphite (design) › page basics, headings and landmarks | failed | Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)<br>Received: 0 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-9b8cd-sics-headings-and-landmarks-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-9b8cd-sics-headings-and-landmarks-chromium/error-context.md) |
| boards.spec.ts › Direction A Roast (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › reflow at 320 px (informational: boards are desktop documents) | failed | Error: page is wider than the viewport (WCAG 1.4.10)<br>Received:    109 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-9bd48-ards-are-desktop-documents--chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-9bd48-ards-are-desktop-documents--chromium/error-context.md) |
| boards.spec.ts › Direction A Roast (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › reflow at 320 px (informational: boards are desktop documents) | failed | Error: page is wider than the viewport (WCAG 1.4.10)<br>Received:    109 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-ead96-ards-are-desktop-documents--chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-ead96-ards-are-desktop-documents--chromium/error-context.md) |
| boards.spec.ts › Direction B Graphite (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › page basics, headings and landmarks | failed | Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)<br>Received: 0 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-fd46c-sics-headings-and-landmarks-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-fd46c-sics-headings-and-landmarks-chromium/error-context.md) |
| boards.spec.ts › Direction B Graphite (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction A Roast (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › keyboard focus is visible on every stop | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › reflow at 320 px (informational: boards are desktop documents) | failed | Error: page is wider than the viewport (WCAG 1.4.10)<br>Received:    109 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-72db1-ards-are-desktop-documents--chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-72db1-ards-are-desktop-documents--chromium/error-context.md) |
| boards.spec.ts › Direction C Sunshine (design) › loads offline: no network, no console or page errors, files only from the brand folder | failed | Error: brand.css applied (.page max-width)<br>Received: "none" | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-de828--only-from-the-brand-folder-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-de828--only-from-the-brand-folder-chromium/error-context.md) |
| boards.spec.ts › Direction C Sunshine (design) › no horizontal overflow at 1280 px | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › full-page screenshot is saved | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › target sizes (24 px WCAG, 44 px design system) | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction B Graphite (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction C Sunshine (design) › axe WCAG 2.2 AA scan | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | failed | Error: tablet content taller than 834 px frame (clipped by overflow:hidden)<br>Received:    863 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-89564-94-x-834-nothing-is-clipped-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-89564-94-x-834-nothing-is-clipped-chromium/error-context.md) |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons have accessible names (or are hidden) | passed |  |  |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped | failed | Error: tablet content taller than 834 px frame (clipped by overflow:hidden)<br>Received:    863 | [test-failed-1.png](artifacts/level-brew-brand-boards-Di-f44df-94-x-834-nothing-is-clipped-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-boards-Di-f44df-94-x-834-nothing-is-clipped-chromium/error-context.md) |
| boards.spec.ts › Index links (design) › index links the three boards, the targets exist, and each board links back | passed |  |  |
| contrast.spec.ts › Contrast by script (design) › Direction B Graphite: recompute every ratio | failed | Error: printed numbers that differ by > 0.02 or fail AA<br>- DIFF>0.02: Warning #985000 vs warning tint / Paper / Fog printed 5.72 exact 6.030 (#985000 #985000 / Paper #FFFFFF) | [test-failed-1.png](artifacts/level-brew-brand-contrast--ebb3d-phite-recompute-every-ratio-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-contrast--ebb3d-phite-recompute-every-ratio-chromium/error-context.md) |
| contrast.spec.ts › Contrast by script (design) › Direction A Roast: recompute every ratio | failed | Error: role pairs below AA<br>- text-link on selected-bg (link on selected row): 4.351 < 4.5 | [test-failed-1.png](artifacts/level-brew-brand-contrast--84fbc-Roast-recompute-every-ratio-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-contrast--84fbc-Roast-recompute-every-ratio-chromium/error-context.md) |
| contrast.spec.ts › Contrast by script (design) › Direction C Sunshine: recompute every ratio | failed | Error: printed numbers that differ by > 0.02 or fail AA<br>- DIFF>0.02: Warning #985000 vs warning tint / Paper / Seafoam printed 5.72 exact 5.489 (#985000 #985000 / Seafoam #E8F8F0) | [test-failed-1.png](artifacts/level-brew-brand-contrast--6bdec-shine-recompute-every-ratio-chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-contrast--6bdec-shine-recompute-every-ratio-chromium/error-context.md) |
| boards.spec.ts › Direction A Roast mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| boards.spec.ts › Direction B Graphite mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
| boards.spec.ts › Direction C Sunshine mockups, logos and icons (design) › logos and icons render with size, and are screenshotted | passed |  |  |
