# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/boards.spec.ts >> Direction C Sunshine (design) >> page basics, headings and landmarks
- Location: level-brew-brand/boards.spec.ts:53:5

# Error details

```
Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - paragraph [ref=e3]:
    - link "LEVEL Brew brand directions" [ref=e4] [cursor=pointer]:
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
  1   | import { test, expect, type Page } from '@playwright/test';
  2   | import { existsSync } from 'node:fs';
  3   | import { join } from 'node:path';
  4   | import {
  5   |   trackExternalRequests,
  6   |   expectNoAxeViolations,
  7   |   expectNoHorizontalScroll,
  8   |   expectTargetSizes,
  9   |   expectVisibleFocus,
  10  |   VIEWPORTS,
  11  | } from '../lib/checks';
  12  | import { PAGES, BOARDS, brandUrl, brandDir, shotsDir, ensureDir } from './helpers';
  13  | 
  14  | // Source: the brief given to QA for the LEVEL Brew brand boards (no docs/ux doc exists for the rebrand):
  15  | //  - docs/reviews/level-brew-brand/01-ui-brand-directions.md (what UI claims: offline, self-contained,
  16  | //    390 px phone and 1194 x 834 tablet mockups, logos + app icon, WCAG 2.2 AA)
  17  | //  - docs/design-system/README.md (44 px targets, focus ring), WCAG 2.2 AA
  18  | // These are design boards, not apps. Opened from disk (file://), at 1280 px wide.
  19  | 
  20  | const DESKTOP = VIEWPORTS.desktop;
  21  | 
  22  | async function openBoard(page: Page, file: string) {
  23  |   const external = await trackExternalRequests(page);
  24  |   const requests: string[] = [];
  25  |   const consoleErrors: string[] = [];
  26  |   page.on('request', (r) => requests.push(r.url()));
  27  |   page.on('console', (m) => {
  28  |     if (m.type() === 'error') consoleErrors.push(m.text());
  29  |   });
  30  |   page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
  31  |   await page.setViewportSize(DESKTOP);
  32  |   await page.goto(brandUrl(file));
  33  |   await page.waitForLoadState('load');
  34  |   return { external, requests, consoleErrors };
  35  | }
  36  | 
  37  | for (const p of PAGES) {
  38  |   test.describe(`${p.name} (design)`, () => {
  39  |     test('loads offline: no network, no console or page errors, files only from the brand folder', async ({ page }) => {
  40  |       const { external, requests, consoleErrors } = await openBoard(page, p.file);
  41  |       expect.soft(external, 'requests that leave the machine').toEqual([]);
  42  |       expect.soft(consoleErrors, 'console errors / page errors').toEqual([]);
  43  |       const outside = requests.filter(
  44  |         (u) => u.startsWith('file:') && !decodeURIComponent(u).includes('/docs/brand/level-brew/'),
  45  |       );
  46  |       expect.soft(outside, 'file requests outside docs/brand/level-brew').toEqual([]);
  47  |       // (cssRules is blocked on file://, so prove brand.css applied by one of its rules taking effect.)
  48  |       expect.soft(requests.some((u) => u.endsWith('/brand.css')), 'brand.css was requested').toBe(true);
  49  |       const applied = await page.evaluate(() => getComputedStyle(document.querySelector('.page, body')!).maxWidth);
  50  |       expect.soft(applied, 'brand.css applied (.page max-width)').toBe('1280px');
  51  |     });
  52  | 
  53  |     test('page basics, headings and landmarks', async ({ page }) => {
  54  |       await openBoard(page, p.file);
  55  |       const info = await page.evaluate(() => {
  56  |         const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => ({
  57  |           level: Number(h.tagName[1]),
  58  |           text: (h.textContent ?? '').trim().slice(0, 50),
  59  |         }));
  60  |         const skips: string[] = [];
  61  |         let prev = 0;
  62  |         for (const h of heads) {
  63  |           if (prev && h.level > prev + 1) skips.push(`h${prev} -> h${h.level} "${h.text}"`);
  64  |           prev = h.level;
  65  |         }
  66  |         return {
  67  |           lang: document.documentElement.lang,
  68  |           title: document.title,
  69  |           h1: heads.filter((h) => h.level === 1).length,
  70  |           skips,
  71  |           main: document.querySelectorAll('main, [role=main]').length,
  72  |           nav: document.querySelectorAll('nav, [role=navigation]').length,
  73  |           header: document.querySelectorAll('header').length,
  74  |           footer: document.querySelectorAll('footer').length,
  75  |           unlabelledSections: [...document.querySelectorAll('section')].filter((s) => !s.getAttribute('aria-labelledby') && !s.getAttribute('aria-label')).length,
  76  |         };
  77  |       });
  78  |       expect.soft(info.lang, 'html lang (WCAG 3.1.1)').toMatch(/^en/);
  79  |       expect.soft(info.title.length, 'title (WCAG 2.4.2)').toBeGreaterThan(5);
  80  |       expect.soft(info.h1, 'exactly one h1').toBe(1);
  81  |       expect.soft(info.skips, 'heading levels skipped (WCAG 1.3.1)').toEqual([]);
> 82  |       expect.soft(info.main, 'page has one <main> landmark (WCAG 1.3.1 / 2.4.1)').toBe(1);
      |                                                                                   ^ Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)
  83  |       expect.soft(info.unlabelledSections, 'sections without an accessible name').toBe(0);
  84  |       test.info().annotations.push({ type: 'landmarks', description: JSON.stringify(info) });
  85  |     });
  86  | 
  87  |     test('no horizontal overflow at 1280 px', async ({ page }) => {
  88  |       await openBoard(page, p.file);
  89  |       await expectNoHorizontalScroll(page);
  90  |     });
  91  | 
  92  |     test('axe WCAG 2.2 AA scan', async ({ page }, testInfo) => {
  93  |       await openBoard(page, p.file);
  94  |       await expectNoAxeViolations(page, testInfo);
  95  |     });
  96  | 
  97  |     test('target sizes (24 px WCAG, 44 px design system)', async ({ page }) => {
  98  |       await openBoard(page, p.file);
  99  |       await expectTargetSizes(page);
  100 |     });
  101 | 
  102 |     test('keyboard focus is visible on every stop', async ({ page }) => {
  103 |       await openBoard(page, p.file);
  104 |       await expectVisibleFocus(page, 120);
  105 |     });
  106 | 
  107 |     test('reflow at 320 px (informational: boards are desktop documents)', async ({ page }) => {
  108 |       await openBoard(page, p.file);
  109 |       await page.setViewportSize(VIEWPORTS.narrow);
  110 |       await expectNoHorizontalScroll(page);
  111 |     });
  112 | 
  113 |     test('full-page screenshot is saved', async ({ page }) => {
  114 |       await openBoard(page, p.file);
  115 |       ensureDir(shotsDir);
  116 |       await page.screenshot({
  117 |         path: join(shotsDir, `${p.key}-fullpage.jpg`),
  118 |         fullPage: true,
  119 |         type: 'jpeg',
  120 |         quality: 55,
  121 |       });
  122 |     });
  123 |   });
  124 | }
  125 | 
  126 | test.describe('Index links (design)', () => {
  127 |   test('index links the three boards, the targets exist, and each board links back', async ({ page }) => {
  128 |     await openBoard(page, 'index.html');
  129 |     const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href') ?? ''));
  130 |     for (const b of BOARDS) {
  131 |       expect.soft(hrefs, `index links ${b.file}`).toContain(b.file);
  132 |       expect.soft(existsSync(join(brandDir, b.file)), `${b.file} exists`).toBe(true);
  133 |     }
  134 |     const local = hrefs.filter((h) => !/^(https?:|mailto:|#)/.test(h));
  135 |     for (const h of local) expect.soft(existsSync(join(brandDir, h.split('#')[0])), `link target ${h} exists`).toBe(true);
  136 |     for (const b of BOARDS) {
  137 |       await page.goto(brandUrl(b.file));
  138 |       const back = await page.locator('a[href="index.html"]').count();
  139 |       expect.soft(back, `${b.file} links back to index.html`).toBeGreaterThan(0);
  140 |     }
  141 |     // Follow the links with a click, as a user would.
  142 |     await page.goto(brandUrl('index.html'));
  143 |     for (const b of BOARDS) {
  144 |       await page.locator(`a[href="${b.file}"]`).first().click();
  145 |       await expect.soft(page.locator('h1')).toContainText('Direction');
  146 |       expect.soft(page.url()).toContain(b.file);
  147 |       await page.goBack();
  148 |     }
  149 |   });
  150 | });
  151 | 
  152 | for (const b of BOARDS) {
  153 |   test.describe(`${b.name} mockups, logos and icons (design)`, () => {
  154 |     test('phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped', async ({ page }) => {
  155 |       await openBoard(page, b.file);
  156 |       const frames = await page.evaluate(() =>
  157 |         [...document.querySelectorAll('.frame > .device')].map((d) => {
  158 |           const el = d as HTMLElement;
  159 |           const r = el.getBoundingClientRect();
  160 |           return {
  161 |             kind: el.classList.contains('device-tablet') ? 'tablet' : 'phone',
  162 |             w: Math.round(r.width * 100) / 100,
  163 |             h: Math.round(r.height * 100) / 100,
  164 |             scrollW: el.scrollWidth,
  165 |             clientW: el.clientWidth,
  166 |             scrollH: el.scrollHeight,
  167 |             clientH: el.clientHeight,
  168 |           };
  169 |         }),
  170 |       );
  171 |       const phones = frames.filter((f) => f.kind === 'phone');
  172 |       const tablets = frames.filter((f) => f.kind === 'tablet');
  173 |       expect.soft(phones.length, 'phone frames').toBe(2);
  174 |       expect.soft(tablets.length, 'tablet frames').toBe(1);
  175 |       for (const f of phones) {
  176 |         expect.soft(f.w, 'phone frame width').toBe(390);
  177 |         expect.soft(f.scrollW, 'phone content wider than frame').toBeLessThanOrEqual(f.clientW);
  178 |       }
  179 |       for (const f of tablets) {
  180 |         expect.soft(f.w, 'tablet frame width').toBe(1194);
  181 |         expect.soft(f.h, 'tablet frame height').toBe(834);
  182 |         expect.soft(f.scrollW, 'tablet content wider than frame').toBeLessThanOrEqual(f.clientW);
```