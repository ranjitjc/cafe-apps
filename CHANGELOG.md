# Changelog

All notable changes to LEVEL Brew order-ahead are in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows [Semantic Versioning](https://semver.org/) (before 1.0.0, a breaking change bumps the minor version and everything else the patch).

## [0.0.1] - 2026-12-23

The first release. There are no earlier tags, so this entry covers the whole history up to pull request 28. Pull request numbers are given where the change came in by its own pull request; earlier work came in through the phase branches and is listed by phase.

Payment is stubbed (no real card is charged). There is no hosting: the server runs on one computer in the cafe. See the [release notes](docs/releases/0.0.1.md) for known issues and what was not checked.

### Added

- Customer phone app: browse the menu, choose options, build a cart, pick a pickup time, pay (stubbed), and follow an order through its statuses; the saved cart and saved orders survive a reload. Web push notifications, Home Screen files and an offline state are included. (order-ahead phases 4 to 6, PRs 10, 12, 13, 14, 15)
- Counter tablet web app for the barista: an order board, order detail, move an order through every status, mark menu items unavailable, a Finished today list, and sounds for new orders. (phases 4 to 6, PRs 12 to 15)
- Sync server (Node, WebSocket, SQLite): live order sync between phones and tablets, checkout, a scheduler for pickup times, web push, and a health check. A cafe time zone default of America/New_York and US conventions (dollars, 12-hour times). (PRs 13, 14, 15)
- Shared `orders` package: the order model, the state machine, the wording and the sync protocol used by both apps and the server. (PRs 12, 13)
- Design system in code (`@levelbrew/design-system`): generated tokens, a token-only Tailwind theme, React components and patterns, with accessibility tests. (PRs 12, 13, 14, 15)
- Barista passcode: the tablet asks for the cafe passcode once and keeps a device token; 5 wrong tries lock the cafe for 1 minute, and the count resets after 15 minutes. The server refuses to start on the network without `BARISTA_PASSCODE`. Changing the passcode and restarting signs every tablet out. (PR 16)
- `pnpm dev:lan`: one command to run the server and both apps for a phone or iPad on the same Wi-Fi, with LAN notes in the README and `.env.example`. (PRs 18, 21)
- Both apps now work over plain HTTP on the local network (no secure-context browser features required). (PR 18)
- Allowed-origin list for the sync connection (`ALLOWED_ORIGINS`) and a push endpoint allow-list (`PUSH_ALLOWED_HOST_SUFFIXES`). (PR 15)
- Rebrand to LEVEL Brew, direction A "Roast": new name, colors, app icons and manifest, and self-hosted Fraunces (headings) and Public Sans (body) fonts, so the apps request nothing from outside. Design system 0.8.0. (PR 22)
- Both apps are published to GitHub Pages on each merge to `main`, as a preview of the screens and offline states (the order server does not run there). (PR 28)
- Agent team, CI, a weekly dependency scan, an agent dashboard (`pnpm agents:dashboard`), requirements and user stories, ADRs 0001 to 0006, feature ideas for the apps, an Apache-2.0 license with NOTICE, and a work plan. The big design and build documents were split into an index plus one file per section, and the agents were set to Sonnet with smaller runs. (PRs 1 to 11, 17, 19, 20, 24, 25, 26, 27)
- End-to-end suite (19 tests, with a recorded history of runs in `e2e/runs/`) and the QA suites in `tests/qa/`. (PRs 13, 14, 15, 23)

### Changed

- Package scope renamed from `@kirks/*` to `@levelbrew/*`. Browser storage keys (for example `kirks.tablet.deviceToken`) were kept on purpose, so no tablet needs to sign in again because of the rename. (PR 22)
- The apps' dev panel (`?dev`) is off by default and appears only when the server sets `DEV_TOOLS=1`. (PR 15)
- Deprecated compatibility names (for example the old "Pence" name and some date-format options) were removed from the shared code before release. (PR 13)

### Fixed

- Tablet page was blank on an iPad over plain HTTP (it used a browser function that plain HTTP lacks). (PR 18)
- Tablet no longer sticks on "Getting ready" under React StrictMode, and has a 10 second deadline for the passcode check. (PR 16)
- A failed passcode check no longer always reads as "offline"; the reason is written to the browser console. (PR 18)
- Passcode step no longer overflows at 390 px wide with 200% text; a repeated invalid entry now moves focus and is announced again. (PR 16)
- Phone no longer shows "not found" before the first snapshot arrives; the saved cart is kept until then. (PR 15)
- Option rows, banners, buttons and badges wrap correctly at 320 px and 200% text, including the "Unavailable" tag after the rebrand. (PRs 15, 22)
- The hidden option input no longer collides with the rounded corner of an option row. (PR 22)
- An empty cart is checked correctly at checkout. (PR 15)
- Log lines no longer allow log injection from the passcode step. (PR 16)
- Deep links and reloads work on GitHub Pages, with a redirect-loop guard and a stricter check of the address. (PR 28)

### Security

- The WebSocket accepts only allowed origins, and checkout keys have a length limit. (PR 15)
- Web push endpoints must be on an allow-list of known push services. (PR 15)
- Barista access needs a valid device token; the lockout counts across connections; the passcode and tokens never appear in logs or broadcasts; pre-hello messages are limited. (PR 16)
- Notice for the GitHub Pages preview: `https://ranjitjc.github.io` is shared by every Pages site on the account, so those sites can read the tablet's device token and the phone's saved orders. Use Pages as a preview only, and give a real cafe its own domain. (PR 28)

### Removed

- Nothing. This is the first release.

### Known issues

- The older iPadOS passcode check can fail as "offline" on a real iPad over the LAN. It has not been reproduced.
- Tablet screens other than the passcode step overflow sideways at 390 px wide and at 200% text. Four QA checks are marked KNOWN FAILING for this. The owner accepted shipping this for 0.0.1.
- The Fraunces copyright year differs between `NOTICE` (2020) and Google Fonts' OFL (2018). To be corrected.

[0.0.1]: https://github.com/ranjitjc/cafe-apps/releases/tag/v0.0.1
