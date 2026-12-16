# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/narrow-large-text.spec.ts >> KNOWN FAILING, pre-existing, follow-up branch: non-passcode tablet screens (T0-1, T1 to T6) at 390 px wide, text 200% (app) >> no sideways scroll on T0 to T6
- Location: order-ahead-tablet/narrow-large-text.spec.ts:21:5

# Error details

```
Error: T0-1 start (390 px, text 200%): page is wider than the viewport (WCAG 1.4.10): div.grid.grid-cols-layout-tablet-columns.gap-x-layout-grid-gap right=576 "OrdersTap Show orders so the t" | h1.text-heading.font-bold.text-text right=429 "Orders" | p.text-body.text-text right=429 "Tap Show orders so the tablet " | p.mt-4.w-full right=429 "Show orders" | button.inline-flex.items-center.justify-center right=429 "Show orders" | span.inline-flex.min-w-0.max-w-full right=397 "Show orders"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    186
```

```
Error: T1 orders (390 px, text 200%): page is wider than the viewport (WCAG 1.4.10): section.min-w-layout-order-card-min-width.flex-1 right=624 "ReceivedOrder 1SamReceivedASAP" | h2#group-received.mb-3.flex.items-center right=624 "Received" | ul.flex.flex-col.gap-layout-grid-gap right=624 "Order 1SamReceivedASAPReady ar" | li right=624 "Order 1SamReceivedASAPReady ar" | article.flex.flex-col.gap-4 right=624 "Order 1SamReceivedASAPReady ar" | header.flex.flex-wrap.items-center right=576 "Order 1Sam"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    234
```

```
Error: T2 detail (390 px, text 200%): page is wider than the viewport (WCAG 1.4.10): div.ms-auto.flex.flex-none right=450 "Mark unavailable" | button.inline-flex.items-center.justify-center right=450 "Mark unavailable" | span.inline-flex.min-w-0.max-w-full right=418 "Mark unavailable" | span.button-label right=418 "Mark unavailable"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    60
```

```
Error: T3 dialog (390 px, text 200%): page is wider than the viewport (WCAG 1.4.10): 

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    60
```

```
Error: T5 menu (390 px, text 200%): page is wider than the viewport (WCAG 1.4.10): span.ms-auto.flex.flex-none right=455 "Mark unavailable" | button.inline-flex.items-center.justify-center right=455 "Mark unavailable" | span.inline-flex.min-w-0.max-w-full right=421 "Mark unavailable" | span.button-label right=421 "Mark unavailable" | span.ms-auto.flex.flex-none right=503 "Mark unavailable" | button.inline-flex.items-center.justify-center right=503 "Mark unavailable"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    284
```

```
Test timeout of 240000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - status [ref=e6]:
        - generic [ref=e13]:
          - text: You're offline. Last updated
          - generic [ref=e14]: 10:03 AM
          - text: .
      - main [ref=e15]:
        - article [ref=e16]:
          - generic [ref=e17]:
            - heading "Order 1" [active] [level=1] [ref=e18]
            - paragraph [ref=e19]: for Sam
          - generic [ref=e20]:
            - generic [ref=e21]: Received
            - paragraph [ref=e27]: We've got your order. We'll start making it soon.
            - paragraph [ref=e28]: ASAP
            - paragraph [ref=e29]: Ready around 10:10 AM
            - paragraph [ref=e30]:
              - generic [ref=e31]: Placed 10:00 AM
          - list [ref=e32]:
            - listitem [ref=e33]:
              - generic [ref=e34]:
                - generic [ref=e35]:
                  - generic [ref=e36]: 1 x Latte
                  - generic [ref=e38]: Regular, Oat milk
                - generic [ref=e39]: $3.80
          - generic [ref=e40]:
            - paragraph [ref=e41]: Paid
            - paragraph [ref=e42]: Total $3.80
          - generic [ref=e43]:
            - button "Cancel order" [disabled] [ref=e44]
            - paragraph [ref=e47]: You can cancel once you're back online.
        - generic [ref=e48]:
          - generic [ref=e49]: This order is saved on this phone. Open 127.0.0.1:22811 again to find it.
          - button "Close message" [ref=e54]:
            - generic [ref=e55]: Close
    - status
  - generic: Paying…
```