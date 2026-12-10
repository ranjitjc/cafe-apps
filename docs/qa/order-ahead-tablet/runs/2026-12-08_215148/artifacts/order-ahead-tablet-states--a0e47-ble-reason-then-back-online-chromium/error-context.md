# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/states.spec.ts >> Tablet states (app) >> T1d-1 and T1d-2 offline: banner is a status, actions are aria-disabled with the visible reason, then back online
- Location: order-ahead-tablet/states.spec.ts:98:3

# Error details

```
Error: a blocked control stays focusable

expect(locator).not.toBeDisabled() failed

Locator:  getByRole('article', { name: 'Order 1', exact: true }).getByRole('button', { name: 'Start making, Order 1' })
Expected: not disabled
Received: disabled
Timeout:  10000ms

Call log:
  - a blocked control stays focusable getByRole('article', { name: 'Order 1', exact: true }).getByRole('button', { name: 'Start making, Order 1' }) with timeout 10000ms
  - waiting for getByRole('article', { name: 'Order 1', exact: true }).getByRole('button', { name: 'Start making, Order 1' })
    24 × locator resolved to <button type="button" aria-disabled="true" data-state="blocked" data-variant="primary" aria-describedby="blocked-_r_1_" aria-label="Start making, Order 1" class="inline-flex items-center justify-center gap-2 min-h-control-height min-w-target-min px-4 rounded-md text-label font-semibold text-center focus-ring transition-colors-fast bg-surface-disabled text-text-disabled border-0 cursor-not-allowed  ">…</button>
       - unexpected value "disabled"

```

```yaml
- button "Start making, Order 1" [disabled]: Start making
```

# Test source

```ts
  17  | 
  18  | const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;
  19  | const TABLET = { viewport: { width: 1194, height: 834 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;
  20  | 
  21  | async function openTablet(page: Page, url: string) {
  22  |   await page.goto(url);
  23  |   await page.getByRole('button', { name: 'Show orders' }).click();
  24  |   await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  25  | }
  26  | 
  27  | async function checks(page: Page, testInfo: Parameters<typeof expectNoAxeViolations>[1]) {
  28  |   await expectNoAxeViolations(page, testInfo);
  29  |   await expectTargetSizes(page);
  30  |   await expectNoHorizontalScroll(page);
  31  |   await expectUsConventions(page, 'tablet state');
  32  | }
  33  | 
  34  | test.describe('Tablet states (app)', () => {
  35  |   test('T1-3 empty board is accessible and says what to expect', async ({ stack, browser }, testInfo) => {
  36  |     const ctx = await browser.newContext(TABLET);
  37  |     const page = await ctx.newPage();
  38  |     await openTablet(page, stack.tabletUrl);
  39  |     await expect(page.getByText('No orders right now.', { exact: true })).toBeVisible();
  40  |     await expect(page.getByText('Orders appear here as soon as customers pay.', { exact: true })).toBeVisible();
  41  |     await checks(page, testInfo);
  42  |     await ctx.close();
  43  |   });
  44  | 
  45  |   test('OC-1, OC-7, OC-11, OC-17: Just in, Start making with Undo, Mark ready, Mark picked up; names follow "{label}, {target}"', async ({ stack, browser }, testInfo) => {
  46  |     const tCtx = await browser.newContext(TABLET);
  47  |     const pCtx = await browser.newContext(PHONE);
  48  |     const tablet = await tCtx.newPage();
  49  |     const phone = await pCtx.newPage();
  50  |     await openTablet(tablet, stack.tabletUrl);
  51  |     await phone.goto(stack.phoneUrl);
  52  |     const n = await placeLatteOrder(phone);
  53  |     const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
  54  |     await expect(card.getByText('Just in', { exact: true })).toBeVisible();
  55  |     await expect(tablet.getByRole('region', { name: 'Received', exact: true })).toBeVisible();
  56  |     await checks(tablet, testInfo);
  57  | 
  58  |     await card.getByRole('button', { name: `Start making, Order ${n}` }).click();
  59  |     await expect(tablet.getByRole('region', { name: 'Being made', exact: true }).getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  60  |     const undo = card.getByRole('button', { name: new RegExp(`^Undo, Order ${n}, \\d+ seconds left$`) });
  61  |     await expect(undo).toBeVisible();
  62  |     await checks(tablet, testInfo);
  63  |     await stack.advanceClock(10_000);
  64  |     await expect(undo).toBeHidden();
  65  |     // Undo window over: Start making is gone, Mark ready is the one primary
  66  |     await card.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
  67  |     await expect(tablet.getByRole('region', { name: 'Ready', exact: true }).getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  68  |     await stack.advanceClock(10_000);
  69  |     await card.getByRole('button', { name: `Mark picked up, Order ${n}` }).click();
  70  |     await expect(card).toBeHidden();
  71  |     await expect(tablet.getByText(`Order ${n} moved to Finished today.`).first()).toBeAttached();
  72  |     await tCtx.close();
  73  |     await pCtx.close();
  74  |   });
  75  | 
  76  |   test('OC-19 customer cancels: Check this order, 1 order to check, Got it moves it on; Canceled by customer', async ({ stack, browser }, testInfo) => {
  77  |     const tCtx = await browser.newContext(TABLET);
  78  |     const pCtx = await browser.newContext(PHONE);
  79  |     const tablet = await tCtx.newPage();
  80  |     const phone = await pCtx.newPage();
  81  |     await openTablet(tablet, stack.tabletUrl);
  82  |     await phone.goto(stack.phoneUrl);
  83  |     const n = await placeLatteOrder(phone);
  84  |     await phone.getByRole('button', { name: 'Cancel order' }).click();
  85  |     await phone.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
  86  |     const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
  87  |     await expect(card.getByText('Check this order', { exact: true })).toBeVisible();
  88  |     await expect(card.getByText('Canceled', { exact: true }).first()).toBeVisible();
  89  |     await expect(card.getByText('Canceled by customer', { exact: true })).toBeVisible();
  90  |     await expect(tablet.getByText('1 order to check', { exact: true })).toBeVisible();
  91  |     await checks(tablet, testInfo);
  92  |     await card.getByRole('button', { name: `Got it, Order ${n}` }).click();
  93  |     await expect(card).toBeHidden();
  94  |     await tCtx.close();
  95  |     await pCtx.close();
  96  |   });
  97  | 
  98  |   test('T1d-1 and T1d-2 offline: banner is a status, actions are aria-disabled with the visible reason, then back online', async ({ stack, browser }, testInfo) => {
  99  |     const tCtx = await browser.newContext(TABLET);
  100 |     const pCtx = await browser.newContext(PHONE);
  101 |     const tablet = await tCtx.newPage();
  102 |     const phone = await pCtx.newPage();
  103 |     await openTablet(tablet, stack.tabletUrl);
  104 |     await phone.goto(stack.phoneUrl);
  105 |     const n = await placeLatteOrder(phone);
  106 |     const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
  107 |     await expect(card).toBeVisible();
  108 |     await stack.dropConnections('baristas', 30_000);
  109 |     const offline = /Tablet offline\. Last updated 10:\d\d\sAM\. Orders may be out of date\./;
  110 |     await expect(tablet.getByText(offline).first()).toBeVisible();
  111 |     const live = await liveRoleOf(tablet, offline);
  112 |     expect.soft(live.found && live.role, 'offline banner is a status, not an alert').not.toBe('alert');
  113 |     const start = card.getByRole('button', { name: `Start making, Order ${n}` });
  114 |     await expect(start).toHaveAttribute('aria-disabled', 'true');
  115 |     await expect(card.getByText("Can't be used while the tablet is offline.", { exact: true })).toBeVisible();
  116 |     expect.soft(await start.getAttribute('aria-describedby'), 'blocked control points at its reason').not.toBeNull();
> 117 |     await expect(start, 'a blocked control stays focusable').not.toBeDisabled();
      |                                                                  ^ Error: a blocked control stays focusable
  118 |     await checks(tablet, testInfo);
  119 |     await stack.restoreConnections();
  120 |     await expect(tablet.getByText('Back online.').first()).toBeAttached({ timeout: 20_000 });
  121 |     await tCtx.close();
  122 |     await pCtx.close();
  123 |   });
  124 | 
  125 |   test('OC-25 Running late and OC-28 Pickup overdue: tags, Add 5 min, accessible', async ({ stack, browser }, testInfo) => {
  126 |     const tCtx = await browser.newContext(TABLET);
  127 |     const pCtx = await browser.newContext(PHONE);
  128 |     const tablet = await tCtx.newPage();
  129 |     const phone = await pCtx.newPage();
  130 |     await openTablet(tablet, stack.tabletUrl);
  131 |     await phone.goto(stack.phoneUrl);
  132 |     const n = await placeLatteOrder(phone);
  133 |     const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
  134 |     await card.getByRole('button', { name: `Start making, Order ${n}` }).click();
  135 |     await stack.advanceClock(10_000);
  136 |     await stack.advanceClock(15 * 60_000);
  137 |     await expect(card.getByText('Running late', { exact: true })).toBeVisible();
  138 |     await expect(card.getByRole('button', { name: `Add 5 min, Order ${n}` })).toBeVisible();
  139 |     await checks(tablet, testInfo);
  140 |     await card.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
  141 |     await stack.advanceClock(10_000);
  142 |     await stack.advanceClock(15 * 60_000 + 1_000);
  143 |     await expect(card.getByText('Pickup overdue', { exact: true })).toBeVisible();
  144 |     await checks(tablet, testInfo);
  145 |     await tCtx.close();
  146 |     await pCtx.close();
  147 |   });
  148 | 
  149 |   test('OC-29 closing sweep: orders leave the board and Finished today shows the reasons', async ({ stack, browser }, testInfo) => {
  150 |     const tCtx = await browser.newContext(TABLET);
  151 |     const pCtx = await browser.newContext(PHONE);
  152 |     const tablet = await tCtx.newPage();
  153 |     const phone = await pCtx.newPage();
  154 |     await openTablet(tablet, stack.tabletUrl);
  155 |     await phone.goto(stack.phoneUrl);
  156 |     const n = await placeLatteOrder(phone);
  157 |     await stack.advanceClock(7 * 3600_000 + 1_000); // 5:00:01 PM
  158 |     await expect(tablet.getByRole('article', { name: `Order ${n}`, exact: true })).toBeHidden();
  159 |     await tablet.getByRole('link', { name: 'Finished today' }).click();
  160 |     const finished = tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true });
  161 |     await expect(finished).toContainText('Not made before closing');
  162 |     await expect(finished).toContainText(/Canceled 5:00\sPM/);
  163 |     await checks(tablet, testInfo);
  164 |     await tCtx.close();
  165 |     await pCtx.close();
  166 |   });
  167 | });
  168 | 
```