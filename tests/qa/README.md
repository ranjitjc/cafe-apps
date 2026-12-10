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

## Feature folders

| Folder | What it checks |
| --- | --- |
| `tests/qa/order-ahead-phone/` | The phone app: its HTML designs and the running app. |
| `tests/qa/order-ahead-tablet/` | The tablet app: its HTML designs and the running app. |
| `tests/qa/order-ahead/` | Cross-device checks: phone and tablet together on one server. |

These three run with one worker, because every test gets its own server on one port (two runs of them at once are safe, see "Two runs at once"). Other feature folders run in parallel.

## Running the real stack (`lib/stack.ts`)

A spec that imports `test` from `../lib/stack` gets the whole real stack, with nothing to start by hand. It works with the plain command `npm --prefix tests/qa run qa -- <feature>`, with no `QA_BASE_URL`. Use Node 22 or later (the server needs `node:sqlite`) and run `pnpm install` at the repo root first.

- **Apps.** The first time a spec asks for `stack` in a run, the phone and tablet apps are built into a temporary folder (never the apps' own `dist/`) and served. This takes a few seconds to half a minute. Specs that only read the HTML designs build nothing.
- **Server.** Every test gets a fresh real server (run from source, a new SQLite file, `DEV_TOOLS=1`, no barista passcode even if your shell sets `BARISTA_PASSCODE`, `America/New_York`, push off), with its clock moved to 10:00 cafe time, so a check gives the same result at any time of day.
- **Clean up.** After each test the server stops and its database is removed; after the run the apps stop and the temporary folder is removed. Free ports are picked at start, and other servers on your machine (for example a Vite on 5183) are not touched. The repo's `.env` is not read or changed.

```ts
import { test, expect } from '../lib/stack';

test('phone and tablet agree', async ({ stack, pair }) => {
  const { phone, tablet } = pair; // 390x844 and 1194x834, in two browser contexts (two devices)
  await phone.goto(stack.phoneUrl);
  await tablet.goto(`${stack.tabletUrl}/?dev`); // ?dev opens an app's dev panel
  await stack.advanceClock(5 * 60_000); // move the server clock
  await stack.dropConnections('customers', 30_000); // close phone sockets, refuse their reconnects for 30 s
  await stack.restoreConnections();
  await stack.failNextPayment();
  await stack.restartServer(); // same database, same clock offset
});
```

What `stack` gives: `phoneUrl`, `tabletUrl`, `serverUrl` (`/health` is there), `wsUrl`, `startedAt`, `log` (server output; attached to the run when a test fails), and `dev(action)` for any dev message in `docs/build/order-ahead.md` section 9.7. `pair` gives `phone` and `tablet` pages, their contexts, and `errors` (uncaught page errors). The browser's time zone is Europe/London on purpose: times must follow the server.

The shared checks in `lib/checks.ts` work on the running apps too. Pass the app addresses to `trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl])`, and use `expectFocusOn(page, 'button', 'Name')` to check where focus is. The `designUrl(...)` checks of the HTML designs and `QA_BASE_URL` work as before.

### Two runs at once, and failed starts

Two QA runs (or one run and a developer's own Vite) can share a machine.

- **One folder and one `TMPDIR` per run.** Each run builds into its own `mkdtemp` folder under the system temp folder (the apps, each test's database) and gives every process it starts its own `TMPDIR` inside it, so two runs never write to the same place.
- **Ports.** Ports come from 20000 to 29999, below the range the system hands out for "any free port", and each is checked free when picked. The server's port is built into the apps and reused by every test of the worker, so it must not be picked up by other programs between tests; the range keeps it out of their reach.
- **Vite's project lock.** Vite refuses a second build or preview of the same app ("Found another Vite build process for this project"), which made the previews of a second run exit with status 1. Builds and previews pass `--bypass-lock`, because each run has its own output folder and ports.
- **Retries.** A failed start is tried up to 3 times in all (`START_ATTEMPTS`): the apps' build and previews with fresh ports and a fresh folder; the server on its port after a short wait. When every try fails, the error carries what each one printed.
- **Output is kept.** The builds' and previews' output (stdout and stderr) is stored, with the start attempts, in `stackBuild.log`; with the server's own output it is attached to a failing test as `server.log`, so a failed start shows why. A start that needed a retry lists the failed attempts at the top of that log.

The summary's `Target` line says what the run tested: "running apps (real stack ...)" when the `stack` fixture was used (the fixture marks each test with an annotation), the HTML designs when not, or both counts for a mixed run.

### Which Node the stack uses

The Playwright runner can stay on Node 20, but the server and the app builds need Node 22 or later (`node:sqlite`). `lib/stack.ts` finds a suitable binary, checks its version by running it, and puts its folder first on `PATH` for the server, the builds and the previews. It looks, in order, at:

1. `QA_NODE`, the path to a node binary (for example `QA_NODE=~/.nvm/versions/node/v22.23.5/bin/node`);
2. the Node running the checks, if it is 22 or later;
3. the highest `v22` or later under `$NVM_DIR/versions/node/` (default `~/.nvm/versions/node/`).

If none works, the run stops with an error that names these three fixes. On Node 20 there is no global `WebSocket`, so dev messages go through a small helper process on the Node 22 binary; specs do not notice.

### Target-size rule (`findSmallTargets`, `expectTargetSizes`)

Every visible interactive element must be at least 24 px (WCAG 2.5.8) and 44 px (design system) in both directions. One exception: a radio or checkbox that is visually hidden (at most 2 x 2 px, the design system's `sr-only` input) is skipped when its visible label (a wrapping `<label>` or `label[for]`) meets the same size. Ordinary controls, and small inputs without a big enough label, are still reported.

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
