# Requirements: order-ahead

Order-ahead lets a LEVEL Brew customer order and pay on their phone, then collect at the counter. The barista sees and works the orders on a tablet, and a small server keeps the two in step.

**Status: proposed draft.** Every requirement is `proposed`. They describe what the code and tests on `main` do today, so they are found in the code, not decided by the owner. QA reviews them at the Define gate, and the owner approves them.

## Contents

| File | What it holds | Count |
|---|---|---|
| [functional.md](functional.md) | Functional requirements, grouped by area, with priority, status and the checks a test can confirm | 88 FRs in 22 areas |
| [non-functional.md](non-functional.md) | Non-functional requirements: accessibility, consistency, reliability, security, performance, maintainability, platforms, privacy, efficiency, locale, licensing | 59 NFRs in 11 areas |
| [user-stories.md](user-stories.md) | User stories for customers, baristas, the cafe owner and developers, with Given / When / Then acceptance criteria | 26 stories, 66 criteria |
| [traceability.md](traceability.md) | Each requirement to its user stories, design section, code and tests | 147 rows |

IDs follow the Requirements agent's rules: `FR-<area>-NN`, `NFR-<area>-NN` and `US-NN`. Every user story links to the FRs it needs, and every FR links back to at least one story.

## Sources

- The code in `apps/` and `packages/`, the 61 unit and component test files, the Playwright suites in `e2e/` and the QA checks in `tests/qa/`.
- `README.md`, `.env.example` and `package.json`.
- The [brief](../../briefs/order-ahead.md), the [order contract](../../ux/order-ahead/order-contract.md), the [phone flow](../../ux/order-ahead-phone/flow.md), the [tablet flow](../../ux/order-ahead-tablet/flow.md) and the [build notes](../../build/order-ahead.md). Where these and the requirements differ, the design docs win and the requirements should be corrected.

Most checks quote a test row id (for example P5-2 or C2), so each can be found in its test file.

## Changelog

| Date | IDs | Change |
|---|---|---|
| 2026-12-17 | All | First draft, written from the code and tests. All requirements proposed. |

## Checks run on this draft

The author ran these, so they are a self-check, not the QA review.

- Every code and test path named here exists in the repo.
- Every FR links to at least one story, and the story links back.
- Every test row id quoted (111 of them) appears in a test file or design doc.
- Every acceptance criterion is in Given / When / Then form.

## Assumptions and open questions

Assumptions (marked as found in the code; check each with the owner):

1. **Opening hours** are placeholders: 7:30 AM to 5:00 PM (contract A1). Check: confirm the real hours.
2. **The ready-by rule** of 10 minutes plus 2 minutes per open order is a placeholder (contract A2). Check: ask the owner, then compare with real prep times.
3. **Priorities** (must, should, could) are a first guess from how central each behavior is. Check: owner review.
4. **Platforms.** iOS Safari, Android Chrome and real devices are checked by hand only; automated tests use Chromium (NFR-PLAT). Check: run the manual list in the README.

Open questions:

1. **Should customers be able to have an account?** Brief decision 8 says an account is optional, but the code has guest ordering only (FR-PAY-04). This decides whether FR-PAY-04 stays as written or a new account requirement is added. Recommended: keep guest only for now and record accounts as an idea.
2. **Should the quality checks run on every pull request?** The repo on `main` has no CI, so type checks, lint and tests run only when someone runs them (NFR-MAINT). Recommended: run them on every pull request.
3. **How long should orders and first names be kept?** Orders from earlier days stay in SQLite with no limit (NFR-PRIV). Recommended: set a limit, such as 90 days.
4. **Will the apps be served over HTTPS?** On plain HTTP the passcode crosses the network unencrypted, as the README warns, and HTTPS serving isn't in the repo (NFR-SEC). Recommended: require HTTPS on any network not used only by the cafe.
