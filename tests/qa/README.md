# QA checks (Playwright)

The QA agent writes and keeps these checks. They test the HTML designs in `docs/ui/<feature>/` and, once the Build agent has made them, the running apps. Every run is saved in `docs/qa/<feature>/runs/` so you can look at the results later.

## Layout

| Path | What it is | Who changes it |
| --- | --- | --- |
| `tests/qa/<feature>/*.spec.ts` | The checks for one feature, one spec per screen (for example `tests/qa/order-ahead-phone/menu.spec.ts`). The feature name matches `docs/ux/<feature>/` and `docs/ui/<feature>/`. | QA |
| `tests/qa/lib/checks.ts` | Shared checks: axe-core WCAG 2.2 AA scan, target size, visible focus, reflow at 320 px, state frames, copy, external requests. | Fixed setup (ask the Chief of Staff) |
| `tests/qa/lib/summary-reporter.ts` | Writes each run's `summary.md` and the run index. | Fixed setup |
| `tests/qa/playwright.config.ts`, `run.mjs`, `package.json`, `package-lock.json` | Runner, versions and settings. | Fixed setup |
| `docs/qa/<feature>/runs/<run-id>/` | One folder per run: `summary.md` (readable), `results.json` (full Playwright results), and `artifacts/` (screenshots and axe output for failures). | Written by the runner |
| `docs/qa/<feature>/runs/index.md` | One line per run, newest last, linking each summary. | Written by the runner |
| `docs/qa/<feature>/reviews/<YYYY-MM-DD>-<what>.md` | QA's review: verdict, issues table with owners, and the run it relied on. | QA |

The QA agent's guard (`.claude/hooks/qa-guard.mjs`) lets it write only in `tests/qa/<feature>/` and `docs/qa/`, and run only the commands below.

## Commands

Run from the repo root. You need Node.js 20 or later.

```sh
npm --prefix tests/qa ci                          # install, first time only
npm --prefix tests/qa run setup                   # download Chromium for Playwright, first time only
npm --prefix tests/qa run qa -- order-ahead-phone # run one feature's checks and save the results
npm --prefix tests/qa run list                    # list every check without running it
```

To check a running app instead of the designs, start the app and pass its address:

```sh
QA_BASE_URL=http://localhost:5173 npm --prefix tests/qa run qa -- order-ahead-phone
```

Anything after the feature name goes to Playwright, for example `--grep "Menu"` to run some checks only.

## Writing a check

```ts
import { test, expect } from '@playwright/test';
import {
  designUrl, VIEWPORTS, trackExternalRequests, expectNoAxeViolations,
  expectNoHorizontalScroll, expectTargetSizes, expectVisibleFocus, expectStateFrames, expectCopy,
} from '../lib/checks';

// Source: docs/ux/order-ahead-phone/flow.md, state inventory "Menu"
test.describe('Menu (design)', () => {
  test('every state in the inventory is designed, with the copy deck text', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto(designUrl('order-ahead-phone', 'menu'));
    await expectStateFrames(page, ['Menu: Loading', 'Menu: Ready', 'Menu: Item unavailable']);
    await expectCopy(page, ['Add to order']);
    expect(external, 'design loads nothing from the network').toEqual([]);
  });

  test('accessibility at phone size', async ({ page }, testInfo) => {
    await page.setViewportSize(VIEWPORTS.phone);
    await page.goto(designUrl('order-ahead-phone', 'menu'));
    await expectNoAxeViolations(page, testInfo);
    await expectTargetSizes(page);
    await expectVisibleFocus(page);
  });

  test('reflows at 320 px', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.narrow);
    await page.goto(designUrl('order-ahead-phone', 'menu'));
    await expectNoHorizontalScroll(page);
  });
});
```

Checks use `expect.soft`, so one run reports every problem on a page rather than stopping at the first.

## What these checks don't cover

Automated checks find a share of accessibility problems, not all of them. They don't replace a screen reader pass, real zoom to 200%, or judging whether copy and alt text make sense. QA lists those under "Not checked" in each review.
