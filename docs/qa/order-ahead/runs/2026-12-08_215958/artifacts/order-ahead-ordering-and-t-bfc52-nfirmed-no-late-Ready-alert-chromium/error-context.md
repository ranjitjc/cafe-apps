# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/ordering-and-tracking.spec.ts >> Ordering and tracking (app) >> B5 (Mark picked up) inside the Mark ready undo window: Picked up on both, no ready confirmed, no late Ready alert
- Location: order-ahead/ordering-and-tracking.spec.ts:142:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 6
+ Received  + 1

- Array [
-   "Placed",
-   "Started",
-   "Ready",
-   "Picked up",
- ]
+ Array []
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e4]:
      - article [ref=e5]:
        - generic [ref=e6]:
          - heading "Order 1" [active] [level=1] [ref=e7]
          - paragraph [ref=e8]: for Sam
        - generic [ref=e9]:
          - generic [ref=e10]: Picked up
          - paragraph [ref=e16]: You've picked up this order. Enjoy!
          - paragraph [ref=e17]: ASAP
          - paragraph [ref=e18]:
            - generic [ref=e19]: Placed 10:00 AM
            - generic [ref=e20]: Ready 10:00 AM
            - generic [ref=e21]: Picked up 10:00 AM
        - list [ref=e22]:
          - listitem [ref=e23]:
            - generic [ref=e24]:
              - generic [ref=e25]:
                - generic [ref=e26]: 1 x Latte
                - generic [ref=e28]: Regular, Oat milk
              - generic [ref=e29]: $3.80
        - generic [ref=e30]:
          - paragraph [ref=e31]: Paid
          - paragraph [ref=e32]: Total $3.80
        - link "Back to menu" [ref=e34] [cursor=pointer]:
          - /url: /
      - generic [ref=e36]:
        - generic [ref=e39]: This order is saved on this phone. Open 127.0.0.1:53354 again to find it.
        - button "Close message" [ref=e41]:
          - generic [ref=e45]: Close
    - status
  - generic: Order 1, Picked up.
```

# Test source

```ts
  66  |     // B1: Being made on both; no Cancel order on the phone; Started on the tablet only; Undo offered
  67  |     await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  68  |     const { p, t } = await expectAgree(phone, tablet, n);
  69  |     expect(p.status).toBe('being_made');
  70  |     expect(p.slots['description']).toBe('Your order is being made now.');
  71  |     expect(p.text).not.toContain('Started');
  72  |     expect(t.timestamps.some((s) => STAMP('Started').test(s))).toBe(true);
  73  |     await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
  74  |     await expect(tabletCard(tablet, n).getByRole('button', { name: `Undo, Order ${n}` })).toBeVisible();
  75  |     // B2: Undo within 10 s
  76  |     await tabletTap(tablet, 'Undo', n);
  77  |     await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  78  |     const after = await expectAgree(phone, tablet, n);
  79  |     expect(after.p.status).toBe('received');
  80  |     expect(after.p.slots['description']).toBe("We've got your order. We'll start making it soon.");
  81  |     expect(after.t.text).not.toContain('Started');
  82  |     expect(after.p.slots['ready-by']).toMatch(/^Ready around /);
  83  |     await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toBeVisible();
  84  |   });
  85  | 
  86  |   test('B3, B4, S10 (Mark ready, Undo, ready confirmed): the in-page Ready alert waits for confirmation; Undo brings ready-by back', async ({ stack, pair }) => {
  87  |     const { phone, tablet } = pair;
  88  |     const n = await pairPlaceAndOpen(pair, stack);
  89  |     await tabletTap(tablet, 'Start making', n);
  90  |     const before = await expectAgree(phone, tablet, n);
  91  |     await tabletTap(tablet, 'Mark ready', n);
  92  |     // B3: Ready straight away on both, ready-by line gone on both (Phase 4 clarification), Ready timestamp on both
  93  |     await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  94  |     const ready = await expectAgree(phone, tablet, n);
  95  |     expect(ready.p.status).toBe('ready');
  96  |     expect(ready.p.slots['description']).toBe('Your order is ready. Pick it up at the counter.');
  97  |     expect(ready.p.slots['ready-by'], 'phone: no ready-by line while Ready').toBeUndefined();
  98  |     expect(ready.t.slots['ready-by'], 'tablet: no ready-by line while Ready').toBeUndefined();
  99  |     expect(ready.p.slots['pickup']).toBe('ASAP');
  100 |     expect(ready.p.timestamps.map((s) => s.split(' ')[0])).toEqual(['Placed', 'Ready']);
  101 |     // S10 not yet: the in-page Ready alert waits for ready confirmed
  102 |     await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(0);
  103 |     // B4: Undo within the window
  104 |     await tabletTap(tablet, 'Undo', n);
  105 |     await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  106 |     const undone = await expectAgree(phone, tablet, n);
  107 |     expect(undone.p.status).toBe('being_made');
  108 |     expect(undone.p.slots['ready-by'], 'ready-by comes back after Undo of Mark ready').toBe(before.p.slots['ready-by']);
  109 |     expect(undone.t.slots['ready-by']).toBe(before.p.slots['ready-by']);
  110 |     expect(undone.p.timestamps.map((s) => s.split(' ')[0])).toEqual(['Placed']);
  111 |     expect(undone.p.slots['description']).toBe('Your order is being made now.');
  112 |     await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(0);
  113 |     // Mark ready again, let the window end: S10
  114 |     await tabletTap(tablet, 'Mark ready', n);
  115 |     await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  116 |     await stack.advanceClock(11_000);
  117 |     await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(1);
  118 |     await expect(tabletCard(tablet, n).getByRole('button', { name: `Undo, Order ${n}` })).toHaveCount(0);
  119 |     await expectAgree(phone, tablet, n);
  120 |   });
  121 | 
  122 |   test('B4 + section 5.3: Undo of Mark ready for an order past its ready-by time brings Running late back on both', async ({ stack, pair }) => {
  123 |     const { phone, tablet } = pair;
  124 |     const n = await pairPlaceAndOpen(pair, stack);
  125 |     await tabletTap(tablet, 'Start making', n);
  126 |     await stack.advanceClock(11 * 60_000); // 10:11, ready-by was 10:10
  127 |     await expect(phoneCard(phone, n)).toContainText('Running late. We\'re working on it.');
  128 |     await tabletTap(tablet, 'Mark ready', n);
  129 |     const ready = await expectAgree(phone, tablet, n);
  130 |     expect(ready.p.flags, 'Running late no longer applies while Ready').toEqual([]);
  131 |     expect(ready.p.text).not.toContain('Running late');
  132 |     await tabletTap(tablet, 'Undo', n);
  133 |     await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  134 |     const back = await expectAgree(phone, tablet, n);
  135 |     expect(back.p.flags).toEqual(['running_late']);
  136 |     expect(back.p.text).toContain("Running late. We're working on it.");
  137 |     expect(back.t.text).toContain('Running late');
  138 |     expect(back.p.slots['ready-by']).toMatch(/^Ready around /);
  139 |     await expect(tabletCard(tablet, n).getByRole('button', { name: `Add 5 min, Order ${n}` })).toBeVisible();
  140 |   });
  141 | 
  142 |   test('B5 (Mark picked up) inside the Mark ready undo window: Picked up on both, no ready confirmed, no late Ready alert', async ({ stack, pair }) => {
  143 |     const { phone, tablet } = pair;
  144 |     const n = await pairPlaceAndOpen(pair, stack);
  145 |     await tabletTap(tablet, 'Start making', n);
  146 |     await tabletTap(tablet, 'Mark ready', n);
  147 |     await expect(phoneCard(phone, n).getByText('Ready', { exact: true }).first()).toBeVisible();
  148 |     await tabletTap(tablet, 'Mark picked up', n);
  149 |     // Tablet: off the active board, in Finished today. Phone: Picked up with its description.
  150 |     await expect(tabletCard(tablet, n)).toHaveCount(0);
  151 |     await expect(phoneCard(phone, n).getByText('Picked up', { exact: true }).first()).toBeVisible();
  152 |     const v = await viewOf(phoneCard(phone, n));
  153 |     expect(v.slots['description']).toBe("You've picked up this order. Enjoy!");
  154 |     expect(v.slots['ready-by']).toBeUndefined();
  155 |     expect(v.timestamps.map((s) => s.split(' ').slice(0, 2).join(' ').replace(/ \d.*/, ''))).toEqual(['Placed', 'Ready', 'Picked up']);
  156 |     expect(v.slots['pickup']).toBe('ASAP');
  157 |     await stack.advanceClock(15_000); // the old undo window ends: nothing must fire
  158 |     await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(0);
  159 |     await tablet.getByRole('link', { name: 'Finished today' }).click();
  160 |     const fin = tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true });
  161 |     await expect(fin).toBeVisible();
  162 |     const tv = await viewOf(fin);
  163 |     expect(tv.status).toBe('picked_up');
  164 |     expect(tv.slots['badge']).toBe('Picked up');
  165 |     expect(tv.slots['ready-by']).toBeUndefined();
> 166 |     expect(tv.timestamps.map((s) => s.replace(/ \d.*/, ''))).toEqual(['Placed', 'Started', 'Ready', 'Picked up']);
      |                                                              ^ Error: expect(received).toEqual(expected) // deep equality
  167 |     // the same three timestamps on the phone
  168 |     expect(tv.timestamps.filter((s) => !s.startsWith('Started'))).toEqual(v.timestamps);
  169 |   });
  170 | 
  171 |   test('C1 scheduled + S8: a scheduled order waits in Later today and moves into Received at its start-by time; the customer sees no change', async ({ stack, pair }) => {
  172 |     const { phone, tablet } = pair;
  173 |     await openTablet(tablet, stack);
  174 |     await openPhone(phone, stack);
  175 |     const n = await placeOrder(phone, { name: 'Zed', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '10:30 AM' });
  176 |     const before = await viewOf(phoneCard(phone, n));
  177 |     expect(before.slots['description']).toBe("We've got your order for 10:30 AM. We'll have it ready then.");
  178 |     expect(before.slots['pickup']).toBe('Pickup at 10:30 AM');
  179 |     expect(before.slots['ready-by'], 'scheduled orders show no separate ready-by line').toBeUndefined();
  180 |     // Tablet: Later today group with the start-by time; not in Received
  181 |     await expect(tablet.getByText('Later today (1)')).toBeVisible();
  182 |     expect(await pageText(tablet)).toContain('start by 10:20 AM');
  183 |     await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toHaveCount(0);
  184 |     // S8: the start-by time (10:20 cafe time) arrives
  185 |     await stack.advanceClock(21 * 60_000);
  186 |     await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  187 |     const { p, t } = await expectAgree(phone, tablet, n);
  188 |     expect(p.status, 'S8: status stays Received for the customer').toBe('received');
  189 |     expect(p.slots['description']).toBe(before.slots['description']);
  190 |     expect(p.slots['pickup']).toBe('Pickup at 10:30 AM');
  191 |     expect(t.text).toContain('Start by 10:20 AM');
  192 |     expect(p.text).not.toContain('Start by');
  193 |   });
  194 | 
  195 |   test('Time: both devices show the cafe clock (New York) although the browsers are on London time', async ({ stack, pair }) => {
  196 |     const { phone, tablet } = pair;
  197 |     await openTablet(tablet, stack);
  198 |     await openPhone(phone, stack);
  199 |     await stack.setCafeClock('14:05'); // 2:05 PM in New York; it is 7:05 PM in London
  200 |     const n = await placeOrder(phone, { name: 'Tia' });
  201 |     await expect(tabletCard(tablet, n)).toBeVisible();
  202 |     const { p, t } = await expectAgree(phone, tablet, n);
  203 |     expect(p.timestamps[0]).toMatch(/^Placed 2:0[5-9] PM$/);
  204 |     expect(t.timestamps[0]).toBe(p.timestamps[0]);
  205 |     expect(p.slots['ready-by']).toMatch(/^Ready around 2:\d{2} PM$/);
  206 |     // the written time uses the narrow no-break space before PM on both apps (contract section 3)
  207 |     for (const page of [phone, tablet]) {
  208 |       const raw = await page.locator('[data-part="time"]').first().textContent();
  209 |       expect(raw, `time text on ${page === phone ? 'phone' : 'tablet'}`).toMatch(/^\d{1,2}:\d{2} [AP]M$/);
  210 |     }
  211 |     // the tablet's clock follows the server too
  212 |     expect(await pageText(tablet)).toMatch(/\b2:0[5-9] PM\b/);
  213 |     await expectUsCopy(phone, tablet);
  214 |   });
  215 | 
  216 |   test('Many orders: three customers and the tablet board agree order by order, and no phone sees another customer\'s order', async ({ stack, pair, browser }) => {
  217 |     const { phone, tablet } = pair;
  218 |     await openTablet(tablet, stack);
  219 |     await openPhone(phone, stack);
  220 |     const second = await newPhone(browser);
  221 |     const third = await newPhone(browser);
  222 |     try {
  223 |       await openPhone(second.page, stack);
  224 |       await openPhone(third.page, stack);
  225 |       const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
  226 |       const b = await placeOrder(second.page, { name: 'Ben', lines: [{ item: 'Banana bread' }] });
  227 |       const c = await placeOrder(third.page, { name: 'Cy', lines: [{ item: 'Americano' }, { item: 'Almond croissant' }] });
  228 |       expect(new Set([a, b, c]).size, 'three different order numbers').toBe(3);
  229 |       expect([a, b, c].sort()).toEqual([1, 2, 3]);
  230 |       for (const [pg, n] of [[phone, a], [second.page, b], [third.page, c]] as const) {
  231 |         await expect(tabletCard(tablet, n)).toBeVisible();
  232 |         await expectAgree(pg, tablet, n);
  233 |       }
  234 |       // the barista moves them on in a different order from placing
  235 |       await tabletTap(tablet, 'Start making', c);
  236 |       await tabletTap(tablet, 'Start making', a);
  237 |       await tabletTap(tablet, 'Mark ready', c);
  238 |       await expectAgree(third.page, tablet, c);
  239 |       await expectAgree(phone, tablet, a);
  240 |       await expectAgree(second.page, tablet, b);
  241 |       expect((await viewOf(third.page.getByRole('article', { name: `Order ${c}`, exact: true }))).status).toBe('ready');
  242 |       expect((await viewOf(second.page.getByRole('article', { name: `Order ${b}`, exact: true }))).status).toBe('received');
  243 |       // privacy: a phone shows only its own order
  244 |       for (const [pg, mine, others] of [[phone, a, [b, c]], [second.page, b, [a, c]], [third.page, c, [a, b]]] as const) {
  245 |         await pg.goto(stack.phoneUrl);
  246 |         await expect(pg.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  247 |         const text = norm(await pg.locator('body').innerText());
  248 |         expect(text).toContain(`Order ${mine}`);
  249 |         for (const o of others) expect(text, `phone of order ${mine} must not show order ${o}`).not.toMatch(new RegExp(`Order ${o}\\b`));
  250 |       }
  251 |     } finally {
  252 |       await second.close();
  253 |       await third.close();
  254 |     }
  255 |   });
  256 | });
  257 | 
```