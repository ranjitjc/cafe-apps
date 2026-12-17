# Traceability: order-ahead

Design is the order contract or brief section the behavior comes from, where the draft names one. Later phases fill the gaps.

## Functional requirements

| Requirement | User stories | Design | Code | Tests |
|---|---|---|---|---|
| FR-MENU-01 | US-01 | Contract §2.5 | `apps/phone/src/screens/MenuScreen.tsx` | `apps/phone/src/screens/menu.test.tsx` |
| FR-MENU-02 | US-01 | Contract §2.5 | `apps/phone/src/state/menuModel.ts` | `apps/phone/src/screens/menu.test.tsx` |
| FR-MENU-03 | US-01 | Contract §2.5 | `apps/phone/src/screens/MenuScreen.tsx` | `apps/phone/src/screens/menu.test.tsx` |
| FR-CART-01 | US-02 |  | `apps/phone/src/screens/ItemScreen.tsx` | `apps/phone/src/screens/basket.test.tsx` |
| FR-CART-02 | US-02 |  | `apps/phone/src/screens/ItemScreen.tsx` | `apps/phone/src/screens/basket.test.tsx` |
| FR-CART-03 | US-02 |  | `apps/phone/src/screens/BasketScreen.tsx` | `apps/phone/src/screens/basket.test.tsx` |
| FR-CART-04 | US-02 |  | `apps/phone/src/state/saved.ts` | `apps/phone/src/screens/basket.test.tsx` |
| FR-PICKUP-01 | US-03 | Contract §3 | `apps/phone/src/screens/PickupScreen.tsx` | `apps/phone/src/screens/basket.test.tsx` |
| FR-PICKUP-02 | US-03 | Contract §3 | `packages/orders/src/checkout.ts` | `packages/orders/src/checkout.test.ts` |
| FR-PICKUP-03 | US-03 | Contract §3 | `apps/phone/src/screens/PickupScreen.tsx` | `apps/phone/src/screens/basket.test.tsx` |
| FR-PAY-01 | US-04 | contract ground rule 6; brief decisions 2, 8, 13 | `apps/phone/src/screens/PayScreen.tsx` | `apps/phone/src/screens/pay.test.tsx` |
| FR-PAY-02 | US-04 | contract ground rule 6; brief decisions 2, 8, 13 | `packages/orders/src/checkout.ts` | `apps/phone/src/screens/pay.test.tsx` |
| FR-PAY-03 | US-04 | contract ground rule 6; brief decisions 2, 8, 13 | `apps/server/src/payment.ts` | `e2e/tests/checkout.spec.ts` |
| FR-PAY-04 | US-04 | contract ground rule 6; brief decisions 2, 8, 13 | `apps/phone/src/screens/PayScreen.tsx` | `apps/phone/src/screens/pay.test.tsx` |
| FR-PAY-05 | US-05 | Contract §5.6 | `packages/orders/src/checkout.ts` | `packages/orders/src/checkout.test.ts` |
| FR-PAY-06 | US-05 | Contract §5.6 | `packages/orders/src/checkout.ts` | `packages/orders/src/checkout.test.ts` |
| FR-PAY-07 | US-05 | Contract §5.6 | `apps/phone/src/app/checkout.ts` | `apps/phone/src/screens/pay.test.tsx` |
| FR-PAY-08 | US-04 | Contract §5.6 and §5.7 | `apps/server/src/service.ts` | `e2e/tests/checkout.spec.ts` |
| FR-PAY-09 | US-04 | Contract §5.6 and §5.7 | `apps/phone/src/app/checkout.ts` | `apps/phone/src/screens/pay.test.tsx` |
| FR-PAY-10 | US-04 | Contract §5.6 and §5.7 | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts` |
| FR-STATUS-01 | US-06, US-12 | Contract §1 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-STATUS-02 | US-06, US-12 | Contract §1 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-STATUS-03 | US-06, US-12 | Contract §1 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-STATUS-04 | US-06, US-12 | Contract §1 | `apps/tablet/src/actions/actions.ts` | `apps/tablet/src/actions.test.tsx` |
| FR-CANCEL-01 | US-07 | contract §5.2 | `packages/orders/src/machine.ts` | `e2e/tests/cancel.spec.ts` |
| FR-CANCEL-02 | US-07 | contract §5.2 | `apps/phone/src/screens/OrderScreen.tsx` | `e2e/tests/cancel.spec.ts` |
| FR-CANCEL-03 | US-07 | contract §5.2 | `apps/phone/src/screens/OrderScreen.tsx` | `apps/phone/src/screens/order.test.tsx` |
| FR-UNAVAIL-01 | US-08, US-13 | Contract §2.5 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-UNAVAIL-02 | US-08, US-13 | Contract §2.5 | `packages/orders/src/machine.ts` | `apps/tablet/src/states.test.tsx` |
| FR-UNAVAIL-03 | US-08, US-13 | Contract §2.5 | `packages/orders/src/machine.ts` | `apps/server/src/sync.test.ts` |
| FR-UNAVAIL-04 | US-08, US-13 | Contract §2.5 | `apps/tablet/src/screens/MarkUnavailableMenuDialog.tsx` | `apps/tablet/src/screens.test.tsx` |
| FR-SWAP-01 | US-08 | Contract §5.1 | `apps/phone/src/screens/OrderScreen.tsx` | `apps/phone/src/screens/order.test.tsx` |
| FR-SWAP-02 | US-08 | Contract §5.1 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-SWAP-03 | US-08 | Contract §5.1 | `packages/orders/src/machine.ts` | `e2e/tests/unavailable.spec.ts` |
| FR-SWAP-04 | US-08 | Contract §5.1 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-TIME-01 | US-10, US-15 | Contract §5.3 | `packages/orders/src/checkout.ts` | `packages/orders/src/checkout.test.ts` |
| FR-TIME-02 | US-10, US-15 | Contract §5.3 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-TIME-03 | US-10, US-15 | Contract §5.3 | `packages/orders/src/machine.ts` | `e2e/tests/time.spec.ts` |
| FR-TIME-04 | US-26 | Contract §5.4 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-TIME-05 | US-26 | Contract §5.4 | `apps/server/src/scheduler.ts` | `e2e/tests/time.spec.ts` |
| FR-HOURS-01 | US-18, US-20 | Contract §5.4 | `packages/orders/src/checkout.ts` | `packages/orders/src/checkout.test.ts` |
| FR-HOURS-02 | US-18, US-20 | Contract §5.4 | `packages/orders/src/machine.ts` | `e2e/tests/time.spec.ts` |
| FR-HOURS-03 | US-18, US-20 | Contract §5.4 | `apps/server/src/service.ts` | `apps/server/src/sync.test.ts` |
| FR-SCHED-01 | US-11 | Contract §2.2 | `packages/orders/src/machine.ts` | `packages/orders/src/machine.test.ts` |
| FR-SCHED-02 | US-11 | Contract §2.2 | `packages/orders/src/board.ts` | `apps/tablet/src/alerts.test.tsx` |
| FR-BOARD-01 | US-11, US-14 |  | `apps/tablet/src/device/screen.ts` | `apps/tablet/src/App.test.tsx` |
| FR-BOARD-02 | US-11, US-14 |  | `packages/orders/src/board.ts` | `packages/orders/src/board.test.ts` |
| FR-BOARD-03 | US-11, US-14 |  | `apps/tablet/src/alerts/alerts.ts` | `apps/tablet/src/alerts.test.tsx` |
| FR-BOARD-04 | US-11, US-14 |  | `packages/orders/src/cues.ts` | `packages/orders/src/cues.test.ts` |
| FR-TRACK-01 | US-06, US-24 | contract §3 | `apps/phone/src/screens/OrderScreen.tsx` | `apps/phone/src/screens/order.test.tsx` |
| FR-TRACK-02 | US-06, US-24 | contract §3 | `packages/orders/src/money.ts` | `packages/orders/src/money.test.ts` |
| FR-TRACK-03 | US-06, US-24 | contract §3 | `apps/phone/src/screens/YourOrders.tsx` | `apps/phone/src/screens/menu.test.tsx` |
| FR-TRACK-04 | US-06, US-24 | contract §3 | `apps/phone/src/app/orderSessions.ts` | `apps/phone/src/screens/order.test.tsx` |
| FR-SYNC-01 | US-06, US-16 | contract ground rules 1  | `apps/server/src/server.ts` | `apps/server/src/protocol.test.ts` |
| FR-SYNC-02 | US-06, US-16 | contract ground rules 1  | `packages/orders/src/protocol.ts` | `apps/server/src/protocol.test.ts` |
| FR-SYNC-03 | US-06, US-16 | contract ground rules 1  | `apps/server/src/service.ts` | `apps/server/src/protocol.test.ts` |
| FR-SYNC-04 | US-06, US-16 | contract ground rules 1  | `packages/orders/src/machine.ts` | `apps/server/src/sync.test.ts` |
| FR-OFFLINE-01 | US-16 | Contract §5.5 | `apps/phone/src/sync/SyncClient.ts` | `apps/phone/src/sync/SyncClient.test.ts` |
| FR-OFFLINE-02 | US-16 | Contract §5.5 | `apps/tablet/src/sync/connection.ts` | `apps/tablet/src/actions.test.tsx` |
| FR-OFFLINE-03 | US-16 | Contract §5.5 | `apps/tablet/src/sync/connection.ts` | `e2e/tests/connection.spec.ts` |
| FR-OFFLINE-04 | US-16 | Contract §5.5 | `apps/tablet/src/sync/connection.ts` | `apps/tablet/src/states.test.tsx` |
| FR-PUSH-01 | US-09 | contract §5.9 | `apps/server/src/push.ts` | `apps/server/src/push.test.ts` |
| FR-PUSH-02 | US-09 | contract §5.9 | `apps/phone/src/push/push.ts` | `apps/phone/src/push/push.test.tsx` |
| FR-PUSH-03 | US-09 | contract §5.9 | `apps/phone/public/sw.js` | `apps/phone/src/push/push.test.tsx` |
| FR-PUSH-04 | US-09 | contract §5.9 | `apps/server/src/push.ts` | `apps/server/src/push.test.ts` |
| FR-PASSCODE-01 | US-17 |  | `apps/server/src/passcode.ts` | `apps/server/src/passcode.test.ts` |
| FR-PASSCODE-02 | US-17 |  | `apps/tablet/src/passcode/controller.ts` | `apps/tablet/src/passcode.test.tsx` |
| FR-PASSCODE-03 | US-17 |  | `apps/server/src/passcode.ts` | `apps/server/src/passcode.test.ts` |
| FR-PASSCODE-04 | US-17 |  | `apps/server/src/server.ts` | `e2e/tests-passcode/passcode.spec.ts` |
| FR-DATA-01 | US-19 |  | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts` |
| FR-DATA-02 | US-19 |  | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts` |
| FR-DATA-03 | US-19 |  | `apps/server/src/scheduler.ts` | `apps/server/src/scheduler.test.ts` |
| FR-DATA-04 | US-19 |  | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts` |
| FR-CONFIG-01 | US-21 |  | `apps/server/src/config.ts` | `apps/server/src/config.test.ts` |
| FR-CONFIG-02 | US-21 |  | `packages/orders/src/config.ts` | `apps/server/src/config.test.ts` |
| FR-CONFIG-03 | US-21 |  | `apps/server/src/server.ts` | `apps/server/src/protocol.test.ts` |
| FR-CONFIG-04 | US-21 |  | `apps/server/src/config.ts` | `apps/tablet/src/unit.test.ts` |
| FR-DEV-01 | US-22 |  | `apps/server/src/service.ts` | `apps/server/src/dev-tools.test.ts` |
| FR-DEV-02 | US-22 |  | `apps/server/src/server.ts` | `apps/server/src/dev-tools.test.ts` |
| FR-DEV-03 | US-22 |  | `apps/server/src/server.ts` | `apps/server/src/passcode.test.ts` |
| FR-WORDS-01 | US-25 | Contract ground rule 3,  | `packages/orders/src/strings.ts` | `packages/orders/src/strings.test.ts` |
| FR-WORDS-02 | US-25 | Contract ground rule 3,  | `packages/orders/src/time.ts` | `packages/orders/src/time.test.ts` |
| FR-WORDS-03 | US-25 | Contract ground rule 3,  | `packages/orders/src/time.ts` | `packages/orders/src/time.test.ts` |
| FR-DEV-04 | US-21 |  | `scripts/lan.ts` | `scripts/lan.test.ts` |
| FR-DEV-05 | US-21 |  | `scripts/dev-lan.ts` | `apps/tablet/src/unit.test.ts` |
| FR-APP-01 | US-23 |  | `apps/phone/scripts/icons.ts` | `apps/phone/src/App.test.tsx` |
| FR-APP-02 | US-23 |  | `apps/phone/src/App.tsx` | `apps/phone/src/App.test.tsx` |
| FR-APP-03 | US-23 |  | `apps/phone/public/sw.js` | `apps/phone/src/push/push.test.tsx` |

## Non-functional requirements

| Requirement | User stories | Design | Code | Tests |
|---|---|---|---|---|
| NFR-A11Y-01 |  | contract ground rule 7 |  | `packages/design-system/src/__tests__/Button.test.tsx`<br>`packages/design-system/src/__tests__/Banner.test.tsx`<br>`apps/phone/src/App.test.tsx`<br>`tests/qa/order-ahead-phone/large-text.spec.ts`<br>`tests/qa/order-ahead-tablet/narrow-large-text.spec.ts`<br>`tests/qa/order-ahead-phone/option-row-focus.spec.ts` |
| NFR-A11Y-02 |  | contract ground rule 7 |  | `packages/design-system/src/__tests__/Button.test.tsx`<br>`packages/design-system/src/__tests__/Banner.test.tsx`<br>`apps/phone/src/App.test.tsx`<br>`tests/qa/order-ahead-phone/large-text.spec.ts`<br>`tests/qa/order-ahead-tablet/narrow-large-text.spec.ts`<br>`tests/qa/order-ahead-phone/option-row-focus.spec.ts` |
| NFR-A11Y-03 |  | contract ground rule 7 |  | `packages/design-system/src/__tests__/Button.test.tsx`<br>`packages/design-system/src/__tests__/Banner.test.tsx`<br>`apps/phone/src/App.test.tsx`<br>`tests/qa/order-ahead-phone/large-text.spec.ts`<br>`tests/qa/order-ahead-tablet/narrow-large-text.spec.ts`<br>`tests/qa/order-ahead-phone/option-row-focus.spec.ts` |
| NFR-A11Y-04 |  | contract ground rule 7 |  | `packages/design-system/src/__tests__/Button.test.tsx`<br>`packages/design-system/src/__tests__/Banner.test.tsx`<br>`apps/phone/src/App.test.tsx`<br>`tests/qa/order-ahead-phone/large-text.spec.ts`<br>`tests/qa/order-ahead-tablet/narrow-large-text.spec.ts`<br>`tests/qa/order-ahead-phone/option-row-focus.spec.ts` |
| NFR-A11Y-05 |  | contract ground rule 7 |  | `packages/design-system/src/__tests__/Button.test.tsx`<br>`packages/design-system/src/__tests__/Banner.test.tsx`<br>`apps/phone/src/App.test.tsx`<br>`tests/qa/order-ahead-phone/large-text.spec.ts`<br>`tests/qa/order-ahead-tablet/narrow-large-text.spec.ts`<br>`tests/qa/order-ahead-phone/option-row-focus.spec.ts` |
| NFR-A11Y-06 |  | contract ground rule 7 |  | `packages/design-system/src/__tests__/Button.test.tsx`<br>`packages/design-system/src/__tests__/Banner.test.tsx`<br>`apps/phone/src/App.test.tsx`<br>`tests/qa/order-ahead-phone/large-text.spec.ts`<br>`tests/qa/order-ahead-tablet/narrow-large-text.spec.ts`<br>`tests/qa/order-ahead-phone/option-row-focus.spec.ts` |
| NFR-CONSIST-01 |  | contract ground rules 1 to 4 | `packages/orders/src/machine.ts` | `apps/server/src/sync.test.ts`<br>`e2e/tests/lifecycle.spec.ts`<br>`e2e/tests/connection.spec.ts` |
| NFR-CONSIST-02 |  | contract ground rules 1 to 4 | `packages/orders/src/machine.ts` | `apps/server/src/sync.test.ts`<br>`e2e/tests/lifecycle.spec.ts`<br>`e2e/tests/connection.spec.ts` |
| NFR-CONSIST-03 |  | contract ground rules 1 to 4 | `packages/orders/src/machine.ts` | `apps/server/src/sync.test.ts`<br>`e2e/tests/lifecycle.spec.ts`<br>`e2e/tests/connection.spec.ts` |
| NFR-CONSIST-04 |  | contract ground rules 1 to 4 | `packages/orders/src/machine.ts` | `apps/server/src/sync.test.ts`<br>`e2e/tests/lifecycle.spec.ts`<br>`e2e/tests/connection.spec.ts` |
| NFR-REL-01 |  |  | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts`<br>`apps/server/src/scheduler.test.ts` |
| NFR-REL-02 |  |  | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts`<br>`apps/server/src/scheduler.test.ts` |
| NFR-REL-03 |  |  | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts`<br>`apps/server/src/scheduler.test.ts` |
| NFR-REL-04 |  |  | `apps/server/src/store.ts` | `apps/server/src/persistence.test.ts`<br>`apps/server/src/scheduler.test.ts` |
| NFR-REL-05 |  |  |  | `apps/server/src/sync.test.ts`<br>`e2e/tests/checkout.spec.ts`<br>`apps/server/src/persistence.test.ts` |
| NFR-REL-06 |  |  |  | `apps/server/src/sync.test.ts`<br>`e2e/tests/checkout.spec.ts`<br>`apps/server/src/persistence.test.ts` |
| NFR-REL-07 |  |  |  | `apps/server/src/sync.test.ts`<br>`e2e/tests/checkout.spec.ts`<br>`apps/server/src/persistence.test.ts` |
| NFR-SEC-01 |  |  | `apps/server/src/server.ts` | `apps/server/src/protocol.test.ts`<br>`apps/server/src/passcode.test.ts` |
| NFR-SEC-02 |  |  | `apps/server/src/server.ts` | `apps/server/src/protocol.test.ts`<br>`apps/server/src/passcode.test.ts` |
| NFR-SEC-03 |  |  | `apps/server/src/server.ts` | `apps/server/src/protocol.test.ts`<br>`apps/server/src/passcode.test.ts` |
| NFR-SEC-04 |  |  | `apps/server/src/server.ts` | `apps/server/src/protocol.test.ts`<br>`apps/server/src/passcode.test.ts` |
| NFR-SEC-05 |  |  | `.env.example` | `apps/server/src/passcode.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`scripts/lan.test.ts` |
| NFR-SEC-06 |  |  | `.env.example` | `apps/server/src/passcode.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`scripts/lan.test.ts` |
| NFR-SEC-07 |  |  | `.env.example` | `apps/server/src/passcode.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`scripts/lan.test.ts` |
| NFR-SEC-08 |  |  | `.env.example` | `apps/server/src/passcode.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`scripts/lan.test.ts` |
| NFR-SEC-09 |  |  |  | `apps/server/src/passcode.test.ts`<br>`apps/server/src/push.test.ts`<br>`packages/orders/src/protocol.test.ts`<br>`packages/orders/src/checkout.test.ts` |
| NFR-SEC-10 |  |  |  | `apps/server/src/passcode.test.ts`<br>`apps/server/src/push.test.ts`<br>`packages/orders/src/protocol.test.ts`<br>`packages/orders/src/checkout.test.ts` |
| NFR-SEC-11 |  |  |  | `apps/server/src/passcode.test.ts`<br>`apps/server/src/push.test.ts`<br>`packages/orders/src/protocol.test.ts`<br>`packages/orders/src/checkout.test.ts` |
| NFR-SEC-12 |  |  |  | `apps/server/src/passcode.test.ts`<br>`apps/server/src/push.test.ts`<br>`packages/orders/src/protocol.test.ts`<br>`packages/orders/src/checkout.test.ts` |
| NFR-SEC-13 |  |  |  | `apps/server/src/passcode.test.ts`<br>`apps/server/src/push.test.ts`<br>`packages/orders/src/protocol.test.ts`<br>`packages/orders/src/checkout.test.ts` |
| NFR-SEC-14 |  |  | `README.md`<br>`.env.example` |  |
| NFR-SEC-15 |  |  | `README.md`<br>`.env.example` |  |
| NFR-SEC-16 |  |  | `README.md`<br>`.env.example` |  |
| NFR-PERF-01 |  |  |  | `apps/phone/src/sync/SyncClient.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`packages/design-system/src/__tests__/Countdown.test.tsx` |
| NFR-PERF-02 |  |  |  | `apps/phone/src/sync/SyncClient.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`packages/design-system/src/__tests__/Countdown.test.tsx` |
| NFR-PERF-03 |  |  |  | `apps/phone/src/sync/SyncClient.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`packages/design-system/src/__tests__/Countdown.test.tsx` |
| NFR-PERF-04 |  |  |  | `apps/phone/src/sync/SyncClient.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`packages/design-system/src/__tests__/Countdown.test.tsx` |
| NFR-PERF-05 |  |  |  | `apps/phone/src/sync/SyncClient.test.ts`<br>`apps/tablet/src/unit.test.ts`<br>`packages/design-system/src/__tests__/Countdown.test.tsx` |
| NFR-MAINT-01 |  |  | `package.json`<br>`e2e/run.ts` | `packages/design-system/src/tailwind.test.ts`<br>`packages/design-system/src/fonts.test.ts` |
| NFR-MAINT-02 |  |  | `package.json`<br>`e2e/run.ts` | `packages/design-system/src/tailwind.test.ts`<br>`packages/design-system/src/fonts.test.ts` |
| NFR-MAINT-03 |  |  | `package.json`<br>`e2e/run.ts` | `packages/design-system/src/tailwind.test.ts`<br>`packages/design-system/src/fonts.test.ts` |
| NFR-MAINT-04 |  |  | `package.json`<br>`e2e/run.ts` | `packages/design-system/src/tailwind.test.ts`<br>`packages/design-system/src/fonts.test.ts` |
| NFR-MAINT-05 |  |  | `package.json`<br>`e2e/run.ts` | `packages/design-system/src/tailwind.test.ts`<br>`packages/design-system/src/fonts.test.ts` |
| NFR-PLAT-01 |  |  | `package.json`<br>`.nvmrc` | `apps/server/src/config.test.ts`<br>`apps/tablet/src/unit.test.ts` |
| NFR-PLAT-02 |  |  | `package.json`<br>`.nvmrc` | `apps/server/src/config.test.ts`<br>`apps/tablet/src/unit.test.ts` |
| NFR-PLAT-03 |  |  | `package.json`<br>`.nvmrc` | `apps/server/src/config.test.ts`<br>`apps/tablet/src/unit.test.ts` |
| NFR-PRIV-01 |  |  | `apps/server/src/store.ts`<br>`apps/phone/src/state/saved.ts` | `packages/orders/src/protocol.test.ts` |
| NFR-PRIV-02 |  |  | `apps/server/src/store.ts`<br>`apps/phone/src/state/saved.ts` | `packages/orders/src/protocol.test.ts` |
| NFR-PRIV-03 |  |  | `apps/server/src/store.ts`<br>`apps/phone/src/state/saved.ts` | `packages/orders/src/protocol.test.ts` |
| NFR-PRIV-04 |  |  | `apps/server/src/store.ts`<br>`apps/phone/src/state/saved.ts` | `packages/orders/src/protocol.test.ts` |
| NFR-ECO-01 |  |  | `apps/tablet/src/device/screen.ts` | `packages/design-system/src/fonts.test.ts`<br>`apps/phone/src/push/push.test.tsx` |
| NFR-ECO-02 |  |  | `apps/tablet/src/device/screen.ts` | `packages/design-system/src/fonts.test.ts`<br>`apps/phone/src/push/push.test.tsx` |
| NFR-ECO-03 |  |  | `apps/tablet/src/device/screen.ts` | `packages/design-system/src/fonts.test.ts`<br>`apps/phone/src/push/push.test.tsx` |
| NFR-ECO-04 |  |  | `apps/tablet/src/device/screen.ts` | `packages/design-system/src/fonts.test.ts`<br>`apps/phone/src/push/push.test.tsx` |
| NFR-LOCALE-01 |  |  |  | `packages/orders/src/time.test.ts`<br>`packages/orders/src/money.test.ts`<br>`e2e/tests/copy.spec.ts` |
| NFR-LOCALE-02 |  |  |  | `packages/orders/src/time.test.ts`<br>`packages/orders/src/money.test.ts`<br>`e2e/tests/copy.spec.ts` |
| NFR-LIC-01 |  |  | `LICENSE`<br>`NOTICE`<br>`packages/design-system/src/fonts/OFL-PublicSans.txt` | `apps/phone/src/App.test.tsx` |
| NFR-LIC-02 |  |  | `LICENSE`<br>`NOTICE`<br>`packages/design-system/src/fonts/OFL-PublicSans.txt` | `apps/phone/src/App.test.tsx` |
| NFR-LIC-03 |  |  | `LICENSE`<br>`NOTICE`<br>`packages/design-system/src/fonts/OFL-PublicSans.txt` | `apps/phone/src/App.test.tsx` |
