# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/unavailable.spec.ts >> Unavailable items, swap and refund (app) >> B6 under OQ 3 (menu effect): marking an option unavailable from one order also marks the same option on every other open order and on the phone menu, the same on both devices
- Location: order-ahead/unavailable.spec.ts:304:3

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e4]:
      - article [ref=e5]:
        - generic [ref=e6]:
          - heading "Order 1" [active] [level=1] [ref=e7]
          - paragraph [ref=e8]: for Ann
        - generic [ref=e9]:
          - generic [ref=e10]: Received
          - paragraph [ref=e16]: We've got your order. We'll start making it soon.
          - paragraph [ref=e17]: ASAP
          - paragraph [ref=e18]: Ready around 10:10 AM
          - generic [ref=e19]: Swap or refund needed
          - generic [ref=e29]:
            - generic [ref=e30]: Sorry, Latte is unavailable. Choose a swap or a refund for it.
            - timer [ref=e33]: Choose within 5 min or we'll refund it.
            - generic [ref=e34]:
              - link "Choose a swap for Latte" [ref=e35] [cursor=pointer]:
                - /url: /order/7e8c8244-50ba-4d97-936a-82a76d34e4a8/swap/7e8c8244-1
                - generic [ref=e36]: Choose a swap
              - button "Refund this item, Latte" [ref=e37]:
                - generic [ref=e38]: Refund this item
          - paragraph [ref=e39]:
            - generic [ref=e40]: Placed 10:00 AM
        - list [ref=e41]:
          - listitem [ref=e42]:
            - generic [ref=e43]:
              - generic [ref=e44]:
                - generic [ref=e45]:
                  - generic [ref=e46]: 1 x Latte
                  - generic [ref=e47]: Unavailable
                - generic [ref=e52]: Regular, Oat milk
              - generic [ref=e53]: $3.80
        - generic [ref=e54]:
          - paragraph [ref=e55]: Paid
          - paragraph [ref=e56]: Total $3.80
        - button "Cancel order" [ref=e58]
      - generic [ref=e60]:
        - generic [ref=e63]: This order is saved on this phone. Open 127.0.0.1:55939 again to find it.
        - button "Close message" [ref=e65]:
          - generic [ref=e69]: Close
    - status
  - generic:
    - generic [ref=e70]: Paying…
    - generic [ref=e71]: "Order 1, Received, Swap or refund needed. Unavailable: Latte."
```