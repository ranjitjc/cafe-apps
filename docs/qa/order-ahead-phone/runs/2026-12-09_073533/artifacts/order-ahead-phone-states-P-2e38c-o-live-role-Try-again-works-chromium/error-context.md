# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/states.spec.ts >> Phone states (app) >> P5-12 payment failed: the locked sentence, the banner is focused with no live role, Try again works
- Location: order-ahead-phone/states.spec.ts:101:3

# Error details

```
Error: focus is on the failure message (flow section 6 item 6)

expect(received).toContain(expected) // indexOf

Expected substring: "Your payment didn't go through"
Received string:    "Try again"
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - main [ref=e4]:
    - article [ref=e5]:
      - generic [ref=e6]:
        - heading "Order 1" [active] [level=1] [ref=e7]
        - paragraph [ref=e8]: for Sam
      - generic [ref=e9]:
        - generic [ref=e10]: Received
        - paragraph [ref=e16]: We've got your order. We'll start making it soon.
        - paragraph [ref=e17]: ASAP
        - paragraph [ref=e18]: Ready around 10:10 AM
        - paragraph [ref=e19]:
          - generic [ref=e20]: Placed 10:00 AM
      - list [ref=e21]:
        - listitem [ref=e22]:
          - generic [ref=e23]:
            - generic [ref=e24]:
              - generic [ref=e25]: 1 x Latte
              - generic [ref=e27]: Regular, Oat milk
            - generic [ref=e28]: $3.80
      - generic [ref=e29]:
        - paragraph [ref=e30]: Paid
        - paragraph [ref=e31]: Total $3.80
      - button "Cancel order" [ref=e33]
    - generic [ref=e36]:
      - generic [ref=e37]: This order is saved on this phone. Open 127.0.0.1:26757 again to find it.
      - button "Close message" [ref=e42]:
        - generic [ref=e43]: Close
  - status
```

# Test source

```ts
  21  | //  - docs/build/order-ahead-phone.md section 4 (state map: how to reach each state)
  22  | //  - docs/ux/order-ahead-phone/flow.md state inventory P0-1 closed, P0-2/P0-3 paused and resumed,
  23  | //    P0-4 offline, P5-12 payment failed, P6-9 pickup overdue, P6-11a one minute left, P6-17 window
  24  | //    ended, P6-19 running late, P6-C1.. cancel dialog; copy deck 5.1 and 5.2; 5.4 announcement modes
  25  | //  - docs/design-system/components.md section 9 (banner modes: a focused banner has no live role;
  26  | //    first-load banners are not announced; the default is status, alert for error and warning)
  27  | //  - docs/ux/order-ahead/order-contract.md rev 5 (wording; US English)
  28  | //  - WCAG 2.2 AA: 1.4.3, 1.4.10, 2.4.3, 4.1.3
  29  | 
  30  | const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;
  31  | 
  32  | async function openTablet(page: Page, url: string) {
  33  |   await page.goto(url);
  34  |   await page.getByRole('button', { name: 'Show orders' }).click();
  35  |   await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  36  | }
  37  | 
  38  | async function axeAndSize(page: Page, testInfo: Parameters<typeof expectNoAxeViolations>[1]) {
  39  |   await settleAnimations(page);
  40  |   await expectNoAxeViolations(page, testInfo);
  41  |   await expectContrastDetail(page, 'state');
  42  |   await expectTargetSizes(page);
  43  |   await expectNoHorizontalScroll(page);
  44  |   await expectUsConventions(page, 'state');
  45  | }
  46  | 
  47  | test.describe('Phone states (app)', () => {
  48  |   test('P0-1 closed: the message, no live role on first load, accessible at 390 and with text at 200%', async ({ stack, browser }, testInfo) => {
  49  |     await stack.advanceClock(6 * 3600_000 + 35 * 60_000); // 4:35 PM, after ordering ends (4:30 PM)
  50  |     const context = await browser.newContext(PHONE);
  51  |     const page = await context.newPage();
  52  |     await page.goto(stack.phoneUrl);
  53  |     const closed = /We're closed\. Ordering ahead opens at 7:30\sAM\./;
  54  |     await expect(page.getByText(closed).first()).toBeVisible();
  55  |     const live = await liveRoleOf(page, closed);
  56  |     expect.soft(live.found && live.role, 'a banner present at first load is not announced (flow 5.4)').not.toBe('alert');
  57  |     await axeAndSize(page, testInfo);
  58  |     await zoomText200(page);
  59  |     await expectNoHorizontalScroll(page);
  60  |     await context.close();
  61  |   });
  62  | 
  63  |   test('P0-2 and P0-3 paused, then resumed when a tablet reconnects: paused text, resumed is polite', async ({ stack, browser }, testInfo) => {
  64  |     await stack.dev({ type: 'advance_clock', ms: 4 * 60_000 }, 'customer'); // no tablet for 2+ minutes
  65  |     const context = await browser.newContext(PHONE);
  66  |     const page = await context.newPage();
  67  |     await page.goto(stack.phoneUrl);
  68  |     const paused =
  69  |       'Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes.';
  70  |     await expect(page.getByText(paused, { exact: true })).toBeVisible();
  71  |     await axeAndSize(page, testInfo);
  72  |     const tabletCtx = await browser.newContext({ viewport: { width: 1194, height: 834 } });
  73  |     const tablet = await tabletCtx.newPage();
  74  |     await openTablet(tablet, stack.tabletUrl);
  75  |     const resumed = 'Ordering ahead is back on. You can place your order now.';
  76  |     await expect(page.getByText(resumed, { exact: true })).toBeVisible();
  77  |     const live = await liveRoleOf(page, resumed);
  78  |     expect.soft(live.found && live.role, 'the resumed message is polite (status), not an alert').toBe('status');
  79  |     await tabletCtx.close();
  80  |     await context.close();
  81  |   });
  82  | 
  83  |   test('P0-4 offline: "You\'re offline. Last updated", polite not alert, then back online', async ({ stack, browser }, testInfo) => {
  84  |     const context = await browser.newContext(PHONE);
  85  |     const page = await context.newPage();
  86  |     await page.goto(stack.phoneUrl);
  87  |     await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  88  |     await expect(page.locator('[aria-live="assertive"]'), 'the phone has its assertive live region').toHaveCount(1);
  89  |     await expect(page.locator('[aria-live="polite"]').first()).toBeAttached();
  90  |     await stack.dropConnections('customers', 30_000);
  91  |     const offline = /You're offline\. Last updated 10:\d\d\sAM\./;
  92  |     await expect(page.getByText(offline).first()).toBeVisible();
  93  |     const live = await liveRoleOf(page, offline);
  94  |     expect.soft(live.found && live.role, 'offline banner is a status, not an alert (components.md section 9)').not.toBe('alert');
  95  |     await axeAndSize(page, testInfo);
  96  |     await stack.restoreConnections();
  97  |     await expect(page.getByText(offline)).toBeHidden({ timeout: 20_000 });
  98  |     await context.close();
  99  |   });
  100 | 
  101 |   test('P5-12 payment failed: the locked sentence, the banner is focused with no live role, Try again works', async ({ stack, browser }, testInfo) => {
  102 |     const context = await browser.newContext(PHONE);
  103 |     const page = await context.newPage();
  104 |     await page.goto(stack.phoneUrl);
  105 |     await addLatte(page);
  106 |     await page.getByRole('link', { name: 'Cart' }).click();
  107 |     await page.getByRole('button', { name: 'Choose pickup time' }).click();
  108 |     await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  109 |     await page.getByRole('button', { name: 'Continue' }).click();
  110 |     await page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
  111 |     await stack.failNextPayment();
  112 |     await page.getByRole('button', { name: 'Pay and place order' }).click();
  113 |     const failed =
  114 |       "Your payment didn't go through. You haven't been charged. Check your details and try again.";
  115 |     const banner = page.getByText(failed, { exact: true });
  116 |     await expect(banner).toBeVisible();
  117 |     const live = await liveRoleOf(page, failed);
  118 |     expect.soft(live.found && live.role, 'focused banner has no live role (components.md section 9)').toBeNull();
  119 |     expect.soft(live.found && live.live, 'focused banner has no aria-live').toBeNull();
  120 |     const focusedText = await page.evaluate(() => document.activeElement?.textContent ?? '');
> 121 |     expect.soft(focusedText, 'focus is on the failure message (flow section 6 item 6)').toContain("Your payment didn't go through");
      |                                                                                         ^ Error: focus is on the failure message (flow section 6 item 6)
  122 |     await axeAndSize(page, testInfo);
  123 |     await page.getByRole('button', { name: 'Try again' }).click();
  124 |     await expect(page.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toBeVisible();
  125 |     await context.close();
  126 |   });
  127 | 
  128 |   test('P6 Received, Being made, Running late, Ready, Pickup overdue: wording, polite status and accessibility', async ({ stack, pair }, testInfo) => {
  129 |     const { phone, tablet } = pair;
  130 |     await openTablet(tablet, stack.tabletUrl);
  131 |     await phone.goto(stack.phoneUrl);
  132 |     const n = await placeLatteOrder(phone);
  133 |     const card = phone.getByRole('article', { name: `Order ${n}`, exact: true });
  134 |     await expect(card.getByText('Received', { exact: true })).toBeVisible();
  135 |     await expect(card).toContainText("We've got your order. We'll start making it soon.");
  136 |     await axeAndSize(phone, testInfo);
  137 | 
  138 |     await tablet.getByRole('button', { name: `Start making, Order ${n}` }).click();
  139 |     await expect(card.getByText('Being made', { exact: true })).toBeVisible();
  140 |     await expect(card.getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
  141 |     await stack.advanceClock(10_000);
  142 |     await stack.advanceClock(15 * 60_000);
  143 |     await expect(card.getByText('Running late.', { exact: true })).toBeVisible();
  144 |     await expect(card.getByText("We're working on it.", { exact: true })).toBeVisible();
  145 |     const late = await liveRoleOf(phone, 'Running late.');
  146 |     expect.soft(late.found && late.role, 'Running late is polite, never an alert').not.toBe('alert');
  147 |     await axeAndSize(phone, testInfo);
  148 | 
  149 |     await tablet.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
  150 |     await expect(card.getByText('Ready', { exact: true }).first()).toBeVisible();
  151 |     await stack.advanceClock(10_000);
  152 |     await stack.advanceClock(15 * 60_000 + 1_000);
  153 |     await expect(card.getByText('Your order is waiting at the counter.', { exact: true })).toBeVisible();
  154 |     await axeAndSize(phone, testInfo);
  155 |     expect(pair.errors, 'uncaught page errors').toEqual([]);
  156 |   });
  157 | 
  158 |   test('P6-11 to P6-17 unavailable item: notice, one minute left, window ends with a system refund and cancel', async ({ stack, pair }, testInfo) => {
  159 |     const { phone, tablet } = pair;
  160 |     await openTablet(tablet, stack.tabletUrl);
  161 |     await phone.goto(stack.phoneUrl);
  162 |     const n = await placeLatteOrder(phone);
  163 |     await tablet.getByRole('button', { name: `Start making, Order ${n}` }).click();
  164 |     await tablet.getByRole('link', { name: `Order ${n}`, exact: true }).click();
  165 |     await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
  166 |     const dialog = tablet.getByRole('dialog', { name: "What can't you make?" });
  167 |     await dialog.getByText('Oat milk only', { exact: true }).click();
  168 |     await dialog.getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  169 |     await expect(dialog).toBeHidden();
  170 | 
  171 |     const card = phone.getByRole('article', { name: `Order ${n}`, exact: true });
  172 |     await expect(card).toContainText('Sorry, Latte is unavailable. Choose a swap or a refund for it.');
  173 |     await expect(card).toContainText("Choose within 5 min or we'll refund it.");
  174 |     await expect(card.getByRole('button', { name: 'Refund this item, Latte' })).toBeVisible();
  175 |     await expect(card.getByRole('link', { name: 'Choose a swap for Latte' })).toBeVisible();
  176 |     await axeAndSize(phone, testInfo);
  177 | 
  178 |     await stack.advanceClock(4 * 60_000);
  179 |     const oneMin = "1 minute left to choose for Latte. After that, we'll refund it.";
  180 |     await expect(card.getByText(oneMin, { exact: true })).toBeVisible();
  181 |     await expect(card.getByRole('timer').first(), 'one-minute warning is a timer region').toBeAttached();
  182 |     await axeAndSize(phone, testInfo);
  183 | 
  184 |     await stack.advanceClock(61_000);
  185 |     await expect(card.getByText('Canceled', { exact: true }).first()).toBeVisible();
  186 |     await expect(card.getByText('All items unavailable', { exact: true })).toBeVisible();
  187 |     await expect(card).toContainText("Sorry, nothing in this order was available. We've refunded $3.80.");
  188 |     await expect(card).toContainText(/Canceled 10:\d\d\sAM/);
  189 |     await axeAndSize(phone, testInfo);
  190 |   });
  191 | 
  192 |   test('P6-C1 cancel dialog: a real dialog with the locked question, focus inside, Escape closes, then Canceled by you', async ({ stack, browser }, testInfo) => {
  193 |     const context = await browser.newContext(PHONE);
  194 |     const page = await context.newPage();
  195 |     await trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl]);
  196 |     await page.goto(stack.phoneUrl);
  197 |     const n = await placeLatteOrder(page);
  198 |     const open = page.getByRole('button', { name: 'Cancel order' });
  199 |     await open.click();
  200 |     const dialog = page.getByRole('dialog', { name: `Cancel order ${n}? We'll refund $3.80.` });
  201 |     await expect(dialog).toBeVisible();
  202 |     expect.soft(await dialog.getAttribute('aria-modal'), 'dialog is modal').toBe('true');
  203 |     await expect(dialog.getByRole('button', { name: 'Keep order' })).toBeVisible();
  204 |     expect.soft(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]')), 'focus is inside the dialog').toBe(true);
  205 |     await axeAndSize(page, testInfo);
  206 |     await page.keyboard.press('Escape');
  207 |     await expect(dialog).toBeHidden();
  208 |     await expect(open, 'focus returns to the control that opened the dialog').toBeFocused();
  209 |     await open.click();
  210 |     await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
  211 |     const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
  212 |     await expect(card.getByText('Canceled', { exact: true }).first()).toBeVisible();
  213 |     await expect(card.getByText('Canceled by you', { exact: true })).toBeVisible();
  214 |     await expect(card).toContainText("You canceled this order. We've refunded $3.80.");
  215 |     await expectUsConventions(page, 'canceled order');
  216 |     await context.close();
  217 |   });
  218 | });
  219 | 
```