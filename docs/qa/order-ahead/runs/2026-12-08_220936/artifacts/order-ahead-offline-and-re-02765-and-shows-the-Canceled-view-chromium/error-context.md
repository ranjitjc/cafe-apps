# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/offline-and-restart.spec.ts >> Offline and reconnect (app) >> 5.5 action sent just before dropping (phone): the cancel was applied but the reply was lost; on reconnect the phone says "Order {n} was canceled: Canceled by you." and shows the Canceled view
- Location: order-ahead/offline-and-restart.spec.ts:149:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('status').filter({ hasText: /You're offline/ })
Expected: visible
Error: strict mode violation: getByRole('status').filter({ hasText: /You're offline/ }) resolved to 2 elements:
    1) <div role="status" data-part="banner" data-tone="offline" data-announce="status" class="flex items-start gap-3 rounded-md border-s-accent p-4 text-body text-text enter-base bg-neutral-subtle border-s-neutral-strong border-y-base border-e-base border-y-border-subtle border-e-border-subtle  ">…</div> aka locator('#root').getByRole('status').filter({ hasText: 'You\'re offline. Last updated' })
    2) <div role="status" data-part="banner" data-tone="offline" data-announce="status" class="flex items-start gap-3 rounded-md border-s-accent p-4 text-body text-text enter-base bg-neutral-subtle border-s-neutral-strong   ">…</div> aka getByRole('dialog', { name: 'Cancel order 1? We\'ll refund $' }).getByRole('status')

Call log:
  - Expect "toBeVisible" getByRole('status').filter({ hasText: /You're offline/ }) with timeout 10000ms
  - waiting for getByRole('status').filter({ hasText: /You're offline/ })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - status [ref=e6]:
        - generic [ref=e12]:
          - text: You're offline. Last updated
          - generic [ref=e13]: 10:00 AM
          - text: .
      - main [ref=e14]:
        - article [ref=e15]:
          - generic [ref=e16]:
            - heading "Order 1" [level=1] [ref=e17]
            - paragraph [ref=e18]: for Sam
          - generic [ref=e19]:
            - generic [ref=e20]: Received
            - paragraph [ref=e26]: We've got your order. We'll start making it soon.
            - paragraph [ref=e27]: ASAP
            - paragraph [ref=e28]: Ready around 10:10 AM
            - paragraph [ref=e29]:
              - generic [ref=e30]: Placed 10:00 AM
          - list [ref=e31]:
            - listitem [ref=e32]:
              - generic [ref=e33]:
                - generic [ref=e34]:
                  - generic [ref=e35]: 1 x Latte
                  - generic [ref=e37]: Regular, Oat milk
                - generic [ref=e38]: $3.80
          - generic [ref=e39]:
            - paragraph [ref=e40]: Paid
            - paragraph [ref=e41]: Total $3.80
          - generic [ref=e42]:
            - button "Cancel order" [disabled] [ref=e43]
            - paragraph [ref=e45]: You can cancel once you're back online.
        - generic [ref=e46]:
          - generic [ref=e49]: This order is saved on this phone. Open 127.0.0.1:54906 again to find it.
          - button "Close message" [ref=e51]:
            - generic [ref=e55]: Close
    - status
  - generic: Paying…
  - dialog "Cancel order 1? We'll refund $3.80." [ref=e59]:
    - heading "Cancel order 1? We'll refund $3.80." [level=2] [ref=e60]
    - status [ref=e61]:
      - generic [ref=e67]:
        - text: You're offline. Last updated
        - generic [ref=e68]: 10:00 AM
        - text: .
    - generic [ref=e69]:
      - button "Canceling…" [disabled] [active] [ref=e70]
      - button "Keep order" [disabled] [ref=e73]
```

# Test source

```ts
  59  |     await expect(phoneCard(phone, n).getByText('Picked up', { exact: true }).first()).toBeVisible(); // live again
  60  |     await expectAgree(phone, tablet, n);
  61  |   });
  62  | 
  63  |   test('5.5 tablet offline: it says so, blocks every action including Got it with the reason, and keeps a changed order marked; on reconnect it shows what the phones did meanwhile and matches each phone', async ({ stack, pair }) => {
  64  |     const { phone, tablet } = pair;
  65  |     const a = await pairPlaceAndOpen(pair, stack, { name: 'Ann' });
  66  |     await phoneCancelOrder(phone, a); // a change waiting for Got it
  67  |     await expect(tabletCard(tablet, a).getByText('Check this order', { exact: true })).toBeVisible();
  68  |     await stack.dropConnections('baristas', 60_000);
  69  |     await expect(tablet.getByRole('status').filter({ hasText: OFFLINE_TABLET })).toBeVisible();
  70  |     const gotIt = tabletCard(tablet, a).getByRole('button', { name: `Got it, Order ${a}` });
  71  |     await expect(gotIt).toHaveAttribute('aria-disabled', 'true');
  72  |     await expect(tabletCard(tablet, a)).toContainText("Can't be used while the tablet is offline.");
  73  |     await gotIt.click({ force: true });
  74  |     await expect(tabletCard(tablet, a).getByText('Check this order', { exact: true })).toBeVisible(); // stays marked
  75  |     // meanwhile the phone places order B
  76  |     await phone.goto(stack.phoneUrl);
  77  |     const b = await placeOrder(phone, { name: 'Ben', lines: [{ item: 'Banana bread' }] });
  78  |     await expect(tabletCard(tablet, b)).toHaveCount(0); // the tablet has not heard
  79  |     await stack.restoreConnections();
  80  |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden();
  81  |     await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${b}`, exact: true })).toBeVisible();
  82  |     await expect(tabletCard(tablet, b).getByText('Just in', { exact: true })).toBeVisible();
  83  |     const vb = await expectAgree(phone, tablet, b);
  84  |     expect(vb.t.status).toBe('received');
  85  |     const ta = await viewOf(tabletCard(tablet, a));
  86  |     expect(ta.text).toContain('Canceled by customer');
  87  |     expect(ta.text).toContain('Check this order');
  88  |     // Got it works again, and is stored on the server
  89  |     await tabletTap(tablet, 'Got it', a);
  90  |     await expect(tabletCard(tablet, a)).toHaveCount(0);
  91  |     await tablet.reload();
  92  |     await tablet.getByRole('button', { name: 'Show orders' }).click();
  93  |     await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  94  |     await expect(tabletCard(tablet, a)).toHaveCount(0);
  95  |     await expect(tabletCard(tablet, b)).toBeVisible();
  96  |   });
  97  | 
  98  |   test('5.5 "Time\'s up" while the phone is offline, then reconnect: the phone shows the server\'s result and matches the tablet', async ({ stack, pair }) => {
  99  |     const { phone, tablet } = pair;
  100 |     await phone.clock.install();
  101 |     await openTablet(tablet, stack);
  102 |     await openPhone(phone, stack);
  103 |     const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  104 |     await expect(tabletCard(tablet, n)).toBeVisible();
  105 |     await tabletTap(tablet, 'Start making', n);
  106 |     await tabletOpenDetail(tablet, n);
  107 |     await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  108 |     await expect(phoneCard(phone, n)).toContainText("Choose within 5 min or we'll refund it.");
  109 |     await stack.dropConnections('customers', 120_000);
  110 |     await expect(phone.getByRole('status').filter({ hasText: OFFLINE_PHONE })).toBeVisible();
  111 |     await phone.clock.fastForward('05:05'); // the phone's own clock reaches the window end while offline
  112 |     await expect(phone.getByText("Time's up. We'll show what happened when you're back online.").first()).toBeVisible();
  113 |     await expect(phone.getByRole('status').filter({ hasText: OFFLINE_PHONE })).toBeVisible(); // still marked out of date
  114 |     await stack.advanceClock(5 * 60_000 + 5_000); // the server really ends the window
  115 |     await expect(tabletDetail(tablet, n)).toContainText('Total refunded $3.80');
  116 |     await stack.restoreConnections();
  117 |     await expect(phone.getByText("Time's up.")).toHaveCount(0);
  118 |     const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
  119 |     expect(p.itemStates).toEqual(['item_refunded', 'normal']);
  120 |     expect(t.itemStates).toEqual(['item_refunded', 'normal']);
  121 |     expect(p.flags).toEqual([]);
  122 |   });
  123 | 
  124 |   test('5.5 "Time\'s up" while the tablet is offline, then reconnect: the tablet shows the server\'s result and matches the phone', async ({ stack, pair }) => {
  125 |     const { phone, tablet } = pair;
  126 |     await tablet.clock.install();
  127 |     await openTablet(tablet, stack);
  128 |     await openPhone(phone, stack);
  129 |     const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  130 |     await expect(tabletCard(tablet, n)).toBeVisible();
  131 |     await tabletTap(tablet, 'Start making', n);
  132 |     await tabletOpenDetail(tablet, n);
  133 |     await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  134 |     await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (5 min left)');
  135 |     await stack.dropConnections('baristas', 120_000);
  136 |     await expect(tablet.getByRole('status').filter({ hasText: OFFLINE_TABLET })).toBeVisible();
  137 |     await tablet.clock.fastForward('05:05');
  138 |     await expect(tablet.getByText("Time's up. Waiting to reconnect.").first()).toBeVisible();
  139 |     await advanceAsCustomerDev(stack, 5 * 60_000 + 5_000);
  140 |     await expect(phoneCard(phone, n)).toContainText('Total refunded $3.80');
  141 |     await stack.restoreConnections();
  142 |     await expect(tablet.getByText("Time's up.")).toHaveCount(0);
  143 |     const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
  144 |     expect(t.itemStates).toEqual(['item_refunded', 'normal']);
  145 |     expect(p.itemStates).toEqual(['item_refunded', 'normal']);
  146 |     expect(t.text).toContain('Check this order');
  147 |   });
  148 | 
  149 |   test('5.5 action sent just before dropping (phone): the cancel was applied but the reply was lost; on reconnect the phone says "Order {n} was canceled: Canceled by you." and shows the Canceled view', async ({ stack, pair }) => {
  150 |     const { phone, tablet } = pair;
  151 |     const hold = await installHold(phone);
  152 |     const n = await pairPlaceAndOpen(pair, stack);
  153 |     hold.start('order_updated', 'result');
  154 |     await phoneCancelOrder(phone, n);
  155 |     await expect(tabletCard(tablet, n).getByText('Canceled by customer', { exact: true })).toBeVisible(); // the server applied it
  156 |     expect((await viewOf(phoneCard(phone, n))).status, 'the phone never saw the reply').toBe('received');
  157 |     await stack.dropConnections('customers', 60_000);
  158 |     hold.discard();
> 159 |     await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeVisible();
      |                                                                                   ^ Error: expect(locator).toBeVisible() failed
  160 |     await stack.restoreConnections();
  161 |     await expect(phone.getByText(`Order ${n} was canceled: Canceled by you.`).first()).toBeAttached();
  162 |     const { p, t } = await expectAgree(phone, tablet, n);
  163 |     expect(p.status).toBe('cancelled');
  164 |     expect(p.text).toContain('Canceled by you');
  165 |     expect(t.text).toContain('Canceled by customer');
  166 |     expect(p.text.match(/Total refunded \$3\.80/g)).toHaveLength(1);
  167 |   });
  168 | 
  169 |   test('5.5 action sent just before dropping (tablet): Start making was applied but the reply was lost; on reconnect the tablet shows the server state, once, with no refusal', async ({ stack, pair }) => {
  170 |     const { phone, tablet } = pair;
  171 |     const hold = await installHold(tablet);
  172 |     await openTablet(tablet, stack);
  173 |     await openPhone(phone, stack);
  174 |     const n = await placeOrder(phone, {});
  175 |     await expect(tabletCard(tablet, n)).toBeVisible();
  176 |     hold.start('order_updated', 'result');
  177 |     await tabletTap(tablet, 'Start making', n);
  178 |     await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
  179 |     await stack.dropConnections('baristas', 60_000);
  180 |     hold.discard();
  181 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
  182 |     await stack.restoreConnections();
  183 |     await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  184 |     const { p, t } = await expectAgree(phone, tablet, n);
  185 |     expect(p.status).toBe('being_made');
  186 |     expect(t.timestamps.filter((s) => s.startsWith('Started'))).toHaveLength(1);
  187 |     await expect(tablet.getByRole('alert').filter({ hasText: /changed before your tap/ })).toHaveCount(0);
  188 |   });
  189 | 
  190 |   test('Reconnect catch-up for both devices at once: both drop, the order changes, both come back and agree', async ({ stack, pair }) => {
  191 |     const { phone, tablet } = pair;
  192 |     const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  193 |     await tabletTap(tablet, 'Start making', n);
  194 |     // Both devices end up offline, so nobody can send "restore": the refusals end by themselves.
  195 |     const drop = (target: 'customers' | 'baristas') =>
  196 |       stack.dev({ type: 'drop_connections', target, refuseReconnectMs: 8_000 }, 'barista');
  197 |     await drop('customers');
  198 |     await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeVisible();
  199 |     // change on the tablet, then take the tablet away too
  200 |     await tabletOpenDetail(tablet, n);
  201 |     await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  202 |     await tabletCloseDetail(tablet);
  203 |     await drop('baristas');
  204 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
  205 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden({ timeout: 45_000 });
  206 |     await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeHidden({ timeout: 45_000 });
  207 |     const { p, t } = await expectAgree(phone, tablet, n);
  208 |     expect(p.flags).toEqual(['swap_or_refund_needed']);
  209 |     expect(t.flags).toEqual(['swap_or_refund_needed']);
  210 |     expect(p.itemStates).toEqual(['unavailable', 'normal']);
  211 |     await expectUsCopy(phone, tablet);
  212 |   });
  213 | });
  214 | 
  215 | test.describe('Server restart (app)', () => {
  216 |   test('restart: orders, items, flags, the choice window, Got it and the dev clock survive; both devices reconnect to the same state and keep syncing', async ({ stack, pair }) => {
  217 |     const { phone, tablet } = pair;
  218 |     const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  219 |     const m = await (async () => {
  220 |       await phone.goto(stack.phoneUrl);
  221 |       return placeOrder(phone, { name: 'Mia', lines: [{ item: 'Banana bread' }] });
  222 |     })();
  223 |     await phoneCancelOrder(phone, m); // a change waiting for Got it
  224 |     await expect(tabletCard(tablet, m).getByText('Check this order', { exact: true })).toBeVisible();
  225 |     await tabletTap(tablet, 'Start making', n);
  226 |     await stack.advanceClock(11_000);
  227 |     await tabletOpenDetail(tablet, n);
  228 |     await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  229 |     await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (5 min left)');
  230 |     await tabletCloseDetail(tablet);
  231 |     await stack.advanceClock(2 * 60_000); // 3 minutes of the window left
  232 |     await phone.goto(`${stack.phoneUrl}`);
  233 |     await phone.getByRole('link', { name: `View order ${n}` }).click();
  234 |     const before = await expectAgree(phone, tablet, n);
  235 |     await stack.restartServer();
  236 |     // both reconnect on their own
  237 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden({ timeout: 30_000 });
  238 |     const after = await expectAgree(phone, tablet, n);
  239 |     expect(after.p.itemStates).toEqual(before.p.itemStates);
  240 |     expect(after.p.flags).toEqual(['swap_or_refund_needed']);
  241 |     expect(after.p.timestamps).toEqual(before.p.timestamps);
  242 |     expect(after.t.timestamps).toEqual(before.t.timestamps);
  243 |     expect(after.p.slots['notices']).toContain("Choose within 3 min or we'll refund it."); // dev clock survived
  244 |     // the canceled order is still waiting for Got it, and it is order m, not a new one
  245 |     await expect(tabletCard(tablet, m).getByText('Check this order', { exact: true })).toBeVisible();
  246 |     // the window still ends on schedule after the restart
  247 |     await stack.advanceClock(3 * 60_000 + 2_000);
  248 |     await expect(phoneCard(phone, n)).toContainText('Total refunded $3.80');
  249 |     const end = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n).or(tabletCard(tablet, n)) });
  250 |     expect(end.p.itemStates).toEqual(['item_refunded', 'normal']);
  251 |     // and new work after the restart still syncs, with the next order number
  252 |     await tabletTap(tablet, 'Got it', m);
  253 |     await expect(tabletCard(tablet, m)).toHaveCount(0);
  254 |     await phone.goto(stack.phoneUrl);
  255 |     const k = await placeOrder(phone, { name: 'Kit', lines: [{ item: 'Banana bread' }] });
  256 |     expect(k).toBe(3);
  257 |     await expect(tabletCard(tablet, k)).toBeVisible();
  258 |     await expectAgree(phone, tablet, k);
  259 |   });
```