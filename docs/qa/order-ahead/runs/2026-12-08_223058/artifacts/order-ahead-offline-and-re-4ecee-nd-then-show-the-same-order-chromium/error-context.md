# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/offline-and-restart.spec.ts >> Offline and reconnect (app) >> 5.5 offline on first load: both apps say so in the contract wording with no "Last updated", retry by themselves, and then show the same order
- Location: order-ahead/offline-and-restart.spec.ts:201:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Can\'t load your order. You\'re offline.').first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Can\'t load your order. You\'re offline.').first() with timeout 10000ms
  - waiting for getByText('Can\'t load your order. You\'re offline.').first()

```

```yaml
- main:
  - heading "We can't find this order. If you need help, talk to us at the counter." [level=1]
  - link "Back to menu":
    - /url: /
- status
```

# Test source

```ts
  111 |     await expect(phoneCard(phone, n)).toContainText("Choose within 5 min or we'll refund it.");
  112 |     await stack.dropConnections('customers', 120_000);
  113 |     await expect(phone.getByRole('status').filter({ hasText: OFFLINE_PHONE })).toBeVisible();
  114 |     await expect(phoneCard(phone, n)).toContainText("You're offline, so this time may be out of date.");
  115 |     await expect(phoneCard(phone, n)).toContainText("Choose within 5 min or we'll refund it."); // keeps counting locally
  116 |     await phone.clock.fastForward('05:05'); // the phone's own clock reaches the window end while offline
  117 |     await expect(phone.getByText("Time's up. We'll show what happened when you're back online.").first()).toBeVisible();
  118 |     await expect(phoneCard(phone, n)).not.toContainText("Choose within"); // the time-left line is replaced, never a refund claim
  119 |     await expect(phoneCard(phone, n)).not.toContainText("We've refunded");
  120 |     await expect(phone.getByRole('status').filter({ hasText: OFFLINE_PHONE })).toBeVisible(); // still marked out of date
  121 |     await stack.advanceClock(5 * 60_000 + 5_000); // the server really ends the window
  122 |     await expect(tabletDetail(tablet, n)).toContainText('Total refunded $3.80');
  123 |     await stack.restoreConnections();
  124 |     await expect(phone.getByText("Time's up.")).toHaveCount(0);
  125 |     const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
  126 |     expect(p.itemStates).toEqual(['item_refunded', 'normal']);
  127 |     expect(t.itemStates).toEqual(['item_refunded', 'normal']);
  128 |     expect(p.flags).toEqual([]);
  129 |   });
  130 | 
  131 |   test('5.5 "Time\'s up" while the tablet is offline, then reconnect: the tablet shows the server\'s result and matches the phone', async ({ stack, pair }) => {
  132 |     const { phone, tablet } = pair;
  133 |     await tablet.clock.install();
  134 |     await openTablet(tablet, stack);
  135 |     await openPhone(phone, stack);
  136 |     const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  137 |     await expect(tabletCard(tablet, n)).toBeVisible();
  138 |     await tabletTap(tablet, 'Start making', n);
  139 |     await tabletOpenDetail(tablet, n);
  140 |     await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  141 |     await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (5 min left)');
  142 |     await stack.dropConnections('baristas', 120_000);
  143 |     await expect(tablet.getByRole('status').filter({ hasText: OFFLINE_TABLET })).toBeVisible();
  144 |     await tablet.clock.fastForward('05:05');
  145 |     await expect(tablet.getByText("Time's up. Waiting to reconnect.").first()).toBeVisible();
  146 |     // OC-38: the minutes stop; the flag detail reads "Waiting for Sam" with no minutes and no period
  147 |     await expect(tabletDetail(tablet, n)).toContainText('Swap or refund needed. Waiting for Sam');
  148 |     await expect(tabletDetail(tablet, n)).not.toContainText('min left');
  149 |     await advanceAsCustomerDev(stack, 5 * 60_000 + 5_000);
  150 |     await expect(phoneCard(phone, n)).toContainText('Total refunded $3.80');
  151 |     await stack.restoreConnections();
  152 |     await expect(tablet.getByText("Time's up.")).toHaveCount(0);
  153 |     const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
  154 |     expect(t.itemStates).toEqual(['item_refunded', 'normal']);
  155 |     expect(p.itemStates).toEqual(['item_refunded', 'normal']);
  156 |     expect(t.text).toContain('Check this order');
  157 |   });
  158 | 
  159 |   test('5.5 action sent just before dropping (phone): the cancel was applied but the reply was lost; on reconnect the phone says "Order {n} was canceled: Canceled by you." and shows the Canceled view', async ({ stack, pair }) => {
  160 |     const { phone, tablet } = pair;
  161 |     const hold = await installHold(phone);
  162 |     const n = await pairPlaceAndOpen(pair, stack);
  163 |     hold.start('order_updated', 'result');
  164 |     await phoneCancelOrder(phone, n);
  165 |     await expect(tabletCard(tablet, n).getByText('Canceled by customer', { exact: true })).toBeVisible(); // the server applied it
  166 |     expect((await viewOf(phoneCard(phone, n))).status, 'the phone never saw the reply').toBe('received');
  167 |     await stack.dropConnections('customers', 60_000);
  168 |     hold.discard();
  169 |     // (the offline notice also shows inside the open Cancel dialog, P6-C7, so there are two)
  170 |     await expect(phone.getByRole('status').filter({ hasText: /You're offline/ }).first()).toBeVisible();
  171 |     await stack.restoreConnections();
  172 |     await expect(phone.getByText(`Order ${n} was canceled: Canceled by you.`).first()).toBeAttached();
  173 |     const { p, t } = await expectAgree(phone, tablet, n);
  174 |     expect(p.status).toBe('cancelled');
  175 |     expect(p.text).toContain('Canceled by you');
  176 |     expect(t.text).toContain('Canceled by customer');
  177 |     expect(p.text.match(/Total refunded \$3\.80/g)).toHaveLength(1);
  178 |   });
  179 | 
  180 |   test('5.5 action sent just before dropping (tablet): Start making was applied but the reply was lost; on reconnect the tablet shows the server state, once, with no refusal', async ({ stack, pair }) => {
  181 |     const { phone, tablet } = pair;
  182 |     const hold = await installHold(tablet);
  183 |     await openTablet(tablet, stack);
  184 |     await openPhone(phone, stack);
  185 |     const n = await placeOrder(phone, {});
  186 |     await expect(tabletCard(tablet, n)).toBeVisible();
  187 |     hold.start('order_updated', 'result');
  188 |     await tabletTap(tablet, 'Start making', n);
  189 |     await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
  190 |     await stack.dropConnections('baristas', 60_000);
  191 |     hold.discard();
  192 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
  193 |     await stack.restoreConnections();
  194 |     await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  195 |     const { p, t } = await expectAgree(phone, tablet, n);
  196 |     expect(p.status).toBe('being_made');
  197 |     expect(t.timestamps.filter((s) => s.startsWith('Started'))).toHaveLength(1);
  198 |     await expect(tablet.getByRole('alert').filter({ hasText: /changed before your tap/ })).toHaveCount(0);
  199 |   });
  200 | 
  201 |   test('5.5 offline on first load: both apps say so in the contract wording with no "Last updated", retry by themselves, and then show the same order', async ({ stack, pair }) => {
  202 |     const { phone, tablet } = pair;
  203 |     const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
  204 |     await tabletTap(tablet, 'Start making', n);
  205 |     await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
  206 |     // the server refuses every new connection for 15 s; both pages reload into that
  207 |     await stack.dropConnections('all', 15_000);
  208 |     await phone.reload();
  209 |     await tablet.reload();
  210 |     await tablet.getByRole('button', { name: 'Show orders' }).click();
> 211 |     await expect(phone.getByText("Can't load your order. You're offline.").first()).toBeVisible();
      |                                                                                     ^ Error: expect(locator).toBeVisible() failed
  212 |     await expect(tablet.getByText("Can't load orders. The tablet is offline.").first()).toBeVisible();
  213 |     expect(await pageText(phone)).not.toContain('Last updated');
  214 |     expect(await pageText(tablet)).not.toContain('Last updated');
  215 |     // the refusal ends by itself; both retry automatically and agree
  216 |     await expect(tabletCard(tablet, n)).toBeVisible({ timeout: 45_000 });
  217 |     await expect(phoneCard(phone, n)).toBeVisible({ timeout: 45_000 });
  218 |     const { p, t } = await expectAgree(phone, tablet, n);
  219 |     expect(p.status).toBe('being_made');
  220 |     expect(t.status).toBe('being_made');
  221 |     expect(await pageText(phone)).not.toContain("Can't load your order");
  222 |     expect(await pageText(tablet)).not.toContain("Can't load orders");
  223 |   });
  224 | 
  225 |   test('Reconnect catch-up for both devices at once: both drop, the order changes, both come back and agree', async ({ stack, pair }) => {
  226 |     const { phone, tablet } = pair;
  227 |     const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  228 |     await tabletTap(tablet, 'Start making', n);
  229 |     // Both devices end up offline, so nobody can send "restore": the refusals end by themselves.
  230 |     const drop = (target: 'customers' | 'baristas') =>
  231 |       stack.dev({ type: 'drop_connections', target, refuseReconnectMs: 8_000 }, 'barista');
  232 |     await drop('customers');
  233 |     await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeVisible();
  234 |     // change on the tablet, then take the tablet away too
  235 |     await tabletOpenDetail(tablet, n);
  236 |     await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  237 |     await tabletCloseDetail(tablet);
  238 |     await drop('baristas');
  239 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
  240 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden({ timeout: 45_000 });
  241 |     await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeHidden({ timeout: 45_000 });
  242 |     const { p, t } = await expectAgree(phone, tablet, n);
  243 |     expect(p.flags).toEqual(['swap_or_refund_needed']);
  244 |     expect(t.flags).toEqual(['swap_or_refund_needed']);
  245 |     expect(p.itemStates).toEqual(['unavailable', 'normal']);
  246 |     await expectUsCopy(phone, tablet);
  247 |   });
  248 | });
  249 | 
  250 | test.describe('Server restart (app)', () => {
  251 |   test('restart: orders, items, flags, the choice window, Got it and the dev clock survive; both devices reconnect to the same state and keep syncing', async ({ stack, pair }) => {
  252 |     const { phone, tablet } = pair;
  253 |     const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  254 |     const m = await (async () => {
  255 |       await phone.goto(stack.phoneUrl);
  256 |       return placeOrder(phone, { name: 'Mia', lines: [{ item: 'Banana bread' }] });
  257 |     })();
  258 |     await phoneCancelOrder(phone, m); // a change waiting for Got it
  259 |     await expect(tabletCard(tablet, m).getByText('Check this order', { exact: true })).toBeVisible();
  260 |     await tabletTap(tablet, 'Start making', n);
  261 |     await stack.advanceClock(11_000);
  262 |     await tabletOpenDetail(tablet, n);
  263 |     await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  264 |     await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (5 min left)');
  265 |     await tabletCloseDetail(tablet);
  266 |     await stack.advanceClock(2 * 60_000); // 3 minutes of the window left
  267 |     await phone.goto(`${stack.phoneUrl}`);
  268 |     await phone.getByRole('link', { name: `View order ${n}` }).click();
  269 |     const before = await expectAgree(phone, tablet, n);
  270 |     await stack.restartServer();
  271 |     // both reconnect on their own
  272 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden({ timeout: 30_000 });
  273 |     const after = await expectAgree(phone, tablet, n);
  274 |     expect(after.p.itemStates).toEqual(before.p.itemStates);
  275 |     expect(after.p.flags).toEqual(['swap_or_refund_needed']);
  276 |     expect(after.p.timestamps).toEqual(before.p.timestamps);
  277 |     expect(after.t.timestamps).toEqual(before.t.timestamps);
  278 |     expect(after.p.slots['notices']).toContain("Choose within 3 min or we'll refund it."); // dev clock survived
  279 |     // the canceled order is still waiting for Got it, and it is order m, not a new one
  280 |     await expect(tabletCard(tablet, m).getByText('Check this order', { exact: true })).toBeVisible();
  281 |     // the window still ends on schedule after the restart
  282 |     await stack.advanceClock(3 * 60_000 + 2_000);
  283 |     await expect(phoneCard(phone, n)).toContainText('Total refunded $3.80');
  284 |     const end = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n).or(tabletCard(tablet, n)) });
  285 |     expect(end.p.itemStates).toEqual(['item_refunded', 'normal']);
  286 |     // and new work after the restart still syncs, with the next order number
  287 |     await tabletTap(tablet, 'Got it', m);
  288 |     await expect(tabletCard(tablet, m)).toHaveCount(0);
  289 |     await phone.goto(stack.phoneUrl);
  290 |     const k = await placeOrder(phone, { name: 'Kit', lines: [{ item: 'Banana bread' }] });
  291 |     expect(k).toBe(3);
  292 |     await expect(tabletCard(tablet, k)).toBeVisible();
  293 |     await expectAgree(phone, tablet, k);
  294 |   });
  295 | });
  296 | 
  297 | function advanceAsCustomerDev(stack: import('../lib/stack').Stack, ms: number) {
  298 |   return stack.dev({ type: 'advance_clock', ms }, 'customer');
  299 | }
  300 | 
```