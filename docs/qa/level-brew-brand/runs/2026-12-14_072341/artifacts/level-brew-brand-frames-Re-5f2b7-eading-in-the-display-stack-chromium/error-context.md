# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/frames.spec.ts >> Rebranded frames (design) >> order-ahead-phone/p2-item-options: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack
- Location: level-brew-brand/frames.spec.ts:21:5

# Error details

```
Error: rendered text contrast (WCAG 1.4.3)

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 10

- Array []
+ Array [
+   "span.option__name \"Soy milk\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+   "span.option__name \"Oat milk\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+   "span.option__name \"Whole milk\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+   "span.option__name \"2% milk\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+   "span.option__name \"Oat milk\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+   "span.option__name \"Soy milk\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+   "span.option__name \"Soy milk\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+   "span.option__name \"Extra shot\" #887058 on #E0D8C8 = 3.29 (needs 4.5)",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - paragraph [ref=e3]:
      - link "All order-ahead phone screens" [ref=e4] [cursor=pointer]:
        - /url: index.html
    - heading "P2 Item options (add, edit and swap modes)" [level=1] [ref=e5]
    - generic [ref=e6]:
      - term [ref=e7]: Feature
      - definition [ref=e8]: order-ahead-phone
      - term [ref=e9]: Screen
      - definition [ref=e10]:
        - text: P2 Item options. A sub-page with a back action (not a dialog). Swap mode is opened from
        - link "P6-S Swap picker" [ref=e11] [cursor=pointer]:
          - /url: p6s-swap-picker.html
        - text: .
      - term [ref=e12]: Built from
      - definition [ref=e13]:
        - code [ref=e14]: docs/ux/order-ahead-phone/flow.md
        - text: (revision 2026-12-07e; P2-13 added from 2026-12-07c; P2-9 focus note from 2026-12-07e) §2.1 Sample menu, §4.3, F1, copy deck §5.2; contract rev 5; spec
        - code [ref=e15]: features/order-ahead-phone.md
        - text: "\"P2\""
      - term [ref=e16]: Design system
      - definition [ref=e17]: 0.3.1 (2026-12-04)
      - term [ref=e18]: Banner announcements
      - definition [ref=e19]: Banner markup per 0.6.5 (components.md §9, patterns.md)
      - term [ref=e20]: Back action
      - definition [ref=e21]:
        - text: App header, quiet button as link, visible text "Back" (
        - code [ref=e22]: common.back
        - text: "). Accessible name by mode: add mode \"Back to menu\" (P2-1 to P2-5, P2-7); edit mode \"Back to cart\" (P2-6); swap mode \"Back to swaps\" (P2-8, P2-9, P2-11). P2-11 Back goes to the swap picker (P6-S, \"Back to swaps\"), as F1 says; the phone flow (2026-12-07b) P2-11 row says the same (\"Back: P6-S\"), so the flow and this design agree, with no correction pending (Phase 4 decision)."
      - term [ref=e23]: Frames
      - definition [ref=e24]: 390 × 844 px phone. Option chooser rows are the whole tap target (48 px tall).
      - term [ref=e25]: Assumptions
      - definition [ref=e26]:
        - list [ref=e27]:
          - listitem [ref=e28]: Sample option groups ("Size", "Milk", "Extras") and option names are placeholder menu data (CoS Q2).
          - listitem [ref=e29]: Option price differences shown as "+$0.50" (option secondary text, components.md §3); US dollars, confirmed (A9).
          - listitem [ref=e30]: The live price (unit price × quantity) is shown as plain text in the sticky bar above the main button, with no label (the flow gives none).
      - term [ref=e31]: Proposed additions
      - definition [ref=e32]:
        - text: None. The checkbox tick is Lucide
        - code [ref=e33]: check
        - text: (in the system since 0.3.0, decision 7), drawn in
        - code [ref=e34]: "--color-text-on-fill"
        - text: on a
        - code [ref=e35]: "--color-selected-border"
        - text: fill.
  - main [ref=e36]:
    - region "Add and edit modes" [ref=e37]:
      - heading "Add and edit modes" [level=2] [ref=e38]
      - generic [ref=e39]:
        - article [ref=e40]:
          - heading "P2-1 Default (add)" [level=3] [ref=e41]:
            - generic [ref=e42]: P2-1
            - text: Default (add)
          - generic [ref=e43]:
            - link "Back to menu" [ref=e45] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e46]:
              - heading "Latte" [level=1] [ref=e47]
              - group "Size" [ref=e48]:
                - generic [ref=e50] [cursor=pointer]:
                  - radio "Regular" [checked] [ref=e51]
                  - generic [ref=e53]: Regular
                - generic [ref=e56] [cursor=pointer]:
                  - radio "Large +$0.50" [ref=e57]
                  - generic [ref=e59]: Large
                  - generic [ref=e62]: +$0.50
              - group "Milk" [ref=e63]:
                - generic [ref=e65] [cursor=pointer]:
                  - radio "Whole milk" [checked] [ref=e66]
                  - generic [ref=e68]: Whole milk
                - generic [ref=e71] [cursor=pointer]:
                  - radio "2% milk" [ref=e72]
                  - generic [ref=e74]: 2% milk
                - generic [ref=e77] [cursor=pointer]:
                  - radio "Oat milk +$0.40" [ref=e78]
                  - generic [ref=e80]: Oat milk
                  - generic [ref=e83]: +$0.40
                - generic [ref=e84] [cursor=pointer]:
                  - radio "Soy milk +$0.40" [ref=e85]
                  - generic [ref=e87]: Soy milk
                  - generic [ref=e90]: +$0.40
              - group "Extras" [ref=e91]:
                - generic [ref=e93] [cursor=pointer]:
                  - checkbox "Extra shot +$0.60" [ref=e94]
                  - generic [ref=e96]: Extra shot
                  - generic [ref=e99]: +$0.60
                - generic [ref=e100] [cursor=pointer]:
                  - checkbox "Vanilla syrup +$0.50" [ref=e101]
                  - generic [ref=e103]: Vanilla syrup
                  - generic [ref=e106]: +$0.50
              - generic [ref=e107]:
                - generic [ref=e108]: Quantity
                - group "Quantity" [ref=e109]:
                  - button "Decrease quantity" [disabled] [ref=e110]
                  - status [ref=e112]: "1"
                  - button "Increase quantity" [ref=e113] [cursor=pointer]
                - paragraph [ref=e116]: The lowest quantity is 1.
            - generic [ref=e117]:
              - paragraph [ref=e118]: $3.40
              - button "Add to cart" [ref=e119] [cursor=pointer]
          - list [ref=e120]:
            - listitem [ref=e121]: "Components: option chooser single choice (Size, Milk) and multiple choice (Extras), every group has a default (CoS Q2); quantity stepper; primary \"Add to cart\" in the sticky bar."
            - listitem [ref=e122]: Quantity starts at 1, so "Decrease quantity" is already at its limit (P2-5 add-mode reason shown).
            - listitem [ref=e123]:
              - text: Price updates as options and quantity change (
              - code [ref=e124]: "--font-numeric"
              - text: "). Back: P1, nothing added. \"Add to cart\": P1-3."
        - article [ref=e125]:
          - heading "P2-2 Option unavailable" [level=3] [ref=e126]:
            - generic [ref=e127]: P2-2
            - text: Option unavailable
          - generic [ref=e128]:
            - link "Back to menu" [ref=e130] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e131]:
              - heading "Latte" [level=1] [ref=e132]
              - group "Milk" [ref=e133]:
                - generic [ref=e135] [cursor=pointer]:
                  - radio "Whole milk" [checked] [ref=e136]
                  - generic [ref=e138]: Whole milk
                - generic [ref=e141] [cursor=pointer]:
                  - radio "2% milk" [ref=e142]
                  - generic [ref=e144]: 2% milk
                - generic [ref=e147] [cursor=pointer]:
                  - radio "Oat milk +$0.40" [ref=e148]
                  - generic [ref=e150]: Oat milk
                  - generic [ref=e153]: +$0.40
                - generic [ref=e154]:
                  - radio "Soy milk, unavailable" [disabled] [ref=e155]
                  - generic [ref=e158]:
                    - generic [ref=e159]: Soy milk
                    - generic [ref=e160]: Unavailable
                  - generic [ref=e163]: +$0.40
              - paragraph [ref=e164]: Other groups, quantity and the sticky bar as P2-1.
          - list [ref=e165]:
            - listitem [ref=e166]:
              - text: "Component: option row \"can't be chosen\":"
              - code [ref=e167]: "--color-surface-disabled"
              - text: fill, name in
              - code [ref=e168]: "--color-text-disabled"
              - text: ", item-state tag"
              - code [ref=e169]: unavailable
              - text: . Input
              - code [ref=e170]: disabled
              - text: with accessible name "Soy milk, unavailable".
            - listitem [ref=e171]: Shown, not hidden (contract §2.5). Updates live while the screen is open.
        - article [ref=e172]:
          - heading "P2-3 Chosen option became unavailable" [level=3] [ref=e173]:
            - generic [ref=e174]: P2-3
            - text: Chosen option became unavailable
          - generic [ref=e175]:
            - link "Back to menu" [ref=e177] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e178]:
              - heading "Latte" [level=1] [ref=e179]
              - group "Milk" [ref=e180]:
                - status [ref=e182]:
                  - paragraph [ref=e186]: Oat milk isn't available right now, so we've chosen Whole milk instead.
                - generic [ref=e187] [cursor=pointer]:
                  - radio "Whole milk" [checked] [ref=e188]
                  - generic [ref=e190]: Whole milk
                - generic [ref=e193] [cursor=pointer]:
                  - radio "2% milk" [ref=e194]
                  - generic [ref=e196]: 2% milk
                - generic [ref=e199]:
                  - radio "Oat milk, unavailable" [disabled] [ref=e200]
                  - generic [ref=e203]:
                    - generic [ref=e204]: Oat milk
                    - generic [ref=e205]: Unavailable
                  - generic [ref=e208]: +$0.40
                - generic [ref=e209] [cursor=pointer]:
                  - radio "Soy milk +$0.40" [ref=e210]
                  - generic [ref=e212]: Soy milk
                  - generic [ref=e215]: +$0.40
              - paragraph [ref=e216]: Other groups and quantity as P2-1.
            - generic [ref=e217]:
              - paragraph [ref=e218]: $3.40
              - button "Add to cart" [ref=e219] [cursor=pointer]
          - list [ref=e220]:
            - listitem [ref=e221]: "Component: option chooser with an inline Info banner directly under the group legend (components.md §3 \"inline message\")."
            - listitem [ref=e222]: Choice moved to the first available option (U9). Price updates ($3.80 → $3.40).
            - listitem [ref=e223]: "Announce (polite): the banner text. Focus doesn't move."
        - article [ref=e224]:
          - heading "P2-4 No option available in a group" [level=3] [ref=e225]:
            - generic [ref=e226]: P2-4
            - text: No option available in a group
          - generic [ref=e227]:
            - link "Back to menu" [ref=e229] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e230]:
              - heading "Latte" [level=1] [ref=e231]
              - group "Milk" [ref=e232]:
                - generic [ref=e234]:
                  - radio "Whole milk, unavailable" [disabled] [ref=e235]
                  - generic [ref=e238]:
                    - generic [ref=e239]: Whole milk
                    - generic [ref=e240]: Unavailable
                - generic [ref=e243]:
                  - radio "2% milk, unavailable" [disabled] [ref=e244]
                  - generic [ref=e247]:
                    - generic [ref=e248]: 2% milk
                    - generic [ref=e249]: Unavailable
                - generic [ref=e252]:
                  - radio "Oat milk, unavailable" [disabled] [ref=e253]
                  - generic [ref=e256]:
                    - generic [ref=e257]: Oat milk
                    - generic [ref=e258]: Unavailable
                  - generic [ref=e261]: +$0.40
                - generic [ref=e262]:
                  - radio "Soy milk, unavailable" [disabled] [ref=e263]
                  - generic [ref=e266]:
                    - generic [ref=e267]: Soy milk
                    - generic [ref=e268]: Unavailable
                  - generic [ref=e271]: +$0.40
              - paragraph [ref=e272]: Other groups and quantity as P2-1.
            - generic [ref=e273]:
              - paragraph [ref=e274]: $3.40
              - button "Add to cart" [disabled] [ref=e275]
              - paragraph [ref=e276]: Sorry, there's no milk available right now.
          - list [ref=e277]:
            - listitem [ref=e278]:
              - text: "Pattern: blocked controls (patterns.md §15). Primary"
              - code [ref=e279]: aria-disabled
              - text: ", still focusable; reason under it, linked with"
              - code [ref=e280]: aria-describedby
              - text: ". {option group} in lower case (\"milk\")."
            - listitem [ref=e281]: "Way out: back to P1."
        - article [ref=e282]:
          - heading "P2-5 Quantity limits (at 10, add mode)" [level=3] [ref=e283]:
            - generic [ref=e284]: P2-5
            - text: Quantity limits (at 10, add mode)
          - generic [ref=e285]:
            - link "Back to menu" [ref=e287] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e288]:
              - heading "Latte" [level=1] [ref=e289]
              - paragraph [ref=e290]: Option groups as P2-1.
              - generic [ref=e291]:
                - generic [ref=e292]: Quantity
                - group "Quantity" [ref=e293]:
                  - button "Decrease quantity" [ref=e294] [cursor=pointer]
                  - status [ref=e296]: "10"
                  - button "Increase quantity" [disabled] [ref=e297]
                - paragraph [ref=e300]: You can order up to 10 of each item.
            - generic [ref=e301]:
              - paragraph [ref=e302]: $34.00
              - button "Add to cart" [ref=e303] [cursor=pointer]
          - list [ref=e304]:
            - listitem [ref=e305]:
              - text: At 10, "Increase quantity" is
              - code [ref=e306]: aria-disabled
              - text: with its reason. At 1, "Decrease quantity" shows "The lowest quantity is 1." (see
              - link "P2-1" [ref=e307] [cursor=pointer]:
                - /url: "#f-p2-1"
              - text: ), or the edit-mode text (see
              - link "P2-6" [ref=e308] [cursor=pointer]:
                - /url: "#f-p2-6"
              - text: ).
            - listitem [ref=e309]: "Announce (polite): \"Quantity 10\" after each change."
        - article [ref=e310]:
          - heading "P2-6 Edit (quantity lowered to 1)" [level=3] [ref=e311]:
            - generic [ref=e312]: P2-6
            - text: Edit (quantity lowered to 1)
          - generic [ref=e313]:
            - link "Back to cart" [ref=e315] [cursor=pointer]:
              - /url: p3-basket.html#f-p3-1
              - text: Back
            - generic [ref=e316]:
              - heading "Latte" [level=1] [ref=e317]
              - group "Size" [ref=e318]:
                - generic [ref=e320] [cursor=pointer]:
                  - radio "Regular" [checked] [ref=e321]
                  - generic [ref=e323]: Regular
                - generic [ref=e326] [cursor=pointer]:
                  - radio "Large +$0.50" [ref=e327]
                  - generic [ref=e329]: Large
                  - generic [ref=e332]: +$0.50
              - group "Milk" [ref=e333]:
                - generic [ref=e335] [cursor=pointer]:
                  - radio "Whole milk" [ref=e336]
                  - generic [ref=e338]: Whole milk
                - generic [ref=e341] [cursor=pointer]:
                  - radio "2% milk" [ref=e342]
                  - generic [ref=e344]: 2% milk
                - generic [ref=e347] [cursor=pointer]:
                  - radio "Oat milk +$0.40" [checked] [ref=e348]
                  - generic [ref=e350]: Oat milk
                  - generic [ref=e353]: +$0.40
                - generic [ref=e354] [cursor=pointer]:
                  - radio "Soy milk +$0.40" [ref=e355]
                  - generic [ref=e357]: Soy milk
                  - generic [ref=e360]: +$0.40
              - group "Extras" [ref=e361]:
                - generic [ref=e363] [cursor=pointer]:
                  - checkbox "Extra shot +$0.60" [ref=e364]
                  - generic [ref=e366]: Extra shot
                  - generic [ref=e369]: +$0.60
                - generic [ref=e370] [cursor=pointer]:
                  - checkbox "Vanilla syrup +$0.50" [checked] [ref=e371]
                  - generic [ref=e375]: Vanilla syrup
                  - generic [ref=e378]: +$0.50
              - generic [ref=e379]:
                - generic [ref=e380]: Quantity
                - group "Quantity" [ref=e381]:
                  - button "Decrease quantity" [disabled] [ref=e382]
                  - status [ref=e384]: "1"
                  - button "Increase quantity" [ref=e385] [cursor=pointer]
                - paragraph [ref=e388]: The lowest quantity is 1. To take it out, remove it from your cart.
            - generic [ref=e389]:
              - paragraph [ref=e390]: $4.30
              - button "Update item" [ref=e391] [cursor=pointer]
          - list [ref=e392]:
            - listitem [ref=e393]: "Opened by \"Change\" on P3 with the cart item's choices. Primary is \"Update item\". Back: P3, unchanged."
            - listitem [ref=e394]: Also shows the P2-5 edit-mode reason at quantity 1.
        - article [ref=e395]:
          - heading "P2-7 Menu item became unavailable while open" [level=3] [ref=e396]:
            - generic [ref=e397]: P2-7
            - text: Menu item became unavailable while open
          - generic [ref=e398]:
            - link "Back to menu" [ref=e400] [cursor=pointer]:
              - /url: p1-menu.html#f-p1-2
              - text: Back
            - generic [ref=e401]:
              - generic [ref=e402]:
                - heading "Latte" [level=1] [ref=e403]
                - paragraph [ref=e404]:
                  - generic [ref=e405]: Unavailable
              - status [ref=e408]:
                - paragraph [ref=e412]: Sorry, Latte isn't available right now.
              - paragraph [ref=e413]: Option groups and quantity as P2-1 (still visible).
            - generic [ref=e414]:
              - button "Add to cart" [disabled] [ref=e415]
              - link "Back to menu" [ref=e416] [cursor=pointer]:
                - /url: p1-menu.html#f-p1-4
          - list [ref=e417]:
            - listitem [ref=e418]:
              - text: "Components: item-state tag"
              - code [ref=e419]: unavailable
              - text: under the heading; inline Warning banner; primary blocked (the banner is its reason, via
              - code [ref=e420]: aria-describedby
              - text: ); secondary as link "Back to menu".
            - listitem [ref=e421]: "Edit mode: primary is \"Update item\" and the link is \"Back to cart\" (to P3-4)."
            - listitem [ref=e422]: "Announce (polite): the banner text."
    - region "Swap mode (from P6-S1)" [ref=e423]:
      - heading "Swap mode (from P6-S1)" [level=2] [ref=e424]
      - generic [ref=e425]:
        - article [ref=e426]:
          - heading "P2-8 Default (swap)" [level=3] [ref=e427]:
            - generic [ref=e428]: P2-8
            - text: Default (swap)
          - generic [ref=e429]:
            - link "Back to swaps" [ref=e431] [cursor=pointer]:
              - /url: p6s-swap-picker.html#f-p6-s1
              - text: Back
            - generic [ref=e432]:
              - generic [ref=e433]:
                - heading "Swap for Flat white" [level=1] [ref=e434]
                - timer [ref=e435]: Choose within 3 min or we'll refund it.
              - paragraph [ref=e436]: 2 x, the same as your order
              - group "Size" [ref=e437]:
                - generic [ref=e439] [cursor=pointer]:
                  - radio "Regular" [checked] [ref=e440]
                  - generic [ref=e442]: Regular
                - generic [ref=e445] [cursor=pointer]:
                  - radio "Large +$0.50" [ref=e446]
                  - generic [ref=e448]: Large
                  - generic [ref=e451]: +$0.50
              - group "Milk" [ref=e452]:
                - generic [ref=e454] [cursor=pointer]:
                  - radio "Whole milk" [checked] [ref=e455]
                  - generic [ref=e457]: Whole milk
                - generic [ref=e460] [cursor=pointer]:
                  - radio "2% milk" [ref=e461]
                  - generic [ref=e463]: 2% milk
                - generic [ref=e466] [cursor=pointer]:
                  - radio "Oat milk +$0.40" [ref=e467]
                  - generic [ref=e469]: Oat milk
                  - generic [ref=e472]: +$0.40
                - generic [ref=e473]:
                  - radio "Soy milk, unavailable" [disabled] [ref=e474]
                  - generic [ref=e477]:
                    - generic [ref=e478]: Soy milk
                    - generic [ref=e479]: Unavailable
                  - generic [ref=e482]: +$0.40
              - group "Extras" [ref=e483]:
                - generic [ref=e485]:
                  - checkbox "Extra shot Costs more than your original item +$0.60" [disabled] [ref=e486]
                  - generic [ref=e488]:
                    - generic [ref=e489]: Extra shot
                    - generic [ref=e491]: Costs more than your original item
                  - generic [ref=e492]: +$0.60
                - generic [ref=e493] [cursor=pointer]:
                  - checkbox "Vanilla syrup +$0.50" [ref=e494]
                  - generic [ref=e496]: Vanilla syrup
                  - generic [ref=e499]: +$0.50
            - generic [ref=e500]:
              - paragraph [ref=e501]: We'll refund the difference of $1.00.
              - button "Swap for Flat white" [ref=e502] [cursor=pointer]
          - list [ref=e503]:
            - listitem [ref=e504]: "Sample: original item 2 x Latte, Regular, Oat milk, paid $3.80 each. Flat white Regular, Whole milk = $3.30 each, so the difference is ($3.80 − $3.30) × 2 = $1.00."
            - listitem [ref=e505]: "Quantity is text, no stepper. Options that would push the unit price above $3.80 can't be chosen and show the reason (Extra shot: $3.90). The set of blocked options updates as choices change. Unavailable options can't be chosen."
            - listitem [ref=e506]:
              - text: The item's own time-left line stays visible (countdown, customer per item,
              - code [ref=e507]: role="timer"
              - text: ", not announced per minute)."
            - listitem [ref=e508]: "The difference line shows only when above zero. Heading and primary share \"Swap for {menu item}\"."
        - article [ref=e509]:
          - heading "P2-9 P6-13 Swap in progress" [level=3] [ref=e510]:
            - generic [ref=e511]: P2-9
            - generic [ref=e512]: P6-13
            - text: Swap in progress
          - generic [ref=e513]:
            - link "Back to swaps" [ref=e515] [cursor=pointer]:
              - /url: p6s-swap-picker.html#f-p6-s1
              - text: Back
            - generic [ref=e516]:
              - generic [ref=e517]:
                - heading "Swap for Flat white" [level=1] [ref=e518]
                - timer [ref=e519]: Choose within 3 min or we'll refund it.
              - paragraph [ref=e520]: Options as P2-8, locked while the request is in flight.
            - generic [ref=e521]:
              - paragraph [ref=e522]: We'll refund the difference of $1.00.
              - button "Swapping…" [disabled] [ref=e523]
          - list [ref=e525]:
            - listitem [ref=e526]: "Primary loading state: copy-deck label \"Swapping…\", same width, repeat taps ignored (§5.7). Keeps focus."
            - listitem [ref=e527]: "Announce (polite): \"Swapping…\" once. Result: P6-14 (success), P6-18 / P2-10, or P6-26 / P2-12."
            - listitem [ref=e528]:
              - text: "Focus on success (flow 2026-12-07e, §6 item 6): swap mode closes back to the order page, which shows the P6-14 banner \"Thanks, we'll make {new item} instead.\" Render it, then move focus to it once swap mode has closed. The banner has"
              - code [ref=e529]: tabindex="-1"
              - text: and
              - generic [ref=e530]:
                - text: "no"
                - code [ref=e531]: role
              - text: "; focus reads it once and nothing is sent to a live region (Urgent (focus); design system 0.6.5). After its \"Close\" (accessible name \"Close message\"), focus moves to the \"Order {n}\" heading."
            - listitem [ref=e532]: P6-13 in the inventory is this same state ("See P2-9"), so it is designed here only.
        - article [ref=e533]:
          - heading "P2-10 Window ended / already refunded" [level=3] [ref=e534]:
            - generic [ref=e535]: P2-10
            - text: Window ended / already refunded
          - generic [ref=e536]:
            - paragraph [ref=e537]:
              - text: No screen of its own. Swap mode closes back to the order page, which shows
              - link "P6-17" [ref=e538] [cursor=pointer]:
                - /url: p6-order-page.html#f-p6-17
              - text: (system refunded the item) or
              - link "P6-18" [ref=e539] [cursor=pointer]:
                - /url: p6-order-page.html#f-p6-18
              - text: "(\"We've already refunded {item}.\")."
            - paragraph [ref=e540]: "Focus: moves to that banner on P6."
        - article [ref=e541]:
          - heading "P2-11 Offline (swap mode)" [level=3] [ref=e542]:
            - generic [ref=e543]: P2-11
            - text: Offline (swap mode)
          - generic [ref=e544]:
            - link "Back to swaps" [ref=e546] [cursor=pointer]:
              - /url: p6s-swap-picker.html#f-p6-s5
              - text: Back
            - status [ref=e548]:
              - paragraph [ref=e552]: You're offline. Last updated 10:16 AM.
            - generic [ref=e553]:
              - generic [ref=e554]:
                - heading "Swap for Flat white" [level=1] [ref=e555]
                - timer [ref=e556]: Choose within 3 min or we'll refund it.
                - paragraph [ref=e557]: You're offline, so this time may be out of date.
              - paragraph [ref=e558]: Options as P2-8 (can still be looked at).
            - generic [ref=e559]:
              - paragraph [ref=e560]: We'll refund the difference of $1.00.
              - button "Swap for Flat white" [disabled] [ref=e561]
              - paragraph [ref=e562]: You can choose a swap once you're back online.
          - list [ref=e563]:
            - listitem [ref=e564]:
              - text: "Offline banner + primary blocked with its reason. Back action as every swap-mode frame: \"Back\", accessible name \"Back to swaps\" (flow F1), to the swap picker with the Offline banner still showing ("
              - link "P6-S5" [ref=e565] [cursor=pointer]:
                - /url: p6s-swap-picker.html#f-p6-s5
              - text: ). Back goes to P6-S ("Back to swaps"), not P6; the phone flow (2026-12-07b) says the same, so the flow and this design agree, with no correction pending.
            - listitem [ref=e566]: The time-left line keeps counting locally, with the offline note from P6-N1a (same countdown part as the notice).
        - article [ref=e567]:
          - heading "P2-12 Order canceled meanwhile" [level=3] [ref=e568]:
            - generic [ref=e569]: P2-12
            - text: Order canceled meanwhile
          - generic [ref=e570]:
            - paragraph [ref=e571]:
              - text: "No screen of its own. Swap mode closes back to the order page with the Error banner \"This order was canceled before your change went through.\" and then the Canceled view:"
              - link "P6-26" [ref=e572] [cursor=pointer]:
                - /url: p6-order-page.html#f-p6-26
              - text: .
            - paragraph [ref=e573]:
              - text: "Focus: to the error banner; focus reads it (no"
              - code [ref=e574]: role
              - text: ", not sent to a live region). The polite"
              - code [ref=e575]: a11y.cancelled
              - text: follows after focus, as on P6-26.
        - article [ref=e576]:
          - heading "P2-13 Swap refused as not valid, server error or order not found (2026-12-07c)" [level=3] [ref=e577]:
            - generic [ref=e578]: P2-13
            - text: Swap refused as not valid, server error or order not found (2026-12-07c)
          - generic [ref=e579]:
            - paragraph [ref=e580]:
              - text: No screen of its own. On
              - code [ref=e581]: failed
              - text: ", \"Swapping…\" stays exactly as in"
              - link "P2-9" [ref=e582] [cursor=pointer]:
                - /url: "#f-p2-9"
              - text: "while the order is fetched again. Then swap mode closes back to the order page (not to the swap picker), which shows:"
            - paragraph [ref=e583]:
              - code [ref=e584]: invalid
              - text: (for example this menu item or option was marked unavailable just before) →
              - link "P6-27" [ref=e585] [cursor=pointer]:
                - /url: p6-order-page.html#f-p6-27
              - text: ·
              - code [ref=e586]: failed
              - text: →
              - link "P6-28" [ref=e587] [cursor=pointer]:
                - /url: p6-order-page.html#f-p6-28
              - text: "((a) swapped after all:"
              - link "P6-14" [ref=e588] [cursor=pointer]:
                - /url: p6-order-page.html#f-p6-14
              - text: "; (b) or (c): the message) ·"
              - code [ref=e589]: not_found
              - text: →
              - link "P6-29" [ref=e590] [cursor=pointer]:
                - /url: p6-order-page.html#f-p6-29
              - text: .
            - paragraph [ref=e591]: To try a different swap, the customer uses "Choose a swap" again; the picker lists only what can be chosen now.
            - paragraph [ref=e592]: "Focus: to the message on P6, not back to \"Swap for {menu item}\"; the focus reads it (urgent, focus). The title becomes \"Order 42 · LEVEL Brew\" (a screen change)."
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { designUrl, trackExternalRequests, expectNoAxeViolations } from '../lib/checks';
  3  | import { contrastScan } from './app-helpers';
  4  | 
  5  | // The HTML frames UI changed for the rebrand (never rendered by UI: docs/reviews/level-brew-brand/09-ui-frames-update.md).
  6  | // Sources: 09-ui-frames-update.md section 1 (files and strings), docs/ux/order-ahead/rename-to-level-brew.md
  7  | // (page titles "... · LEVEL Brew", "... · LEVEL Brew counter"), design system 0.8.0 README (colour and link rules;
  8  | // fonts: frames have no font files, so a stack that falls through to the next name is expected), WCAG 2.2 AA 1.4.1, 1.4.3, 1.4.11.
  9  | 
  10 | const FRAMES: { feature: string; screen: string; titles: string[] }[] = [
  11 |   { feature: 'order-ahead-phone', screen: 'index', titles: ['LEVEL Brew order-ahead'] },
  12 |   { feature: 'order-ahead-phone', screen: 'p2-item-options', titles: ['Order 42 · LEVEL Brew'] },
  13 |   { feature: 'order-ahead-phone', screen: 'p3-basket', titles: ['Your cart · LEVEL Brew'] },
  14 |   { feature: 'order-ahead-phone', screen: 'p6-order-page', titles: ['Order 42 · LEVEL Brew'] },
  15 |   { feature: 'order-ahead-phone', screen: 'p6c-cancel-confirmation', titles: ['Order 42 · LEVEL Brew'] },
  16 |   { feature: 'order-ahead-tablet', screen: 'passcode', titles: ['Orders · LEVEL Brew counter', 'Barista passcode · LEVEL Brew counter'] },
  17 | ];
  18 | 
  19 | test.describe('Rebranded frames (design)', () => {
  20 |   for (const f of FRAMES) {
  21 |     test(`${f.feature}/${f.screen}: new name in the frame, no old name, self-contained, axe, computed contrast, links, a heading in the display stack`, async ({ page }, testInfo) => {
  22 |       await page.setViewportSize(f.feature.includes('tablet') ? { width: 1194, height: 834 } : { width: 390, height: 844 });
  23 |       const external = await trackExternalRequests(page);
  24 |       await page.goto(designUrl(f.feature, f.screen));
  25 |       const text = await page.evaluate(() => document.documentElement.innerText + ' ' + document.documentElement.outerHTML.slice(0, 2000));
  26 |       expect.soft(text, 'no "Kirk" in the rendered text or head').not.toMatch(/kirk/i);
  27 |       for (const t of f.titles) await expect.soft(page.getByText(t, { exact: false }).first(), `frame carries "${t}"`).toBeAttached();
  28 |       expect.soft(external, 'frame loads nothing from the network').toEqual([]);
  29 |       expect.soft(await page.evaluate(() => document.documentElement.lang), '<html lang>').toBeTruthy();
  30 |       await expectNoAxeViolations(page, testInfo);
  31 |       const c = await contrastScan(page);
  32 |       testInfo.annotations.push({ type: 'contrast', description: `${c.textChecked} text items, ${c.nonTextChecked} icons/borders; lowest ${c.lowestText}` });
> 33 |       expect.soft(c.textFailures, 'rendered text contrast (WCAG 1.4.3)').toEqual([]);
     |                                                                          ^ Error: rendered text contrast (WCAG 1.4.3)
  34 |       expect.soft(c.nonTextFailures, 'rendered icons and field borders (WCAG 1.4.11)').toEqual([]);
  35 |       expect.soft(c.successTextMisuse, 'success-text never on selected-bg or surface-disabled').toEqual([]);
  36 |       expect.soft(c.linksNotUnderlined, 'inline links are underlined (WCAG 1.4.1, design-system link rule)').toEqual([]);
  37 |       // Heading and Title words are in the display stack (F1); the order number is not
  38 |       const fams = await page.evaluate(() => {
  39 |         const first = (sel: string) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).fontFamily : null; };
  40 |         return { h1: first('h1'), display: first('.t-display, .ocard__num'), clock: first('.app-header .clock') };
  41 |       });
  42 |       testInfo.annotations.push({ type: 'fonts', description: JSON.stringify(fams) });
  43 |       if (f.screen !== 'index') {
  44 |         if (fams.display) expect.soft(fams.display, 'order number is the base family').toMatch(/^"?Public Sans/);
  45 |         if (fams.clock) expect.soft(fams.clock, 'clock is the base family').toMatch(/^"?Public Sans/);
  46 |       }
  47 |       const badges = await page.evaluate(() => [...document.querySelectorAll('.badge')].filter((b) => (b as HTMLElement).offsetParent).map((b) => ({ svg: !!b.querySelector('svg'), text: (b.textContent ?? '').trim() })));
  48 |       for (const b of badges) {
  49 |         expect.soft(b.svg, `badge "${b.text}" has an icon`).toBe(true);
  50 |         expect.soft(b.text.length, 'badge has a label').toBeGreaterThan(0);
  51 |       }
  52 |     });
  53 |   }
  54 | });
  55 | 
```