# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/cart-loading-design.spec.ts >> Cart P3-12 frames (design) >> each frame exists, carries the copy deck text word for word, shows no list, price, total or "empty", and loads nothing from the network
- Location: order-ahead-phone/cart-loading-design.spec.ts:17:3

# Error details

```
Error: f-p3-12 says "Loading your cart…"

expect(received).toContain(expected) // indexOf

Expected substring: "Loading your cart…"
Received string:    "P3-12 Waiting for the menu (2026-12-09a)"
```

```
Error: f-p3-12 says "You can choose a pickup time once your cart has loaded."

expect(received).toContain(expected) // indexOf

Expected substring: "You can choose a pickup time once your cart has loaded."
Received string:    "P3-12 Waiting for the menu (2026-12-09a)"
```

```
Error: f-p3-12 says "Choose pickup time"

expect(received).toContain(expected) // indexOf

Expected substring: "Choose pickup time"
Received string:    "P3-12 Waiting for the menu (2026-12-09a)"
```

```
Error: f-p3-12a says "Can't load your cart. You're offline."

expect(received).toContain(expected) // indexOf

Expected substring: "Can't load your cart. You're offline."
Received string:    "P3-12a Waiting for the menu, offline (2026-12-09a)"
```

```
Error: f-p3-12a says "Try again"

expect(received).toContain(expected) // indexOf

Expected substring: "Try again"
Received string:    "P3-12a Waiting for the menu, offline (2026-12-09a)"
```

```
Error: f-p3-12a says "You can choose a pickup time once your cart has loaded."

expect(received).toContain(expected) // indexOf

Expected substring: "You can choose a pickup time once your cart has loaded."
Received string:    "P3-12a Waiting for the menu, offline (2026-12-09a)"
```

```
Error: f-p3-12a says "Choose pickup time"

expect(received).toContain(expected) // indexOf

Expected substring: "Choose pickup time"
Received string:    "P3-12a Waiting for the menu, offline (2026-12-09a)"
```

```
Error: f-p3-12b says "Can't load your cart right now. We'll keep trying."

expect(received).toContain(expected) // indexOf

Expected substring: "Can't load your cart right now. We'll keep trying."
Received string:    "P3-12b Waiting for the menu, server not answering (2026-12-09a)"
```

```
Error: f-p3-12b says "Try again"

expect(received).toContain(expected) // indexOf

Expected substring: "Try again"
Received string:    "P3-12b Waiting for the menu, server not answering (2026-12-09a)"
```

```
Error: f-p3-12b says "You can choose a pickup time once your cart has loaded."

expect(received).toContain(expected) // indexOf

Expected substring: "You can choose a pickup time once your cart has loaded."
Received string:    "P3-12b Waiting for the menu, server not answering (2026-12-09a)"
```

```
Error: f-p3-12b says "Choose pickup time"

expect(received).toContain(expected) // indexOf

Expected substring: "Choose pickup time"
Received string:    "P3-12b Waiting for the menu, server not answering (2026-12-09a)"
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - paragraph [ref=e3]:
      - link "All order-ahead phone screens" [ref=e4] [cursor=pointer]:
        - /url: index.html
    - heading "P3 Your cart" [level=1] [ref=e5]
    - generic [ref=e6]:
      - term [ref=e7]: Feature
      - definition [ref=e8]: order-ahead-phone
      - term [ref=e9]: Screen
      - definition [ref=e10]:
        - text: P3 Your cart (the checkout state before paying), including the landing states after a refusal before payment (R1 to R3, and
        - code [ref=e11]: invalid
        - text: ": P3-11, P3-11a) and a dropped connection. Browser page title in every state, including empty: \"Your cart · Kirk's Cafe\" (flow §5.5)."
      - term [ref=e12]: Built from
      - definition [ref=e13]:
        - code [ref=e14]: docs/ux/order-ahead-phone/flow.md
        - text: (revision 2026-12-09a; P3-11 and P3-11a are the 07c additions; P3-12, P3-12a and P3-12b are the 09a additions) §4.4, F1, copy deck §5.1 and §5.2, §5.4.2, §6 item 6; contract rev 5; spec
        - code [ref=e15]: features/order-ahead-phone.md
        - text: "\"P3\"; patterns.md §10"
      - term [ref=e16]: Design system
      - definition [ref=e17]:
        - text: 0.3.1 (2026-12-04); the 2026-12-07c frames were checked against 0.6.0 (2026-12-07) and use only existing parts (Warning banner, item-row
        - code [ref=e18]: unavailable
        - text: tag, blocked primary). The 2026-12-09a frames (P3-12, P3-12a, P3-12b) were checked against 0.6.9 and reuse the loading block, the Offline banner with "Try again" and the blocked primary with its reason; no new style.
      - term [ref=e19]: Banner announcements
      - definition [ref=e20]: Banner announcements follow design system 0.6.2 (components.md §9)
      - term [ref=e21]: Frames
      - definition [ref=e22]: 390 × 844 px phone.
      - term [ref=e23]: Assumptions
      - definition [ref=e24]:
        - text: "Sample cart: 2 x Latte (Regular, Oat milk) $7.60 and 1 x Almond croissant $3.20, total $10.80. Options are listed under the item in caption size. \"Change\" only navigates (to P2 edit, every one with a real"
        - code [ref=e25]: href
        - text: ), so it uses the quiet button "as link"; "Remove" changes the cart, so it is a
        - code [ref=e26]: <button>
        - text: ". Back action: \"Back\" ("
        - code [ref=e27]: common.back
        - text: ), accessible name "Back to menu". Times are 12-hour
        - code [ref=e28]: en-US
        - text: with a narrow no-break space (U+202F) before AM/PM so it never wraps alone.
      - term [ref=e29]: Proposed additions
      - definition [ref=e30]: None.
  - main [ref=e31]:
    - region "States" [ref=e32]:
      - heading "States" [level=2] [ref=e33]
      - generic [ref=e34]:
        - article [ref=e35]:
          - heading "P3-1 P3-6 Has items · Back after payment failed" [level=3] [ref=e36]:
            - generic [ref=e37]: P3-1
            - generic [ref=e38]: P3-6
            - text: Has items · Back after payment failed
          - generic [ref=e39]:
            - link "Back to menu" [ref=e41] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e42]:
              - heading "Your cart" [level=1] [ref=e43]
              - list [ref=e44]:
                - listitem [ref=e45]:
                  - generic [ref=e46]:
                    - generic [ref=e47]:
                      - generic [ref=e48]: 2 x Latte
                      - generic [ref=e50]: Regular, Oat milk
                    - generic [ref=e51]: $7.60
                    - generic [ref=e52]:
                      - link "Change Latte" [ref=e53] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e54] [cursor=pointer]: Remove
                - listitem [ref=e55]:
                  - generic [ref=e56]:
                    - generic [ref=e57]: 1 x Almond croissant
                    - generic [ref=e60]: $3.20
                    - generic [ref=e61]:
                      - link "Change Almond croissant" [ref=e62] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Almond croissant" [ref=e63] [cursor=pointer]: Remove
              - paragraph [ref=e64]: Total $10.80
            - button "Choose pickup time" [ref=e66] [cursor=pointer]
          - list [ref=e67]:
            - listitem [ref=e68]:
              - text: "Components: item rows with actions area (quiet \"Change\", \"Remove\","
              - code [ref=e69]: "--space-target-gap"
              - text: apart); total; primary "Choose pickup time" in the sticky bar. No stepper in the cart.
            - listitem [ref=e70]:
              - text: "\"Choose pickup time\" is a primary"
              - code [ref=e71]: <button>
              - text: that moves to P4 (step-forward primaries stay buttons, Design Systems decision 2, 0.3.0).
            - listitem [ref=e72]: "P3-6: after \"Back to cart\" on P5-12 the cart looks exactly like this, and the chosen pickup time is kept for P4."
        - article [ref=e73]:
          - heading "P3-2 Item removed" [level=3] [ref=e74]:
            - generic [ref=e75]: P3-2
            - text: Item removed
          - generic [ref=e76]:
            - link "Back to menu" [ref=e78] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e79]:
              - heading "Your cart" [level=1] [ref=e80]
              - list [ref=e81]:
                - listitem [ref=e82]:
                  - generic [ref=e83]:
                    - generic [ref=e84]:
                      - generic [ref=e85]: 2 x Latte
                      - generic [ref=e87]: Regular, Oat milk
                    - generic [ref=e88]: $7.60
                    - generic [ref=e89]:
                      - link "Change Latte" [ref=e90] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e91] [cursor=pointer]: Remove
              - paragraph [ref=e92]: Total $7.60
              - paragraph [ref=e93]: Almond croissant removed from your cart.
            - button "Choose pickup time" [ref=e95] [cursor=pointer]
          - list [ref=e96]:
            - listitem [ref=e97]: The row goes and the total updates. No banner.
            - listitem [ref=e98]: "Announce (polite): \"Almond croissant removed from your cart.\""
            - listitem [ref=e99]: "Focus: the next row's \"Change\", or the heading when it was the last row in the list."
        - article [ref=e100]:
          - heading "P3-3 Empty (first use or cleared)" [level=3] [ref=e101]:
            - generic [ref=e102]: P3-3
            - text: Empty (first use or cleared)
          - generic [ref=e103]:
            - link "Back to menu" [ref=e105] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e106]:
              - heading "Your cart" [level=1] [ref=e107]
              - generic [ref=e108]:
                - paragraph [ref=e109]: Your cart is empty.
                - paragraph [ref=e110]: Add something from the menu to get started.
                - link "Back to menu" [ref=e111] [cursor=pointer]:
                  - /url: p1-menu.html#f-p1-2
          - list [ref=e112]:
            - listitem [ref=e113]:
              - text: "Pattern: empty state,"
              - code [ref=e114]: "--space-7"
              - text: from the top; secondary as link "Back to menu". No "Choose pickup time" and no sticky bar.
        - article [ref=e115]:
          - heading "P3-4 Item unavailable" [level=3] [ref=e116]:
            - generic [ref=e117]: P3-4
            - text: Item unavailable
          - generic [ref=e118]:
            - link "Back to menu" [ref=e120] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e121]:
              - heading "Your cart" [level=1] [ref=e122]
              - list [ref=e123]:
                - listitem [ref=e124]:
                  - generic [ref=e125]:
                    - generic [ref=e126]:
                      - generic [ref=e127]:
                        - generic [ref=e128]: 2 x Latte
                        - generic [ref=e129]: Unavailable
                      - generic [ref=e132]: Regular, Oat milk
                      - generic [ref=e133]: Oat milk isn't available right now.
                    - generic [ref=e134]: $7.60
                    - generic [ref=e135]:
                      - link "Change Latte" [ref=e136] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e137] [cursor=pointer]: Remove
                - listitem [ref=e138]:
                  - generic [ref=e139]:
                    - generic [ref=e140]: 1 x Almond croissant
                    - generic [ref=e143]: $3.20
                    - generic [ref=e144]:
                      - link "Change Almond croissant" [ref=e145] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Almond croissant" [ref=e146] [cursor=pointer]: Remove
              - paragraph [ref=e147]: Total $10.80
            - generic [ref=e148]:
              - button "Choose pickup time" [disabled] [ref=e149]
              - paragraph [ref=e150]: Remove or change the items marked Unavailable to continue.
          - list [ref=e151]:
            - listitem [ref=e152]:
              - text: Item row
              - code [ref=e153]: unavailable
              - text: ": tag after the name; the option at fault named on its own line ("
              - code [ref=e154]: "--type-body-size"
              - text: ","
              - code [ref=e155]: "--color-text"
              - text: ).
            - listitem [ref=e156]: "\"Change\" opens P2 with the unavailable option cleared. Primary blocked with its reason until every affected item is removed or changed."
            - listitem [ref=e157]: "Announce (polite): \"Latte in your cart is unavailable.\" Updates live."
        - article [ref=e158]:
          - heading "P3-5 Item available again" [level=3] [ref=e159]:
            - generic [ref=e160]: P3-5
            - text: Item available again
          - generic [ref=e161]:
            - paragraph [ref=e162]:
              - generic [ref=e163]:
                - text: Looks exactly like
                - link "P3-1" [ref=e164] [cursor=pointer]:
                  - /url: "#f-p3-1"
                - text: .
              - text: When Oat milk is made available again (B9), the "Unavailable" tag, the option line and the blocked reason go, and "Choose pickup time" becomes usable in place.
            - paragraph [ref=e165]: No announcement (patterns.md §15).
        - article [ref=e166]:
          - heading "P3-7 Back, connection dropped, not charged" [level=3] [ref=e167]:
            - generic [ref=e168]: P3-7
            - text: Back, connection dropped, not charged
          - generic [ref=e169]:
            - link "Back to menu" [ref=e171] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - paragraph [ref=e177]: We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again.
            - generic [ref=e178]:
              - heading "Your cart" [level=1] [ref=e179]
              - list [ref=e180]:
                - listitem [ref=e181]:
                  - generic [ref=e182]:
                    - generic [ref=e183]:
                      - generic [ref=e184]: 2 x Latte
                      - generic [ref=e186]: Regular, Oat milk
                    - generic [ref=e187]: $7.60
                    - generic [ref=e188]:
                      - link "Change Latte" [ref=e189] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e190] [cursor=pointer]: Remove
                - listitem [ref=e191]:
                  - generic [ref=e192]:
                    - generic [ref=e193]: 1 x Almond croissant
                    - generic [ref=e196]: $3.20
                    - generic [ref=e197]:
                      - link "Change Almond croissant" [ref=e198] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Almond croissant" [ref=e199] [cursor=pointer]: Remove
              - paragraph [ref=e200]: Total $10.80
            - button "Choose pickup time" [ref=e202] [cursor=pointer]
          - list [ref=e203]:
            - listitem [ref=e204]:
              - text: "Component: Warning banner at the top (not error: nothing was charged). Focus moves to it ("
              - code [ref=e205]: tabindex="-1"
              - text: ", focus ring, no"
              - code [ref=e206]: role
              - text: ); focus reads it; not sent to a live region (components.md §9, focused, 0.6.2).
            - listitem [ref=e207]: "\"Choose pickup time\" keeps their time; P5 then pays with a new key."
        - article [ref=e208]:
          - heading "P3-8 Back, R1 closed" [level=3] [ref=e209]:
            - generic [ref=e210]: P3-8
            - text: Back, R1 closed
          - generic [ref=e211]:
            - link "Back to menu" [ref=e213] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - status [ref=e215]:
              - paragraph [ref=e219]: We're closed. Ordering ahead opens at 7:30 AM.
            - generic [ref=e220]:
              - paragraph [ref=e225]: We're closed. Ordering ahead opens at 7:30 AM. You haven't been charged. Your cart is saved.
              - heading "Your cart" [level=1] [ref=e226]
              - list [ref=e227]:
                - listitem [ref=e228]:
                  - generic [ref=e229]:
                    - generic [ref=e230]:
                      - generic [ref=e231]: 2 x Latte
                      - generic [ref=e233]: Regular, Oat milk
                    - generic [ref=e234]: $7.60
                    - generic [ref=e235]:
                      - link "Change Latte" [ref=e236] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e237] [cursor=pointer]: Remove
              - paragraph [ref=e238]: Total $7.60
            - button "Choose pickup time" [ref=e240] [cursor=pointer]
          - list [ref=e241]:
            - listitem [ref=e242]:
              - text: Page-level Closed banner (P0-1) plus the R1 Warning banner at the top of the content. Focus to the warning banner (
              - code [ref=e243]: tabindex="-1"
              - text: ", no"
              - code [ref=e244]: role
              - text: "): refused before payment; focus reads it; not sent to a live region."
            - listitem [ref=e245]: The cart stays usable; paying stays blocked on P5 (P5-8) until opening.
        - article [ref=e246]:
          - heading "P3-9 Back, R2 paused" [level=3] [ref=e247]:
            - generic [ref=e248]: P3-9
            - text: Back, R2 paused
          - generic [ref=e249]:
            - link "Back to menu" [ref=e251] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - status [ref=e253]:
              - paragraph [ref=e257]: Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes.
            - generic [ref=e258]:
              - paragraph [ref=e263]: Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes.
              - heading "Your cart" [level=1] [ref=e264]
              - list [ref=e265]:
                - listitem [ref=e266]:
                  - generic [ref=e267]:
                    - generic [ref=e268]:
                      - generic [ref=e269]: 2 x Latte
                      - generic [ref=e271]: Regular, Oat milk
                    - generic [ref=e272]: $7.60
                    - generic [ref=e273]:
                      - link "Change Latte" [ref=e274] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e275] [cursor=pointer]: Remove
              - paragraph [ref=e276]: Total $7.60
            - button "Choose pickup time" [ref=e278] [cursor=pointer]
          - list [ref=e279]:
            - listitem [ref=e280]:
              - text: Paused banner (P0-2) plus the R2 Warning banner. Focus to the warning banner (
              - code [ref=e281]: tabindex="-1"
              - text: ", no"
              - code [ref=e282]: role
              - text: ); focus reads it; not sent to a live region.
            - listitem [ref=e283]: "\"Choose pickup time\" still works here; paying stays blocked on P5 (P5-9) until P0-3."
            - listitem [ref=e284]: The two messages repeat some words; both are locked copy (contract R2 and S5) and the flow asks for both, so both show.
        - article [ref=e285]:
          - heading "P3-10 Back, R3 unavailable (two affected items)" [level=3] [ref=e286]:
            - generic [ref=e287]: P3-10
            - text: Back, R3 unavailable (two affected items)
          - generic [ref=e288]:
            - link "Back to menu" [ref=e290] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - paragraph [ref=e296]: Sorry, Oat milk isn't available anymore. You haven't been charged. Remove it or change it, then try again.
            - generic [ref=e297]:
              - heading "Your cart" [level=1] [ref=e298]
              - list [ref=e299]:
                - listitem [ref=e300]:
                  - generic [ref=e301]:
                    - generic [ref=e302]:
                      - generic [ref=e303]:
                        - generic [ref=e304]: 2 x Latte
                        - generic [ref=e305]: Unavailable
                      - generic [ref=e308]: Regular, Oat milk
                      - generic [ref=e309]: Oat milk isn't available right now.
                    - generic [ref=e310]: $7.60
                    - generic [ref=e311]:
                      - link "Change Latte" [ref=e312] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e313] [cursor=pointer]: Remove
                - listitem [ref=e314]:
                  - generic [ref=e315]:
                    - generic [ref=e317]:
                      - generic [ref=e318]: 1 x Almond croissant
                      - generic [ref=e319]: Unavailable
                    - generic [ref=e322]: $3.20
                    - generic [ref=e323]:
                      - link "Change Almond croissant" [ref=e324] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Almond croissant" [ref=e325] [cursor=pointer]: Remove
              - paragraph [ref=e326]: Total $10.80
            - generic [ref=e327]:
              - button "Choose pickup time" [disabled] [ref=e328]
              - paragraph [ref=e329]: Remove or change the items marked Unavailable to continue.
          - list [ref=e330]:
            - listitem [ref=e331]: The banner names the first affected item (here an option, so the option wording); every affected item is tagged (CI-16).
            - listitem [ref=e332]: "For a whole menu item the banner reads \"Sorry, {menu item} isn't available anymore. You haven't been charged. Remove it or change it, then try again.\""
            - listitem [ref=e333]:
              - text: Focus to the banner (
              - code [ref=e334]: tabindex="-1"
              - text: ", no"
              - code [ref=e335]: role
              - text: ); focus reads it; not sent to a live region. Primary blocked with its reason.
        - article [ref=e336]:
          - heading "P3-11 Back, cart doesn't match the menu (2026-12-07c)" [level=3] [ref=e337]:
            - generic [ref=e338]: P3-11
            - text: Back, cart doesn't match the menu (2026-12-07c)
          - generic [ref=e339]:
            - link "Back to menu" [ref=e341] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - paragraph [ref=e347]: Sorry, something in your cart doesn't match our menu anymore. You haven't been charged. Remove it or change it, then try again.
            - generic [ref=e348]:
              - heading "Your cart" [level=1] [ref=e349]
              - list [ref=e350]:
                - listitem [ref=e351]:
                  - generic [ref=e352]:
                    - generic [ref=e353]:
                      - generic [ref=e354]:
                        - generic [ref=e355]: 1 x Latte
                        - generic [ref=e356]: Unavailable
                      - generic [ref=e359]: Large, Oat milk, Vanilla syrup
                    - generic [ref=e360]: $4.80
                    - generic [ref=e361]:
                      - link "Change Latte" [ref=e362] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e363] [cursor=pointer]: Remove
                - listitem [ref=e364]:
                  - generic [ref=e365]:
                    - generic [ref=e367]:
                      - generic [ref=e368]: 1 x Banana bread
                      - generic [ref=e369]: Unavailable
                    - generic [ref=e372]: $3.00
                    - button "Remove Banana bread" [ref=e374] [cursor=pointer]: Remove
                - listitem [ref=e375]:
                  - generic [ref=e376]:
                    - generic [ref=e377]: 1 x Almond croissant
                    - generic [ref=e380]: $3.20
                    - generic [ref=e381]:
                      - link "Change Almond croissant" [ref=e382] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Almond croissant" [ref=e383] [cursor=pointer]: Remove
              - paragraph [ref=e384]: Total $11.00
            - generic [ref=e385]:
              - button "Choose pickup time" [disabled] [ref=e386]
              - paragraph [ref=e387]: Remove or change the items marked Unavailable to continue.
          - list [ref=e388]:
            - listitem [ref=e389]:
              - text: "When: the server refused the checkout as"
              - code [ref=e390]: invalid
              - text: (from Paying or Checking payment) and the phone's menu check (the same check as P3-4) marks at least one cart item. Same parts as
              - link "P3-10" [ref=e391] [cursor=pointer]:
                - /url: "#f-p3-10"
              - text: ": Warning banner at the top ("
              - code [ref=e392]: refusal.invalid
              - text: ), affected rows tagged "Unavailable", primary blocked with
              - code [ref=e393]: blocked.basket_unavailable
              - text: . No new component.
            - listitem [ref=e394]: "Sample, two kinds of mismatch: \"Vanilla syrup\" is no longer on the menu, so the Latte row gets the tag only (no \"{option} isn't available right now.\" line: that line is only for an option still on the menu and marked unavailable, P3-4). Banana bread is no longer on the menu at all, so its row offers only \"Remove\". The croissant matches and is unmarked."
            - listitem [ref=e395]: "\"Change\" opens P2 edit mode with the item's choices where they still exist and defaults elsewhere."
            - listitem [ref=e396]: The banner never names an item (the copy deck says a gone item may have no name the phone can trust); the tags show which items.
            - listitem [ref=e397]:
              - text: Focus to the banner (
              - code [ref=e398]: tabindex="-1"
              - text: ", focus ring, no"
              - code [ref=e399]: role
              - text: ); the focus reads it (urgent, flow §5.4.2); not sent to a live region. The next "Pay and place order" uses a new key.
        - article [ref=e400]:
          - heading "P3-11a Back, refused as not valid, cause not found (2026-12-07c)" [level=3] [ref=e401]:
            - generic [ref=e402]: P3-11a
            - text: Back, refused as not valid, cause not found (2026-12-07c)
          - generic [ref=e403]:
            - link "Back to menu" [ref=e405] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - paragraph [ref=e411]: Sorry, we couldn't place your order. You haven't been charged. Your cart is saved. Please try again. If it happens again, talk to us at the counter.
            - generic [ref=e412]:
              - heading "Your cart" [level=1] [ref=e413]
              - list [ref=e414]:
                - listitem [ref=e415]:
                  - generic [ref=e416]:
                    - generic [ref=e417]:
                      - generic [ref=e418]: 2 x Latte
                      - generic [ref=e420]: Regular, Oat milk
                    - generic [ref=e421]: $7.60
                    - generic [ref=e422]:
                      - link "Change Latte" [ref=e423] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Latte" [ref=e424] [cursor=pointer]: Remove
                - listitem [ref=e425]:
                  - generic [ref=e426]:
                    - generic [ref=e427]: 1 x Almond croissant
                    - generic [ref=e430]: $3.20
                    - generic [ref=e431]:
                      - link "Change Almond croissant" [ref=e432] [cursor=pointer]:
                        - /url: p2-item-options.html#f-p2-6
                        - text: Change
                      - button "Remove Almond croissant" [ref=e433] [cursor=pointer]: Remove
              - paragraph [ref=e434]: Total $10.80
            - button "Choose pickup time" [ref=e436] [cursor=pointer]
          - list [ref=e437]:
            - listitem [ref=e438]:
              - text: "When: the server refused the checkout as"
              - code [ref=e439]: invalid
              - text: ", but the phone's menu check finds nothing to mark (for example the phone's menu is out of date). Warning banner at the top ("
              - code [ref=e440]: refusal.invalid_unknown
              - text: ); the cart as it was; nothing is marked and "Choose pickup time" works as usual, so the customer can try again.
            - listitem [ref=e441]:
              - text: "Empty cart variant: if the cart is empty, the same banner sits above the"
              - link "P3-3" [ref=e442] [cursor=pointer]:
                - /url: "#f-p3-3"
              - text: empty state ("Your cart is empty." and "Back to menu"), with no sticky bar.
            - listitem [ref=e443]:
              - text: Focus to the banner (
              - code [ref=e444]: tabindex="-1"
              - text: ", focus ring, no"
              - code [ref=e445]: role
              - text: ); the focus reads it (urgent, flow §5.4.2); not sent to a live region. The next "Pay and place order" uses a new key.
        - article [ref=e446]:
          - heading "P3-12 Waiting for the menu (2026-12-09a)" [level=3] [ref=e447]:
            - generic [ref=e448]: P3-12
            - text: Waiting for the menu (2026-12-09a)
          - generic [ref=e449]:
            - link "Back to menu" [ref=e451] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e452]:
              - heading "Your cart" [level=1] [ref=e453]
              - paragraph [ref=e456]: Loading your cart…
            - generic [ref=e457]:
              - button "Choose pickup time" [disabled] [ref=e458]
              - paragraph [ref=e459]: You can choose a pickup time once your cart has loaded.
          - list [ref=e460]:
            - listitem [ref=e461]:
              - text: "When: the cart is opened with saved lines and the phone has not had its first snapshot (menu) yet. Same pattern as"
              - link "P1-1" [ref=e462] [cursor=pointer]:
                - /url: p1-menu.html#f-p1-1
              - text: (Loading indicator, block, shown only after
              - code [ref=e463]: "--loading-show-delay"
              - text: ); heading stays visible. No new component.
            - listitem [ref=e464]: No lines, no prices, no total (the saved lines hold no names or prices; F7). Never "Your cart is empty."
            - listitem [ref=e465]:
              - text: "\"Choose pickup time\" is visible but blocked ("
              - code [ref=e466]: aria-disabled
              - text: ), with
              - code [ref=e467]: blocked.basket_loading
              - text: next to it as its description (same pattern as
              - link "P3-10" [ref=e468] [cursor=pointer]:
                - /url: "#f-p3-10"
              - text: ). The reason goes when the menu arrives.
            - listitem [ref=e469]:
              - text: "Focus: starts on the \"Your cart\" heading ("
              - code [ref=e470]: tabindex="-1"
              - text: ") and does not move. Announce: nothing. Back works throughout."
            - listitem [ref=e471]:
              - text: "Next: the first snapshot shows"
              - link "P3-1" [ref=e472] [cursor=pointer]:
                - /url: "#f-p3-1"
              - text: (or
              - link "P3-4" [ref=e473] [cursor=pointer]:
                - /url: "#f-p3-4"
              - text: ) under the heading; that arrival is not announced and does not move focus.
        - article [ref=e474]:
          - heading "P3-12a Waiting for the menu, offline (2026-12-09a)" [level=3] [ref=e475]:
            - generic [ref=e476]: P3-12a
            - text: Waiting for the menu, offline (2026-12-09a)
          - generic [ref=e477]:
            - link "Back to menu" [ref=e479] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e480]:
              - heading "Your cart" [level=1] [ref=e481]
              - status [ref=e482]:
                - generic [ref=e485]:
                  - paragraph [ref=e486]: Can't load your cart. You're offline.
                  - button "Try again" [ref=e488] [cursor=pointer]
            - generic [ref=e489]:
              - button "Choose pickup time" [disabled] [ref=e490]
              - paragraph [ref=e491]: You can choose a pickup time once your cart has loaded.
          - list [ref=e492]:
            - listitem [ref=e493]:
              - text: "When: as"
              - link "P3-12" [ref=e494] [cursor=pointer]:
                - /url: "#f-p3-12"
              - text: ", and the phone has no connection. The Offline banner replaces \"Loading your cart…\" (not stacked), as"
              - link "P1-7" [ref=e495] [cursor=pointer]:
                - /url: p1-menu.html#f-p1-7
              - text: ; secondary "Try again" (
              - code [ref=e496]: common.try_again
              - text: ). Retries automatically too.
            - listitem [ref=e497]: No P0-4 banner and no "Last updated" (nothing has loaded). Still no lines, prices or total. "Choose pickup time" stays blocked with the same reason.
            - listitem [ref=e498]:
              - text: "Announce (polite, once): \"Can't load your cart. You're offline.\" when it replaces the loading message ("
              - code [ref=e499]: role="status"
              - text: "). A retry that fails again keeps this message and is not announced again. Focus: stays on the \"Your cart\" heading."
            - listitem [ref=e500]:
              - text: "Next: when the connection returns, \"Reconnecting…\" (P0-5) may show, then"
              - link "P3-1" [ref=e501] [cursor=pointer]:
                - /url: "#f-p3-1"
              - text: (or
              - link "P3-4" [ref=e502] [cursor=pointer]:
                - /url: "#f-p3-4"
              - text: ). While a retry runs, P0-5 may show.
        - article [ref=e503]:
          - heading "P3-12b Waiting for the menu, server not answering (2026-12-09a)" [level=3] [ref=e504]:
            - generic [ref=e505]: P3-12b
            - text: Waiting for the menu, server not answering (2026-12-09a)
          - generic [ref=e506]:
            - link "Back to menu" [ref=e508] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e509]:
              - heading "Your cart" [level=1] [ref=e510]
              - status [ref=e511]:
                - generic [ref=e514]:
                  - paragraph [ref=e515]: Can't load your cart right now. We'll keep trying.
                  - button "Try again" [ref=e517] [cursor=pointer]
            - generic [ref=e518]:
              - button "Choose pickup time" [disabled] [ref=e519]
              - paragraph [ref=e520]: You can choose a pickup time once your cart has loaded.
          - list [ref=e521]:
            - listitem [ref=e522]:
              - text: "When: as"
              - link "P3-12" [ref=e523] [cursor=pointer]:
                - /url: "#f-p3-12"
              - text: ", and the phone has a connection but the server errors or times out. Same layout as"
              - link "P3-12a" [ref=e524] [cursor=pointer]:
                - /url: "#f-p3-12a"
              - text: with this message (Offline banner as
              - link "P1-8" [ref=e525] [cursor=pointer]:
                - /url: p1-menu.html#f-p1-8
              - text: ); secondary "Try again". Retries automatically.
            - listitem [ref=e526]: Announce (polite, once) and focus stay on the heading, as P3-12a. No P0-4 banner, no "Last updated".
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { designUrl, trackExternalRequests, expectNoAxeViolations } from '../lib/checks';
  3  | 
  4  | // Closeout re-check (Checkpoint 6): the HTML design frames for P3-12, P3-12a and P3-12b.
  5  | // Sources:
  6  | //  - docs/ux/order-ahead-phone/flow.md section 4.4 rows P3-12, P3-12a, P3-12b (copy, what the customer sees)
  7  | //  - docs/ui/order-ahead-phone/index.html (links the three frames), docs/ui/order-ahead-phone/p3-basket.html
  8  | //  - docs/design-system/components.md section 1 (blocked control), section 9 (banner), section 14
  9  | 
  10 | const FRAMES = [
  11 |   { id: 'f-p3-12', copy: ['Loading your cart…', 'You can choose a pickup time once your cart has loaded.', 'Choose pickup time'] },
  12 |   { id: 'f-p3-12a', copy: ["Can't load your cart. You're offline.", 'Try again', 'You can choose a pickup time once your cart has loaded.', 'Choose pickup time'] },
  13 |   { id: 'f-p3-12b', copy: ["Can't load your cart right now. We'll keep trying.", 'Try again', 'You can choose a pickup time once your cart has loaded.', 'Choose pickup time'] },
  14 | ];
  15 | 
  16 | test.describe('Cart P3-12 frames (design)', () => {
  17 |   test('each frame exists, carries the copy deck text word for word, shows no list, price, total or "empty", and loads nothing from the network', async ({ page }) => {
  18 |     const external = await trackExternalRequests(page);
  19 |     await page.goto(designUrl('order-ahead-phone', 'p3-basket'));
  20 |     for (const frame of FRAMES) {
  21 |       const el = page.locator(`#${frame.id}`);
  22 |       await expect(el, `${frame.id} exists`).toHaveCount(1);
  23 |       const text = (await el.innerText()).replace(/[\s ]+/g, ' ');
> 24 |       for (const piece of frame.copy) expect.soft(text, `${frame.id} says "${piece}"`).toContain(piece);
     |                                                                                        ^ Error: f-p3-12b says "Choose pickup time"
  25 |       expect.soft(text, `${frame.id}: never "Your cart is empty."`).not.toContain('Your cart is empty.');
  26 |       expect.soft(text, `${frame.id}: no total`).not.toMatch(/\bTotal\b/);
  27 |       expect.soft(text, `${frame.id}: no price`).not.toMatch(/\$\d/);
  28 |       expect.soft(text, `${frame.id}: no "Last updated"`).not.toContain('Last updated');
  29 |     }
  30 |     expect(external, 'design loads nothing from the network').toEqual([]);
  31 |   });
  32 | 
  33 |   test('the pickup button is marked as blocked and described by the reason in each frame', async ({ page }) => {
  34 |     await page.goto(designUrl('order-ahead-phone', 'p3-basket'));
  35 |     for (const frame of FRAMES) {
  36 |       const button = page.locator(`#${frame.id}`).getByRole('button', { name: 'Choose pickup time' });
  37 |       await expect.soft(button, `${frame.id}: aria-disabled`).toHaveAttribute('aria-disabled', 'true');
  38 |       await expect
  39 |         .soft(button, `${frame.id}: described by the reason`)
  40 |         .toHaveAccessibleDescription('You can choose a pickup time once your cart has loaded.');
  41 |     }
  42 |   });
  43 | 
  44 |   test('accessibility of the page (axe, WCAG 2.2 AA)', async ({ page }, testInfo) => {
  45 |     await page.goto(designUrl('order-ahead-phone', 'p3-basket'));
  46 |     await expectNoAxeViolations(page, testInfo);
  47 |   });
  48 | });
  49 | 
```