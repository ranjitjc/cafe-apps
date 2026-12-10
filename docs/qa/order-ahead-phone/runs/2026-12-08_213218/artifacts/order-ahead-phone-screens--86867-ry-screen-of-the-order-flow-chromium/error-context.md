# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/screens.spec.ts >> Phone screens (app), 390x844 with text at 200% >> title, language, axe, targets, focus and reflow on every screen of the order flow
- Location: order-ahead-phone/screens.spec.ts:38:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/\$\d+\.\d{2}/).first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/\$\d+\.\d{2}/).first() with timeout 10000ms
  - waiting for getByText(/\$\d+\.\d{2}/).first()

```

```yaml
- main:
  - heading "Menu" [level=1]
  - status:
    - text: We can't take orders right now. Please try again in a few minutes.
    - button "Try again"
- link "Cart":
  - /url: /basket
- status
```

# Test source

```ts
  1   | import { test, expect } from '../lib/stack';
  2   | import {
  3   |   trackExternalRequests,
  4   |   expectNoAxeViolations,
  5   |   expectNoHorizontalScroll,
  6   |   expectTargetSizes,
  7   |   expectVisibleFocus,
  8   | } from '../lib/checks';
  9   | import {
  10  |   expectEnUsLang,
  11  |   expectFocusNotObscured,
  12  |   expectUsConventions,
  13  |   phoneTitle,
  14  |   zoomText200,
  15  |   placeLatteOrder,
  16  |   addLatte,
  17  | } from './helpers';
  18  | 
  19  | // Running phone app, main flow screens P1 menu, P2 item, P3 cart, P4 pickup, P5 pay, P6 order.
  20  | // Sources:
  21  | //  - docs/ux/order-ahead-phone/flow.md section 5.5 (page titles "{screen title} · Kirk's Cafe"),
  22  | //    section 6 item 6 (focus), section 5.2 (copy: "cart", dollars)
  23  | //  - docs/ux/order-ahead/order-contract.md rev 5 changelog (US English, 12-hour times, "Canceled")
  24  | //  - docs/design-system/README.md (targets 44 px, rule on text size), components.md section 1
  25  | //  - WCAG 2.2 AA: 1.4.3, 1.4.4, 1.4.10, 2.4.2, 2.4.7, 2.4.11, 2.5.8, 3.1.1, 4.1.2
  26  | // The viewports come from the phone flow: 390x844 (the design size) and 320 wide (reflow), plus
  27  | // text at 200% (1.4.4). Each screen gets the same set of checks.
  28  | 
  29  | const CONFIGS = [
  30  |   { name: '390x844', width: 390, height: 844, zoom: false },
  31  |   { name: '320 wide', width: 320, height: 640, zoom: false },
  32  |   { name: '390x844 with text at 200%', width: 390, height: 844, zoom: true },
  33  |   { name: '320 wide with text at 200%', width: 320, height: 640, zoom: true },
  34  | ] as const;
  35  | 
  36  | for (const cfg of CONFIGS) {
  37  |   test.describe(`Phone screens (app), ${cfg.name}`, () => {
  38  |     test('title, language, axe, targets, focus and reflow on every screen of the order flow', async ({ stack, browser }, testInfo) => {
  39  |       const context = await browser.newContext({
  40  |         viewport: { width: cfg.width, height: cfg.height },
  41  |         hasTouch: true,
  42  |         timezoneId: 'Europe/London',
  43  |         locale: 'en-US',
  44  |       });
  45  |       const page = await context.newPage();
  46  |       const errors: string[] = [];
  47  |       page.on('pageerror', (e) => errors.push(e.message));
  48  |       const external = await trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl]);
  49  | 
  50  |       const checkScreen = async (title: string, label: string) => {
  51  |         if (cfg.zoom) await zoomText200(page);
  52  |         await expect.soft(page, `${label}: page title`).toHaveTitle(phoneTitle(title));
  53  |         await expectEnUsLang(page);
  54  |         await expectUsConventions(page, label);
  55  |         await expectNoHorizontalScroll(page);
  56  |         await expectNoAxeViolations(page, testInfo);
  57  |         await expectTargetSizes(page);
  58  |         await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  59  |         await expectVisibleFocus(page);
  60  |         await expectFocusNotObscured(page);
  61  |         await page.evaluate(() => window.scrollTo(0, 0));
  62  |       };
  63  | 
  64  |       // P1 menu (no ?dev: the developer panel is not part of the product)
  65  |       await page.goto(stack.phoneUrl);
  66  |       await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
> 67  |       await expect(page.getByText(/\$\d+\.\d{2}/).first()).toBeVisible();
      |                                                            ^ Error: expect(locator).toBeVisible() failed
  68  |       await expect(page.getByRole('complementary', { name: 'Developer tools' })).toHaveCount(0);
  69  |       await checkScreen('Menu', 'P1 menu');
  70  | 
  71  |       // P2 item
  72  |       await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  73  |       await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
  74  |       await checkScreen('Latte', 'P2 item');
  75  |       await page.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
  76  |       await page.getByRole('button', { name: 'Add to cart' }).click();
  77  |       await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  78  | 
  79  |       // P3 cart
  80  |       await page.getByRole('link', { name: 'Cart' }).click();
  81  |       await expect(page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
  82  |       await checkScreen('Your cart', 'P3 cart');
  83  | 
  84  |       // P4 pickup
  85  |       await page.getByRole('button', { name: 'Choose pickup time' }).click();
  86  |       await expect(page.getByRole('heading', { name: 'When will you pick up?', level: 1 })).toBeVisible();
  87  |       await checkScreen('Pickup time', 'P4 pickup');
  88  |       await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  89  |       await page.getByRole('button', { name: 'Continue' }).click();
  90  | 
  91  |       // P5 pay
  92  |       await expect(page.getByRole('heading', { name: 'Check and pay', level: 1 })).toBeVisible();
  93  |       await checkScreen('Check and pay', 'P5 pay');
  94  |       await page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
  95  |       await expect(page.getByRole('textbox', { name: 'Your first name' })).toHaveAttribute('autocomplete', 'given-name');
  96  |       await page.getByRole('button', { name: 'Pay and place order' }).click();
  97  | 
  98  |       // P6 order
  99  |       const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  100 |       await expect(heading).toBeVisible();
  101 |       const n = Number((await heading.innerText()).replace('Order ', ''));
  102 |       await expect(heading, 'focus moves to the order heading on arrival (flow section 6)').toBeFocused();
  103 |       await checkScreen(`Order ${n}`, 'P6 order');
  104 | 
  105 |       expect(errors, 'uncaught page errors').toEqual([]);
  106 |       expect(external, 'requests that left the machine').toEqual([]);
  107 |       await context.close();
  108 |     });
  109 |   });
  110 | }
  111 | 
  112 | test.describe('Phone app (app), page basics', () => {
  113 |   test('the dev panel is only there with ?dev, and money, times and wording follow the US rules', async ({ stack, browser }) => {
  114 |     const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  115 |     const page = await context.newPage();
  116 |     await page.goto(stack.phoneUrl);
  117 |     await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  118 |     await expect(page.getByRole('complementary', { name: 'Developer tools' })).toHaveCount(0);
  119 |     await expect(page.getByText('Cart', { exact: true }).first()).toBeVisible();
  120 |     await page.goto(`${stack.phoneUrl}/?dev`);
  121 |     await expect(page.getByRole('complementary', { name: 'Developer tools' })).toBeVisible();
  122 |     await context.close();
  123 |   });
  124 | 
  125 |   test('a placed order shows dollars, the 12-hour cafe-zone time and the order-number heading', async ({ stack, browser }) => {
  126 |     const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  127 |     const page = await context.newPage();
  128 |     await page.goto(stack.phoneUrl);
  129 |     const n = await placeLatteOrder(page);
  130 |     const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
  131 |     await expect(card).toContainText('$3.80');
  132 |     await expect(card).toContainText(/Placed 10:00\sAM/);
  133 |     await expectUsConventions(page, 'P6 order');
  134 |     await context.close();
  135 |   });
  136 | 
  137 |   test('the cart link name carries the count ("Cart, 1 item") and the menu announces the add', async ({ stack, browser }) => {
  138 |     const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  139 |     const page = await context.newPage();
  140 |     await page.goto(stack.phoneUrl);
  141 |     await addLatte(page);
  142 |     await expect(page.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible();
  143 |     await context.close();
  144 |   });
  145 | });
  146 | 
```