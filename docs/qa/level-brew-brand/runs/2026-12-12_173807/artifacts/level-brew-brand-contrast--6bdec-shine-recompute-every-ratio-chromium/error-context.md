# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/contrast.spec.ts >> Contrast by script (design) >> Direction C Sunshine: recompute every ratio
- Location: level-brew-brand/contrast.spec.ts:281:5

# Error details

```
Error: printed numbers that differ by > 0.02 or fail AA

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "DIFF>0.02: Warning #985000 vs warning tint / Paper / Seafoam printed 5.72 exact 5.489 (#985000 #985000 / Seafoam #E8F8F0)",
+ ]
```

```
Error: icons below 3:1 against their background (WCAG 1.4.11)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "span.badge.st-ready \"Ready\": icon #107838 on #107838 = 1.00",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - paragraph [ref=e3]:
    - link "LEVEL Brew brand directions" [active] [ref=e4] [cursor=pointer]:
      - /url: index.html
    - text: "/ Direction C: Sunshine"
  - banner [ref=e5]:
    - 'heading "Direction C: Sunshine" [level=1] [ref=e6]'
    - paragraph [ref=e7]: Bright and energetic. Peacock teal and a sunshine yellow on a fresh seafoam page, rounded type, a friendly "level up" wink. It should feel like a good morning, confident and playful, and still easy to read.
    - generic [ref=e8]:
      - term [ref=e9]: Feature
      - definition [ref=e10]: LEVEL Brew rebrand (brand look; not applied to the apps)
      - term [ref=e11]: Board
      - definition [ref=e12]: "Direction C of three: logo concepts, app icon, palette, contrast, type, mockups, voice, dos and don'ts"
      - term [ref=e13]: Built from
      - definition [ref=e14]:
        - text: The brief;
        - code [ref=e15]: docs/design-system/README.md
        - text: and
        - code [ref=e16]: tokens.css
        - text: (roles);
        - code [ref=e17]: docs/ux/order-ahead/glossary.md
        - text: (button and status words);
        - code [ref=e18]: docs/ui/order-ahead-phone/
        - text: and
        - code [ref=e19]: order-ahead-tablet/
        - text: (where color and type show up). No UX doc exists for the rebrand.
      - term [ref=e20]: Design system
      - definition [ref=e21]:
        - text: 0.7.0 (2026-12-10);
        - code [ref=e22]: tokens.css
        - text: "0.3.1. Role names unchanged: this board only proposes new VALUES."
      - term [ref=e23]: Assumptions
      - definition [ref=e24]: Sample copy (voice section, order names, "7:45 AM") is made up for the preview and is not UX-approved. Fonts are named but not embedded (offline); the pages render the fallback stack. Ratios were calculated by hand with the WCAG formula (see Contrast).
      - term [ref=e25]: Proposed additions
      - definition [ref=e26]:
        - code [ref=e27]: "--color-accent"
        - text: (Sunshine),
        - code [ref=e28]: "--color-accent-2"
        - text: (Coral, logo and marketing only) and
        - code [ref=e29]: "--font-family-display"
        - text: (heading font). Shape values for
        - code [ref=e30]: "--radius-*"
        - text: are rounder than today.
  - region "1. Wordmark and logo concepts" [ref=e31]:
    - heading "1. Wordmark and logo concepts" [level=2] [ref=e32]
    - paragraph [ref=e33]:
      - text: "\"LEVEL\" is drawn from chunky rounded strokes (no font needed). \"Brew\" is set in the display font; final artwork must outline the real font. Each concept is shown full color, one color and reversed."
      - strong [ref=e34]: "Minimum size:"
      - text: "C1 112 px / 30 mm wide, C2 128 px / 35 mm, C3 112 px / 30 mm. Below that use the app icon mark. Clear space: the height of the \"B\" in Brew on all sides."
    - generic [ref=e35]:
      - article [ref=e36]:
        - heading "C1. Step up" [level=3] [ref=e37]
        - paragraph [ref=e38]: "Each letter sits a little higher than the last, with the final L in coral: \"level up\". Brew rides in a sunshine pill."
        - generic [ref=e39]:
          - generic [ref=e40]:
            - generic [ref=e41]: Full color
            - img "LEVEL Brew logo C1, full color" [ref=e42]
            - img "LEVEL Brew logo C1 at minimum size, 112 pixels" [ref=e44]
            - generic [ref=e46]: Minimum size, 112 px wide
          - generic [ref=e47]:
            - generic [ref=e48]: One color
            - img "LEVEL Brew logo C1, one color" [ref=e49]
          - generic [ref=e51]:
            - generic [ref=e52]: Reversed
            - img "LEVEL Brew logo C1, reversed" [ref=e53]
      - article [ref=e55]:
        - heading "C2. Sunrise" [level=3] [ref=e56]
        - paragraph [ref=e57]: A half sun on a flat horizon line (a level horizon), then LEVEL Brew on one line. The friendly header lockup.
        - generic [ref=e58]:
          - generic [ref=e59]:
            - generic [ref=e60]: Full color
            - img "LEVEL Brew logo C2, full color" [ref=e61]
            - img "LEVEL Brew logo C2 at minimum size, 128 pixels" [ref=e63]
            - generic [ref=e65]: Minimum size, 128 px wide
          - generic [ref=e66]:
            - generic [ref=e67]: One color
            - img "LEVEL Brew logo C2, one color" [ref=e68]
          - generic [ref=e70]:
            - generic [ref=e71]: Reversed
            - img "LEVEL Brew logo C2, reversed" [ref=e72]
      - article [ref=e74]:
        - heading "C3. Sticker" [level=3] [ref=e75]
        - paragraph [ref=e76]: A slightly tilted label for cups, stickers and the window. Pairs with C2 in the app.
        - generic [ref=e77]:
          - generic [ref=e78]:
            - generic [ref=e79]: Full color
            - img "LEVEL Brew logo C3, full color" [ref=e80]
            - img "LEVEL Brew logo C3 at minimum size, 112 pixels" [ref=e82]
            - generic [ref=e84]: Minimum size, 112 px wide
          - generic [ref=e85]:
            - generic [ref=e86]: One color
            - img "LEVEL Brew logo C3, one color" [ref=e87]
          - generic [ref=e89]:
            - generic [ref=e90]: Reversed
            - img "LEVEL Brew logo C3, reversed" [ref=e91]
  - region "2. App icon concept (Home Screen and favicon)" [ref=e93]:
    - heading "2. App icon concept (Home Screen and favicon)" [level=2] [ref=e94]
    - paragraph [ref=e95]: A sunshine half-sun rising over a white horizon on Peacock. The favicon drops the rays so the sun and horizon stay clear at 16 px. Art is a full-bleed square (the phone applies its own corner mask).
    - generic [ref=e96]:
      - figure [ref=e97]:
        - img "App icon, 180 by 180, full-bleed square" [ref=e98]
        - text: 180 x 180, full-bleed art
      - figure [ref=e100]:
        - img "App icon with the phone's rounded mask applied" [ref=e102]
        - text: As it appears on a Home Screen
      - figure [ref=e104]:
        - img "Favicon at 32 pixels" [ref=e105]
        - text: Favicon 32
      - figure [ref=e107]:
        - img "Favicon at 16 pixels" [ref=e108]
        - text: Favicon 16
      - figure [ref=e110]:
        - generic [ref=e111]: LEVEL Brew
        - text: In a browser tab
  - region "3. Palette and the role each color fills" [ref=e115]:
    - heading "3. Palette and the role each color fills" [level=2] [ref=e116]
    - paragraph [ref=e117]:
      - text: Every color maps to an existing role in
      - code [ref=e118]: tokens.css
      - text: ", except those marked Proposed. Several roles share one value on purpose."
    - generic [ref=e119]:
      - heading "Surfaces and text" [level=3] [ref=e120]
      - list [ref=e121]:
        - listitem [ref=e122]:
          - generic [ref=e123]: Aa
          - generic [ref=e124]:
            - generic [ref=e125]: Seafoam
            - generic [ref=e126]: "#E8F8F0"
            - generic [ref=e127]: "--color-bg-page"
        - listitem [ref=e128]:
          - generic [ref=e129]: Aa
          - generic [ref=e130]:
            - generic [ref=e131]: Paper
            - generic [ref=e132]: "#FFFFFF"
            - generic [ref=e133]: "--color-surface; --color-text-on-fill; --color-text-inverse"
        - listitem [ref=e134]:
          - generic [ref=e135]: Aa
          - generic [ref=e136]:
            - generic [ref=e137]: Mint
            - generic [ref=e138]: "#D8F0E8"
            - generic [ref=e139]: "--color-surface-sunken; --color-neutral-subtle"
        - listitem [ref=e140]:
          - generic [ref=e141]: Aa
          - generic [ref=e142]:
            - generic [ref=e143]: Fog
            - generic [ref=e144]: "#D0E0E0"
            - generic [ref=e145]: "--color-surface-disabled"
        - listitem [ref=e146]:
          - generic [ref=e147]: Aa
          - generic [ref=e148]:
            - generic [ref=e149]: Deep sea
            - generic [ref=e150]: "#082830"
            - generic [ref=e151]: "--color-text; --color-surface-inverse"
        - listitem [ref=e152]:
          - generic [ref=e153]: Aa
          - generic [ref=e154]:
            - generic [ref=e155]: Kelp
            - generic [ref=e156]: "#305858"
            - generic [ref=e157]: "--color-text-muted; neutral tones; Picked up status"
        - listitem [ref=e158]:
          - generic [ref=e160]:
            - generic [ref=e161]: Lagoon
            - generic [ref=e162]: "#508080"
            - generic [ref=e163]: "--color-border-control; --color-text-disabled (edges only, never body text)"
        - listitem [ref=e164]:
          - generic [ref=e166]:
            - generic [ref=e167]: Reef
            - generic [ref=e168]: "#C0E0D8"
            - generic [ref=e169]: "--color-border-subtle (decorative dividers only)"
    - generic [ref=e170]:
      - heading "Actions, focus and links" [level=3] [ref=e171]
      - list [ref=e172]:
        - listitem [ref=e173]:
          - generic [ref=e174]: Aa
          - generic [ref=e175]:
            - generic [ref=e176]: Peacock
            - generic [ref=e177]: "#006880"
            - generic [ref=e178]: "--color-action-primary; --color-selected-border"
        - listitem [ref=e179]:
          - generic [ref=e180]: Aa
          - generic [ref=e181]:
            - generic [ref=e182]: Deep peacock
            - generic [ref=e183]: "#005068"
            - generic [ref=e184]: "--color-action-primary-hover"
        - listitem [ref=e185]:
          - generic [ref=e186]: Aa
          - generic [ref=e187]:
            - generic [ref=e188]: Midnight teal
            - generic [ref=e189]: "#003850"
            - generic [ref=e190]: "--color-action-primary-active"
        - listitem [ref=e191]:
          - generic [ref=e192]: Aa
          - generic [ref=e193]:
            - generic [ref=e194]: Splash
            - generic [ref=e195]: "#D0F0F0"
            - generic [ref=e196]: "--color-action-primary-subtle; --color-selected-bg"
        - listitem [ref=e197]:
          - generic [ref=e198]: Link
          - generic [ref=e199]:
            - generic [ref=e200]: Indigo
            - generic [ref=e201]: "#3830B8"
            - generic [ref=e202]: "--color-focus; --color-text-link"
        - listitem [ref=e203]:
          - generic [ref=e204]: Focus
          - generic [ref=e205]:
            - generic [ref=e206]: Sunshine (Proposed role)
            - generic [ref=e207]: "#FFC830"
            - generic [ref=e208]: "--color-focus-inverse and new --color-accent. Text on it is Deep sea"
        - listitem [ref=e209]:
          - generic [ref=e210]: Aa
          - generic [ref=e211]:
            - generic [ref=e212]: Coral (Proposed)
            - generic [ref=e213]: "#F86048"
            - generic [ref=e214]: "New --color-accent-2. Decorative only: logo, marketing. Never meaning, never white text"
        - listitem [ref=e215]:
          - generic [ref=e216]: Aa
          - generic [ref=e217]:
            - generic [ref=e218]: Berry red
            - generic [ref=e219]: "#B81028"
            - generic [ref=e220]: "--color-action-destructive; error; Canceled status"
    - generic [ref=e221]:
      - heading "Tones (banners, notices)" [level=3] [ref=e222]
      - list [ref=e223]:
        - listitem [ref=e224]:
          - generic [ref=e225]: Info
          - generic [ref=e226]:
            - generic [ref=e227]: Info
            - generic [ref=e228]: "#2858D0 on #E0E8FF"
            - generic [ref=e229]: "--color-info-*"
        - listitem [ref=e230]:
          - generic [ref=e231]: Success
          - generic [ref=e232]:
            - generic [ref=e233]: Success
            - generic [ref=e234]: "#107838 on #D8F8E0"
            - generic [ref=e235]: "--color-success-*"
        - listitem [ref=e236]:
          - generic [ref=e237]: Warning
          - generic [ref=e238]:
            - generic [ref=e239]: Warning
            - generic [ref=e240]: "#985000 / #804000 on #FFF0C0"
            - generic [ref=e241]: "--color-warning-*; -subtle also --color-attention-bg"
        - listitem [ref=e242]:
          - generic [ref=e243]: Error
          - generic [ref=e244]:
            - generic [ref=e245]: Error
            - generic [ref=e246]: "#B81028 on #F8E0E0"
            - generic [ref=e247]: "--color-error-*"
    - generic [ref=e248]:
      - heading "Order status (white label and icon on every fill)" [level=3] [ref=e249]
      - generic [ref=e250]:
        - generic [ref=e251]: Received
        - generic [ref=e254]: Being made
        - generic [ref=e257]: Ready
        - generic [ref=e260]: Picked up
        - generic [ref=e263]: Canceled
      - paragraph [ref=e266]: "Same chips in grayscale: still told apart by label and icon (inbox, cup, bell, check circle, x circle), not by color."
      - generic [aria-hidden] [ref=e267]:
        - generic [ref=e268]: Received
        - generic [ref=e271]: Being made
        - generic [ref=e274]: Ready
        - generic [ref=e277]: Picked up
        - generic [ref=e280]: Canceled
      - list [ref=e283]:
        - listitem [ref=e284]:
          - generic [ref=e285]: Received
          - generic [ref=e286]:
            - generic [ref=e287]: Cobalt blue
            - generic [ref=e288]: "#2858D0"
            - generic [ref=e289]: "--color-status-received; icon inbox"
        - listitem [ref=e290]:
          - generic [ref=e291]: Being made
          - generic [ref=e292]:
            - generic [ref=e293]: Burnt orange
            - generic [ref=e294]: "#B04800"
            - generic [ref=e295]: "--color-status-being-made; icon coffee"
        - listitem [ref=e296]:
          - generic [ref=e297]: Ready
          - generic [ref=e298]:
            - generic [ref=e299]: Leaf green
            - generic [ref=e300]: "#107838"
            - generic [ref=e301]: "--color-status-ready; icon bell-ring"
        - listitem [ref=e302]:
          - generic [ref=e303]: Picked up
          - generic [ref=e304]:
            - generic [ref=e305]: Kelp
            - generic [ref=e306]: "#305858"
            - generic [ref=e307]: "--color-status-picked-up; icon circle-check"
        - listitem [ref=e308]:
          - generic [ref=e309]: Canceled
          - generic [ref=e310]:
            - generic [ref=e311]: Berry red
            - generic [ref=e312]: "#B81028"
            - generic [ref=e313]: "--color-status-cancelled; icon circle-x"
    - generic [ref=e314]:
      - heading "Button states" [level=3] [ref=e315]
      - generic [ref=e316]:
        - button "Default" [ref=e317] [cursor=pointer]
        - button "Hover" [ref=e318] [cursor=pointer]
        - button "Pressed" [ref=e319] [cursor=pointer]
        - button "Focus" [ref=e320] [cursor=pointer]
        - button "Disabled" [disabled] [ref=e321]
        - button "Secondary" [ref=e322] [cursor=pointer]
  - region "4. Contrast (WCAG 2.2 AA)" [ref=e323]:
    - heading "4. Contrast (WCAG 2.2 AA)" [level=2] [ref=e324]
    - paragraph [ref=e325]:
      - text: Computed with the WCAG 2.x relative-luminance formula (sRGB channels linearized; ratio = (L1 + 0.05) / (L2 + 0.05)) and truncated, never rounded up, to two decimals. Text needs 4.5:1; borders, focus rings, icons and fills that carry meaning need 3:1. The hand calculation has been done to five decimals of luminance; re-run it with a script before the values go into
      - code [ref=e326]: tokens.css
      - text: . Every row passes.
    - table [ref=e328]:
      - rowgroup [ref=e329]:
        - row [ref=e330]:
          - columnheader "Pair (foreground on background)" [ref=e331]
          - columnheader "Used for" [ref=e332]
          - columnheader "Ratio" [ref=e333]
          - columnheader "Needs" [ref=e334]
          - columnheader "AA" [ref=e335]
      - rowgroup [ref=e336]:
        - row [ref=e337]:
          - columnheader "Text" [ref=e338]
        - row [ref=e339]:
          - 'cell "Deep sea #082830 on Paper #FFFFFF" [ref=e340]'
          - cell "Body and headings on cards" [ref=e341]
          - cell "15.48" [ref=e342]
          - cell "4.5" [ref=e343]
          - cell "Pass" [ref=e344]
        - row [ref=e345]:
          - 'cell "Deep sea on Seafoam #E8F8F0" [ref=e346]'
          - cell "Body on the page" [ref=e347]
          - cell "14.09" [ref=e348]
          - cell "4.5" [ref=e349]
          - cell "Pass" [ref=e350]
        - row [ref=e351]:
          - 'cell "Deep sea on Mint #D8F0E8 / Splash #D0F0F0" [ref=e352]'
          - cell "Sunken areas, neutral tags / selected row" [ref=e353]
          - cell "12.93 / 12.82" [ref=e354]
          - cell "4.5" [ref=e355]
          - cell "Pass" [ref=e356]
        - row [ref=e357]:
          - 'cell "Deep sea on info tint #E0E8FF / success tint #D8F8E0" [ref=e358]'
          - cell "Info banner / success banner, Ready alert" [ref=e359]
          - cell "12.64 / 13.58" [ref=e360]
          - cell "4.5" [ref=e361]
          - cell "Pass" [ref=e362]
        - row [ref=e363]:
          - 'cell "Deep sea on warning tint #FFF0C0 / error tint #F8E0E0" [ref=e364]'
          - cell "Warning, attention card / error banner" [ref=e365]
          - cell "13.62 / 12.33" [ref=e366]
          - cell "4.5" [ref=e367]
          - cell "Pass" [ref=e368]
        - row [ref=e369]:
          - 'cell "Kelp #305858 on Paper / Seafoam" [ref=e370]'
          - cell "Hints, meta, timestamps" [ref=e371]
          - cell "7.88 / 7.17" [ref=e372]
          - cell "4.5" [ref=e373]
          - cell "Pass" [ref=e374]
        - row [ref=e375]:
          - cell "Kelp on Mint / Splash" [ref=e376]
          - cell "Neutral tag text / price on selected row" [ref=e377]
          - cell "6.59 / 6.53" [ref=e378]
          - cell "4.5" [ref=e379]
          - cell "Pass" [ref=e380]
        - row [ref=e381]:
          - 'cell "Kelp on warning tint / Fog #D0E0E0" [ref=e382]'
          - cell "Timestamp on attention card / reason on a blocked option" [ref=e383]
          - cell "6.93 / 5.79" [ref=e384]
          - cell "4.5" [ref=e385]
          - cell "Pass" [ref=e386]
        - row [ref=e387]:
          - 'cell "White on Peacock #006880 / hover #005068 / pressed #003850" [ref=e388]'
          - cell "Primary button label" [ref=e389]
          - cell "6.38 / 8.94 / 12.48" [ref=e390]
          - cell "4.5" [ref=e391]
          - cell "Pass" [ref=e392]
        - row [ref=e393]:
          - 'cell "White on Berry red #B81028 / hover #901020" [ref=e394]'
          - cell "Destructive button label" [ref=e395]
          - cell "6.68 / 9.20" [ref=e396]
          - cell "4.5" [ref=e397]
          - cell "Pass" [ref=e398]
        - row [ref=e399]:
          - cell "Peacock on Paper / Splash" [ref=e400]
          - cell "Secondary button label" [ref=e401]
          - cell "6.38 / 5.28" [ref=e402]
          - cell "4.5" [ref=e403]
          - cell "Pass" [ref=e404]
        - row [ref=e405]:
          - 'cell "Indigo #3830B8 on Paper / Seafoam / Splash" [ref=e406]'
          - cell "Inline links" [ref=e407]
          - cell "9.19 / 8.37 / 7.62" [ref=e408]
          - cell "4.5" [ref=e409]
          - cell "Pass" [ref=e410]
        - row [ref=e411]:
          - cell "White on Deep sea" [ref=e412]
          - cell "Toast, tablet top bar, reversed logo" [ref=e413]
          - cell "15.48" [ref=e414]
          - cell "4.5" [ref=e415]
          - cell "Pass" [ref=e416]
        - row [ref=e417]:
          - 'cell "Deep sea on Sunshine #FFC830 / Coral #F86048" [ref=e418]'
          - cell "Text on an accent chip / on a coral block" [ref=e419]
          - cell "9.99 / 4.98" [ref=e420]
          - cell "4.5" [ref=e421]
          - cell "Pass" [ref=e422]
        - row [ref=e423]:
          - cell "Sunshine on Deep sea" [ref=e424]
          - cell "Reversed logo, \"Brew\" pill text on dark" [ref=e425]
          - cell "9.99" [ref=e426]
          - cell "4.5" [ref=e427]
          - cell "Pass" [ref=e428]
        - row [ref=e429]:
          - 'cell "Cobalt #2858D0 on #E0E8FF / Leaf #107838 on #D8F8E0" [ref=e430]'
          - cell "Info text / success text" [ref=e431]
          - cell "5.05 / 4.89" [ref=e432]
          - cell "4.5" [ref=e433]
          - cell "Pass" [ref=e434]
        - row [ref=e435]:
          - 'cell "Warning text #804000 on #FFF0C0 / Berry red on #F8E0E0" [ref=e436]'
          - cell "Warning text / error text" [ref=e437]
          - cell "6.96 / 5.32" [ref=e438]
          - cell "4.5" [ref=e439]
          - cell "Pass" [ref=e440]
        - row [ref=e441]:
          - columnheader "UI parts (borders, rings, edges, fills)" [ref=e442]
        - row [ref=e443]:
          - 'cell "Lagoon #508080 vs Paper / Seafoam / Mint" [ref=e444]'
          - cell "Input, stepper and option edges" [ref=e445]
          - cell "4.42 / 4.03 / 3.70" [ref=e446]
          - cell "3" [ref=e447]
          - cell "Pass" [ref=e448]
        - row [ref=e449]:
          - cell "Indigo ring vs Seafoam / Paper / Mint" [ref=e450]
          - cell "Focus ring" [ref=e451]
          - cell "8.37 / 9.19 / 7.68" [ref=e452]
          - cell "3" [ref=e453]
          - cell "Pass" [ref=e454]
        - row [ref=e455]:
          - cell "Indigo ring vs Splash / warning tint" [ref=e456]
          - cell "Focus ring on a selected row / attention card" [ref=e457]
          - cell "7.62 / 8.09" [ref=e458]
          - cell "3" [ref=e459]
          - cell "Pass" [ref=e460]
        - row [ref=e461]:
          - cell "Sunshine ring vs Deep sea" [ref=e462]
          - cell "Focus ring on dark surfaces" [ref=e463]
          - cell "9.99" [ref=e464]
          - cell "3" [ref=e465]
          - cell "Pass" [ref=e466]
        - row [ref=e467]:
          - cell "Peacock fill vs Seafoam / Paper / Splash" [ref=e468]
          - cell "Primary button, secondary edge, selected border" [ref=e469]
          - cell "5.80 / 6.38 / 5.28" [ref=e470]
          - cell "3" [ref=e471]
          - cell "Pass" [ref=e472]
        - row [ref=e473]:
          - 'cell "Warning #985000 vs warning tint / Paper / Seafoam" [ref=e474]'
          - cell "Attention card edge, flag icon" [ref=e475]
          - cell "5.30 / 5.72 / 5.48" [ref=e476]
          - cell "3" [ref=e477]
          - cell "Pass" [ref=e478]
        - row [ref=e479]:
          - cell "Strong tones vs their tints" [ref=e480]
          - cell "Info 5.05; success 4.89; error 5.32 (6.68 on Paper)" [ref=e481]
          - cell "4.89 to 5.32" [ref=e482]
          - cell "3" [ref=e483]
          - cell "Pass" [ref=e484]
    - heading "Order status fills" [level=3] [ref=e485]
    - table [ref=e487]:
      - rowgroup [ref=e488]:
        - row [ref=e489]:
          - columnheader "Status (icon + label)" [ref=e490]
          - columnheader "Fill" [ref=e491]
          - columnheader "White text on fill (4.5)" [ref=e492]
          - columnheader "Fill vs Paper (3)" [ref=e493]
          - columnheader "vs Seafoam (3)" [ref=e494]
          - columnheader "vs attention tint (3)" [ref=e495]
          - columnheader "AA" [ref=e496]
      - rowgroup [ref=e497]:
        - row [ref=e498]:
          - cell "Received (inbox)" [ref=e499]
          - cell "#2858D0" [ref=e500]
          - cell "6.18" [ref=e502]
          - cell "6.18" [ref=e503]
          - cell "5.62" [ref=e504]
          - cell "5.43" [ref=e505]
          - cell "Pass" [ref=e506]
        - row [ref=e507]:
          - cell "Being made (coffee)" [ref=e508]
          - cell "#B04800" [ref=e509]
          - cell "5.56" [ref=e511]
          - cell "5.56" [ref=e512]
          - cell "5.06" [ref=e513]
          - cell "4.89" [ref=e514]
          - cell "Pass" [ref=e515]
        - row [ref=e516]:
          - cell "Ready (bell-ring)" [ref=e517]
          - cell "#107838" [ref=e518]
          - cell "5.57" [ref=e520]
          - cell "5.57" [ref=e521]
          - cell "5.07" [ref=e522]
          - cell "4.90" [ref=e523]
          - cell "Pass" [ref=e524]
        - row [ref=e525]:
          - cell "Picked up (circle-check)" [ref=e526]
          - cell "#305858" [ref=e527]
          - cell "7.88" [ref=e529]
          - cell "7.88" [ref=e530]
          - cell "7.17" [ref=e531]
          - cell "6.93" [ref=e532]
          - cell "Pass" [ref=e533]
        - row [ref=e534]:
          - cell "Canceled (circle-x)" [ref=e535]
          - cell "#B81028" [ref=e536]
          - cell "6.68" [ref=e538]
          - cell "6.68" [ref=e539]
          - cell "6.08" [ref=e540]
          - cell "5.87" [ref=e541]
          - cell "Pass" [ref=e542]
    - paragraph [ref=e543]: "Not claimed for contrast: Sunshine is 1.54:1 and Coral 3.10:1 against white, so neither is ever text, an icon or a meaningful edge on a light surface (Sunshine appears only as a fill with Deep sea text, or on Deep sea); Reef is decorative dividers only; Lagoon is for edges, not text (4.03 on Seafoam is below the 4.5 text need)."
  - region "5. Type pairing" [ref=e544]:
    - heading "5. Type pairing" [level=2] [ref=e545]
    - paragraph [ref=e546]:
      - strong [ref=e547]: "Display and headings: Fredoka"
      - text: (SIL OFL), a rounded sans with a friendly, chunky feel that matches the drawn LEVEL.
      - strong [ref=e548]: "Text and controls: Nunito"
      - text: "(SIL OFL), a rounded sans with open, sturdy letters that stays readable at 14 px. Fallback stack (what this page renders offline): headings"
      - code [ref=e549]: ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, ...
      - text: (rounded on Apple devices, plain sans elsewhere); text
      - code [ref=e550]: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif
      - text: (the design system's current stack). Sizes, weights and line heights follow the existing scale roles unchanged. Tabular figures must be confirmed in the final font files for prices, times and order numbers (rounded fonts often lack them).
    - table [ref=e552]:
      - rowgroup [ref=e553]:
        - row [ref=e554]:
          - columnheader "Role" [ref=e555]
          - columnheader "Token" [ref=e556]
          - columnheader "Phone / tablet" [ref=e557]
          - columnheader "Weight" [ref=e558]
          - columnheader "Line height" [ref=e559]
          - columnheader "Font" [ref=e560]
      - rowgroup [ref=e561]:
        - row [ref=e562]:
          - cell "Display (order number)" [ref=e563]
          - cell "--type-display-size" [ref=e564]
          - cell "32 / 40 px" [ref=e565]
          - cell "700" [ref=e566]
          - cell "1.15" [ref=e567]
          - cell "Fredoka" [ref=e568]
        - row [ref=e569]:
          - cell "Heading" [ref=e570]
          - cell "--type-heading-size" [ref=e571]
          - cell "24 / 28 px" [ref=e572]
          - cell "700" [ref=e573]
          - cell "1.25" [ref=e574]
          - cell "Fredoka" [ref=e575]
        - row [ref=e576]:
          - cell "Title" [ref=e577]
          - cell "--type-title-size" [ref=e578]
          - cell "20 / 24 px" [ref=e579]
          - cell "600" [ref=e580]
          - cell "1.25" [ref=e581]
          - cell "Fredoka" [ref=e582]
        - row [ref=e583]:
          - cell "Body" [ref=e584]
          - cell "--type-body-size" [ref=e585]
          - cell "16 / 18 px" [ref=e586]
          - cell "400" [ref=e587]
          - cell "1.5" [ref=e588]
          - cell "Nunito" [ref=e589]
        - row [ref=e590]:
          - cell "Label (buttons, badges 700)" [ref=e591]
          - cell "--type-label-size" [ref=e592]
          - cell "16 / 18 px" [ref=e593]
          - cell "600 (700)" [ref=e594]
          - cell "1.5" [ref=e595]
          - cell "Nunito" [ref=e596]
        - row [ref=e597]:
          - cell "Caption" [ref=e598]
          - cell "--type-caption-size" [ref=e599]
          - cell "14 / 16 px" [ref=e600]
          - cell "400" [ref=e601]
          - cell "1.5" [ref=e602]
          - cell "Nunito" [ref=e603]
    - generic [ref=e604]:
      - generic [ref=e605]:
        - paragraph [ref=e606]: Order 42
        - paragraph [ref=e607]: Your order is ready
        - paragraph [ref=e608]: Flat white, oat cortado
        - paragraph [ref=e609]: "Body: pick up at the counter. Prices like $4.50 and times like 7:45 AM stay in tabular figures."
        - paragraph [ref=e610]: "Caption: placed at 7:31 AM"
        - paragraph [ref=e611]:
          - 'button "Label: Pay and place order" [ref=e612] [cursor=pointer]'
      - generic [ref=e613]:
        - paragraph [ref=e614]: Order 42
        - paragraph [ref=e615]: Received
        - paragraph [ref=e616]: Maya
        - paragraph [ref=e617]: "Body (tablet 18 px): 1 x Flat white, 1 x Oat cortado"
        - paragraph [ref=e618]: "Caption (tablet 16 px): pickup 7:45 AM"
        - paragraph [ref=e619]:
          - button "Start making" [ref=e620] [cursor=pointer]
  - region "6. Mockups" [ref=e621]:
    - heading "6. Mockups" [level=2] [ref=e622]
    - paragraph [ref=e623]: "Built only from the variables at the top of this file. Copy: button and status words are the glossary's (\"Pay and place order\", \"Start making\", \"Mark ready\", \"Ready\", \"Check this order\", \"Got it\", \"Back online.\"); everything else is sample."
    - heading "Customer phone, 390 px wide" [level=3] [ref=e624]
    - generic [ref=e625]:
      - figure "Menu card, unavailable item tag, cart and the primary button." [ref=e626]:
        - generic [ref=e628]:
          - generic [ref=e629]:
            - img "LEVEL Brew" [ref=e630]
            - button "Cart, 2 items" [ref=e632] [cursor=pointer]:
              - generic [ref=e635]: "2"
          - generic [ref=e636]:
            - heading "Menu" [level=4] [ref=e637]
            - article [ref=e638]:
              - img "Flat white photo placeholder" [ref=e639]
              - generic [ref=e642]:
                - heading "Flat white" [level=5] [ref=e643]
                - paragraph [ref=e644]: Double shot, steamed milk.
                - paragraph [ref=e645]: $4.50
              - button "Add" [ref=e646] [cursor=pointer]
            - article [ref=e647]:
              - img "Cold brew photo placeholder" [ref=e648]
              - generic [ref=e651]:
                - generic [ref=e652]:
                  - heading "Cold brew" [level=5] [ref=e653]
                  - paragraph [ref=e654]: $5.00
                - generic [ref=e655]: Unavailable
            - region "Your cart" [ref=e658]:
              - heading "Your cart" [level=4] [ref=e659]
              - list [ref=e660]:
                - listitem [ref=e661]:
                  - generic [ref=e662]: 1 x Flat white
                  - generic [ref=e663]: $4.50
                - listitem [ref=e664]:
                  - generic [ref=e665]: 1 x Oat cortado
                  - generic [ref=e666]: $4.75
              - separator [ref=e667]
              - paragraph [ref=e668]:
                - generic [ref=e669]: Total
                - generic [ref=e670]: $9.25
              - paragraph [ref=e671]: Pickup at 7:45 AM
              - button "Pay and place order" [ref=e672] [cursor=pointer]
      - figure "Order page with the status Ready (label and icon, not color alone)." [ref=e674]:
        - generic [ref=e676]:
          - img "LEVEL Brew" [ref=e678]
          - generic [ref=e680]:
            - heading "Order 42" [level=4] [ref=e681]
            - status [ref=e682]:
              - generic [ref=e685]:
                - generic [ref=e686]: Ready
                - paragraph [ref=e689]: Your order is ready. Pick it up at the counter.
                - paragraph [ref=e690]: Marked ready at 7:41 AM
            - region "Order details" [ref=e691]:
              - heading "Your order" [level=5] [ref=e692]
              - list [ref=e693]:
                - listitem [ref=e694]:
                  - generic [ref=e695]: 1 x Flat white
                  - generic [ref=e696]: $4.50
                - listitem [ref=e697]:
                  - generic [ref=e698]: 1 x Oat cortado
                  - generic [ref=e699]: $4.75
              - separator [ref=e700]
              - paragraph [ref=e701]:
                - generic [ref=e702]: Pickup
                - generic [ref=e703]: 7:45 AM
            - generic [ref=e704]:
              - paragraph [ref=e705]: Selected option row (shows the selected tokens)
              - paragraph [ref=e706]: Oat milk +$0.50
            - button "Back to menu" [ref=e707] [cursor=pointer]
    - heading "Barista counter tablet, 1194 x 834 landscape" [level=3] [ref=e709]
    - region "Tablet mockup, scrolls sideways on small screens" [ref=e710]:
      - generic [ref=e712]:
        - generic [ref=e713]:
          - img "LEVEL Brew" [ref=e714]
          - generic [ref=e716]: 7:42 AM
        - generic [ref=e717]:
          - status [ref=e718]:
            - paragraph [ref=e722]: Back online.
          - generic [ref=e723]:
            - region "Received" [ref=e724]:
              - heading "Received 2" [level=4] [ref=e725]:
                - text: Received
                - generic [ref=e726]: "2"
              - generic [ref=e727]:
                - article [ref=e728]:
                  - generic [ref=e729]:
                    - generic [ref=e730]: Order 42
                    - generic [ref=e731]: Received
                  - paragraph [ref=e734]: Maya
                  - list [ref=e735]:
                    - listitem [ref=e736]: 1 x Flat white
                    - listitem [ref=e737]: 1 x Oat cortado
                  - paragraph [ref=e738]: Pickup 7:45 AM
                  - button "Start making" [ref=e739] [cursor=pointer]
                - article [ref=e740]:
                  - generic [ref=e741]:
                    - generic [ref=e742]: Order 43
                    - generic [ref=e743]: Received
                  - paragraph [ref=e746]: Priya
                  - paragraph [ref=e747]:
                    - generic [ref=e748]: Check this order
                  - button "Got it" [ref=e751] [cursor=pointer]
            - region "Being made" [ref=e752]:
              - heading "Being made 1" [level=4] [ref=e753]:
                - text: Being made
                - generic [ref=e754]: "1"
              - article [ref=e756]:
                - generic [ref=e757]:
                  - generic [ref=e758]: Order 41
                  - generic [ref=e759]: Being made
                - paragraph [ref=e762]: Jordan
                - list [ref=e763]:
                  - listitem [ref=e764]: 1 x Cortado
                  - listitem [ref=e765]: 1 x Almond croissant
                - paragraph [ref=e766]: Started 7:36 AM
                - button "Mark ready" [ref=e767] [cursor=pointer]
            - region "Ready" [ref=e768]:
              - heading "Ready 1" [level=4] [ref=e769]:
                - text: Ready
                - generic [ref=e770]: "1"
              - article [ref=e772]:
                - generic [ref=e773]:
                  - generic [ref=e774]: Order 40
                  - generic [ref=e775]: Ready
                - paragraph [ref=e778]: Sam
                - list [ref=e779]:
                  - listitem [ref=e780]: 2 x Cold brew
                - paragraph [ref=e781]: Ready 7:38 AM
                - button "Mark picked up" [ref=e782] [cursor=pointer]
  - region "7. Voice and tone (sample copy, US English; UX owns final wording)" [ref=e783]:
    - heading "7. Voice and tone (sample copy, US English; UX owns final wording)" [level=2] [ref=e784]
    - paragraph [ref=e785]:
      - strong [ref=e786]: Friendly, upbeat and quick.
      - text: "Contractions, second person, a little humor, at most one exclamation mark per message and none for problems or money. Tagline idea: \"Level up your morning.\""
    - generic [ref=e787]:
      - blockquote [ref=e788]:
        - generic [ref=e789]: Ready push, title
        - text: Ding! Order 42 is ready
      - blockquote [ref=e790]:
        - generic [ref=e791]: Ready push, body
        - text: Your drink's up. Come grab it while it's hot.
      - blockquote [ref=e792]:
        - generic [ref=e793]: Closed message
        - text: We're all done for today. Ordering ahead opens again at 7:00 AM, and your cart's saved.
      - blockquote [ref=e794]:
        - generic [ref=e795]: Empty state (cart)
        - text: "Your cart's empty. Let's fix that: pick a drink!"
  - region "8. Dos and don'ts" [ref=e796]:
    - heading "8. Dos and don'ts" [level=2] [ref=e797]
    - generic [ref=e798]:
      - generic [ref=e799]:
        - heading "Do" [level=3] [ref=e800]
        - list [ref=e801]:
          - listitem [ref=e802]: Keep Peacock for actions and Deep sea for text; let Sunshine be the treat.
          - listitem [ref=e803]: Put Sunshine only behind Deep sea text, or on Deep sea.
          - listitem [ref=e804]: Use big color blocks and the rounded shapes on signs, cups and stickers.
          - listitem [ref=e805]: Pair every status color with its icon and label; keep Ready green, not Peacock.
          - listitem [ref=e806]: "Keep the \"Step up\" idea light: one rising word, not rising everything."
      - generic [ref=e807]:
        - heading "Don't" [level=3] [ref=e808]
        - list [ref=e809]:
          - listitem [ref=e810]: Don't set white text on Sunshine (1.54:1) or Coral (3.10:1).
          - listitem [ref=e811]: Don't use Coral or Sunshine for icons, edges or text on white; they are decoration.
          - listitem [ref=e812]: Don't use the rounded display font for prices, times or body text.
          - listitem [ref=e813]: Don't use the stepped logo as a progress indicator or in a row of status chips.
          - listitem [ref=e814]: Don't put exclamation marks on errors, refunds or "closed" messages.
  - paragraph [ref=e815]:
    - link "Back to the overview and comparison" [ref=e816] [cursor=pointer]:
      - /url: index.html
```

# Test source

```ts
  306 |       for (const s of samples) {
  307 |         const bg = s.bg;
  308 |         const fg: RGB = [s.fg[0] * s.fg[3] + bg[0] * (1 - s.fg[3]), s.fg[1] * s.fg[3] + bg[1] * (1 - s.fg[3]), s.fg[2] * s.fg[3] + bg[2] * (1 - s.fg[3])];
  309 |         const large = s.size >= 24 || (s.size >= 18.66 && s.weight >= 700);
  310 |         const need = large ? 3 : 4.5;
  311 |         const key = [toHex(fg), toHex(bg), need, s.inDevice].join('|');
  312 |         const ex = uniq.get(key);
  313 |         if (ex) ex.n++;
  314 |         else uniq.set(key, { s, n: 1, ratio: ratioRgb(fg, bg), need, fgHex: toHex(fg), bgHex: toHex(bg) });
  315 |       }
  316 |       const textRows = [...uniq.values()].sort((a, c) => a.ratio - c.ratio);
  317 |       const textFails = textRows.filter((r) => r.ratio < r.need);
  318 | 
  319 |       // 4. focus ring as drawn
  320 |       const focus: { el: string; ring: string; width: number; offset: number; bgHex: string; ratio: number; ok: boolean }[] = [];
  321 |       const seen = new Set<number>();
  322 |       for (let i = 0; i < 120; i++) {
  323 |         await page.keyboard.press('Tab');
  324 |         const f = await page.evaluate(() => {
  325 |           const el = document.activeElement as HTMLElement | null;
  326 |           if (!el || el === document.body) return null;
  327 |           const cs = getComputedStyle(el);
  328 |           const parse = (s: string) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  329 |           let cur: [number, number, number] = [255, 255, 255];
  330 |           const layers: any[] = [];
  331 |           for (let n: Element | null = el.parentElement; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
  332 |           for (const l of layers.reverse()) cur = [l.r * l.a + cur[0] * (1 - l.a), l.g * l.a + cur[1] * (1 - l.a), l.b * l.a + cur[2] * (1 - l.a)];
  333 |           const oc = parse(cs.outlineColor);
  334 |           return {
  335 |             idx: [...document.querySelectorAll('*')].indexOf(el),
  336 |             el: `${el.tagName.toLowerCase()}${el.classList.length ? '.' + [...el.classList].join('.') : ''} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 24)}"`,
  337 |             style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset),
  338 |             oc: oc ? [oc.r, oc.g, oc.b] : null, bg: cur,
  339 |           };
  340 |         });
  341 |         if (!f) continue;
  342 |         if (seen.has(f.idx)) break;
  343 |         seen.add(f.idx);
  344 |         if (f.style === 'none' || !f.oc) { focus.push({ el: f.el, ring: 'none', width: 0, offset: 0, bgHex: toHex(f.bg as RGB), ratio: 0, ok: false }); continue; }
  345 |         const r = ratioRgb(f.oc as RGB, f.bg as RGB);
  346 |         focus.push({ el: f.el, ring: toHex(f.oc as RGB), width: f.width, offset: f.offset, bgHex: toHex(f.bg as RGB), ratio: r, ok: r >= 3 && f.width >= 2 });
  347 |       }
  348 |       const focusFails = focus.filter((f) => !f.ok);
  349 | 
  350 |       // Logo ink vs its tile background (informational: logotypes are exempt from 1.4.3)
  351 |       const logo = await page.evaluate(() =>
  352 |         [...document.querySelectorAll('.logo-card .lv')].map((lv, i) => {
  353 |           const cs = getComputedStyle(lv);
  354 |           return { i, bg: cs.backgroundColor, ink: cs.getPropertyValue('--lg-ink').trim(), accent: cs.getPropertyValue('--lg-accent').trim(), cls: lv.className };
  355 |         }),
  356 |       );
  357 | 
  358 |       // 5. meaningful icons (svg.ic: stroke = currentColor) vs the background behind them (WCAG 1.4.11, 3:1)
  359 |       const iconRaw = await page.evaluate(() => {
  360 |         const parse = (s: string) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  361 |         const out: any[] = [];
  362 |         for (const s of document.querySelectorAll('svg.ic')) {
  363 |           if (s.closest('.gray')) continue;
  364 |           const r = s.getBoundingClientRect();
  365 |           if (r.width === 0) continue;
  366 |           const fg = parse(getComputedStyle(s).color)!;
  367 |           let cur: [number, number, number] = [255, 255, 255];
  368 |           const layers: any[] = [];
  369 |           for (let n: Element | null = s.parentElement; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
  370 |           for (const l of layers.reverse()) cur = [l.r * l.a + cur[0] * (1 - l.a), l.g * l.a + cur[1] * (1 - l.a), l.b * l.a + cur[2] * (1 - l.a)];
  371 |           const p = s.parentElement!;
  372 |           out.push({ fg: [fg.r, fg.g, fg.b], bg: cur, where: `${p.tagName.toLowerCase()}${p.classList.length ? '.' + [...p.classList].join('.') : ''} "${(p.textContent ?? '').trim().slice(0, 20)}"` });
  373 |         }
  374 |         return out;
  375 |       });
  376 |       const icons = iconRaw.map((i) => ({ ...i, ratio: ratioRgb(i.fg as RGB, i.bg as RGB), fgHex: toHex(i.fg as RGB), bgHex: toHex(i.bg as RGB) }));
  377 |       const iconFails = icons.filter((i) => i.ratio < 3);
  378 | 
  379 |       // ---- write the evidence ----
  380 |       ensureDir(contrastDir);
  381 |       const L: string[] = [];
  382 |       L.push(`# ${b.name}: contrast recomputed by script`, '', `Source file: docs/brand/level-brew/${b.file}. Formula: WCAG 2.x relative luminance, ratio = (L1+0.05)/(L2+0.05), exact (untruncated). Tolerance for UI's truncated numbers: ${TOL}.`, '');
  383 |       L.push('## Tokens read from :root', '', '| role | value |', '| --- | --- |', ...PROPS.map((p) => `| --color-${p} | ${tk[p]} |`), '');
  384 |       L.push(`## 1. Numbers printed on the board vs exact (${claims.length} numbers; ${claimFlags.length} flagged)`, '');
  385 |       L.push('| table | row | printed | closest computed pair | exact | exact minus printed | needs | board says | result |', '| --- | --- | ---: | --- | ---: | ---: | ---: | --- | --- |');
  386 |       for (const c of claims) L.push(`| ${c.table} | ${c.row.replace(/\|/g, '/')} | ${c.printed.toFixed(2)} | ${c.best} | ${c.exact.toFixed(3)} | ${c.diff.toFixed(3)} | ${c.needs} | ${c.aaSays} | ${c.verdict} |`);
  387 |       L.push('', `Rows the script could not resolve to two or more colours: ${unparsed.length ? unparsed.map((u) => `"${u}"`).join('; ') : 'none'}`, '');
  388 |       L.push(`## 2. Role audit from :root (${role.length} pairs; ${roleFails.length} below need)`, '', '| foreground | fg hex | background | bg hex | use | exact | needs | result |', '| --- | --- | --- | --- | --- | ---: | ---: | --- |');
  389 |       for (const r of role) L.push(`| ${r.fg} | ${r.fgHex} | ${r.bg} | ${r.bgHex} | ${r.use} | ${r.ratio.toFixed(3)} | ${r.need} | ${r.ok ? 'ok' : 'BELOW NEED'} |`);
  390 |       L.push('', `## 3. Computed text colour vs effective background (${samples.length} text elements, ${uniq.size} unique combinations; ${textFails.length} below need)`, '');
  391 |       L.push('Large text (>= 24 px, or >= 18.66 px and bold) needs 3, other text 4.5. Disabled controls, svg text (logos) and the grayscale duplicate are skipped.', '', '| where | fg | bg | font px / weight | exact | needs | count | example | result |', '| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |');
  392 |       for (const r of textRows) L.push(`| ${r.s.inDevice ? 'mockup/sample' : 'board chrome'} | ${r.fgHex} | ${r.bgHex} | ${r.s.size} / ${r.s.weight} | ${r.ratio.toFixed(3)} | ${r.need} | ${r.n} | "${r.s.text.replace(/\|/g, '/')}" (${r.s.path}) | ${r.ratio >= r.need ? 'ok' : 'BELOW NEED'} |`);
  393 |       L.push('', `## 4. Focus ring as drawn when tabbing (${focus.length} stops; ${focusFails.length} fail)`, '', 'Ring colour vs the background of the element\'s parent (the ring sits outside the control). Needs 3 and a width of at least 2 px.', '', '| element | ring | width / offset | parent bg | exact | result |', '| --- | --- | --- | --- | ---: | --- |');
  394 |       for (const f of focus) L.push(`| ${f.el.replace(/\|/g, '/')} | ${f.ring} | ${f.width} / ${f.offset} | ${f.bgHex} | ${f.ratio.toFixed(3)} | ${f.ok ? 'ok' : 'FAIL'} |`);
  395 |       L.push('', `## 5. Icons (svg.ic) stroke colour vs the background behind them (${icons.length} icons; ${iconFails.length} below 3:1)`, '', '| icon in | stroke | behind | exact | result |', '| --- | --- | --- | ---: | --- |');
  396 |       for (const i of icons) L.push(`| ${i.where.replace(/\|/g, '/')} | ${i.fgHex} | ${i.bgHex} | ${i.ratio.toFixed(3)} | ${i.ratio >= 3 ? 'ok' : 'BELOW 3:1'} |`);
  397 |       L.push('', '## 6. Logo tile backgrounds (informational)', '', '```json', JSON.stringify(logo, null, 1), '```');
  398 |       writeFileSync(join(contrastDir, `${b.key}-contrast.md`), L.join('\n') + '\n');
  399 |       writeFileSync(join(contrastDir, `${b.key}-contrast.json`), JSON.stringify({ tk, claims, unparsed, role, textRows: textRows.map((r) => ({ ...r.s, ratio: r.ratio, need: r.need, n: r.n, fgHex: r.fgHex, bgHex: r.bgHex })), focus, logo }, null, 1));
  400 | 
  401 |       // ---- assertions ----
  402 |       expect.soft(claimFlags.map((c) => `${c.verdict}: ${c.row} printed ${c.printed} exact ${c.exact.toFixed(3)} (${c.best})`), 'printed numbers that differ by > 0.02 or fail AA').toEqual([]);
  403 |       expect.soft(unparsed, 'table rows the script could not resolve').toEqual([]);
  404 |       expect.soft(roleFails.map((r) => `${r.fg} on ${r.bg} (${r.use}): ${r.ratio.toFixed(3)} < ${r.need}`), 'role pairs below AA').toEqual([]);
  405 |       expect.soft(textFails.map((r) => `${r.fgHex} on ${r.bgHex} ${r.s.size}px "${r.s.text}" ${r.ratio.toFixed(2)} < ${r.need} (${r.s.path})`), 'rendered text below AA').toEqual([]);
> 406 |       expect.soft(iconFails.map((i) => `${i.where}: icon ${i.fgHex} on ${i.bgHex} = ${i.ratio.toFixed(2)}`), 'icons below 3:1 against their background (WCAG 1.4.11)').toEqual([]);
      |                                                                                                                                                                        ^ Error: icons below 3:1 against their background (WCAG 1.4.11)
  407 |       expect.soft(focusFails.map((f) => `${f.el} ring ${f.ring} ${f.width}px on ${f.bgHex}: ${f.ratio.toFixed(2)}`), 'focus rings below 3:1 or missing').toEqual([]);
  408 |     });
  409 |   }
  410 | });
  411 | 
```