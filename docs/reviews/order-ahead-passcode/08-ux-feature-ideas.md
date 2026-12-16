The maintained copy now lives in docs/ideas/order-ahead-feature-ideas.md.

# 08 UX: top 10 feature ideas for each app

**Date:** 2026-12-10
**Full document:** [`docs/ux/order-ahead/feature-ideas.md`](../../ux/order-ahead/feature-ideas.md)

The owner asked for 10 features per app that would improve the business. The full document has a table per list with what each feature is, how it helps, evidence (labeled), effort, what it needs, and whether it changes the order contract.

## Phone (ranked)

1. P1 Order it again  2. P2 Add-on suggestions  3. P3 Ready alerts that reach everyone  4. P4 Honest pickup times (shared)  5. P5 Photos, descriptions, allergen labels (shared)  6. P6 Loyalty and optional account  7. P7 Apple Pay and Google Pay  8. P8 "I'm here" (shared)  9. P9 Optional tip  10. P10 Quick feedback after pickup

## Tablet (ranked)

1. T1 Sales and orders report  2. T2 Hours, holidays and early close  3. T3 Busy mode and pickup limits (shared)  4. T4 Menu editor and scheduled availability (shared)  5. T5 Item checklist  6. T6 Find an order and ready shelf (shared)  7. T7 Remake and waste log  8. T8 Cup labels  9. T9 Barista sign-in by person  10. T10 Counter orders in the same queue

**Shared:** 3 of 10 on each list (menu editor and richer menu, pacing, pickup handoff).

## Recommended

- Phone next 3: P1, P2, P4. Tablet next 3: T1, T2, T3. All use today's stack.
- Owner decisions first: (1) payment provider, default the one matching an existing card reader or POS, else Stripe or Square; (2) hosting with HTTPS, default a small managed host; (3) loyalty rules, default optional account with simple stamps and no tips at launch.
- Contract changes needed (UX first): P6, P8, P9, T10. Pacing probably none, but A2 (fixed prep time) needs UX to confirm.

## Open questions

1. Busiest times, average order and number of baristas (default: 2 baristas, weekday morning rush).
2. Is there a card reader or POS already (default: none)?
3. Do prices include sales tax (default: confirm with accountant)?
4. Who keeps allergen labels correct (default: no allergen labels until someone owns them)?
5. Tips wanted (default: no at launch)?
6. Text or email backup alerts (default: email only, optional)?
7. UX updates the contract for each contract-changing feature before it is built (default: yes, one at a time).

Docs only. No code, contract, design system or UI files were changed.
