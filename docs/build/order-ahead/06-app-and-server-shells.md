> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 6. App and server shells

- `apps/phone`: Vite + React + Tailwind (via `@tailwindcss/vite`) wired to the design-system stylesheet; `DesignSystemProvider` with the assertive region; `react-router` with one placeholder route rendering `PhonePage` + `EmptyState` (marked `TODO(phase5-step3)`). One test (renders, assertive region present, axe).
- `apps/tablet`: same, `<html data-device="tablet">`, toasts bottom right; renders the real `StartScreen` (T0) then a placeholder `TabletPage`. One test (focus on "Show orders", axe, placeholder board, no assertive region).
- `apps/server`: built in step 2, see §9. Scripts read the root `.env` (`--env-file-if-exists=../../.env`); Vite reads it too (`envDir: '../..'`, `VITE_*` only).

No visual comparison with the designs was possible in this step: there are no screens yet (only placeholders). Steps 3 and 4 compare each screen with `docs/ui/` at 390 × 844 (phone) and 1194 × 834 (tablet).

---
