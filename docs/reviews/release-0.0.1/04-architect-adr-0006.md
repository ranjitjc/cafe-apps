# Architect note: ADR 0006 status

Result: done. ADR 0006 now says Accepted.

I compared the ADR with `.github/workflows/pages.yml`, `scripts/pages/404.html` and `apps/phone/src/app/basePath.ts`. They match on these points:

- The build and deploy jobs, and their permissions.
- The `APP_BASE` and `VITE_SYNC_URL` variables.
- The site layout (landing page, `/phone/`, `/tablet/`).
- The `404.html` redirect through `?__route=`.
- The server is not deployed.

The review's other findings (shared origin, the unrequired CI check, the fallback sync address, no FR or NFR) were already in the ADR. All Consequences are kept.

Changes, all in `docs/adr/`:

- `0006-static-apps-on-github-pages.md`: Status changed from Proposed to Accepted (2026-12-23). The deep-link bullet now also says that backslashes and `.` or `..` segments are rejected, and that the 404 page stops when `__route=` is already present (the loop guard). Both were added by the review fixes.
- `README.md`: the 0006 row now says Accepted.

Not checked: the tablet `basePath.ts` and the live site. No open questions.
