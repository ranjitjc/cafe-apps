# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/contrast.spec.ts >> Contrast by script (design) >> Direction A Roast: recompute every ratio
- Location: level-brew-brand/contrast.spec.ts:280:5

# Error details

```
Error: printed numbers that differ by > 0.02 or fail AA

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 10

- Array []
+ Array [
+   "DIFF>0.02: White on Roast #784018 / hover #603010 / pressed #482008 printed 8.25 exact 1.713 (#784018 #784018 / #482008 #482008)",
+   "DIFF>0.02: White on Roast #784018 / hover #603010 / pressed #482008 printed 10.89 exact 1.713 (#784018 #784018 / #482008 #482008)",
+   "DIFF>0.02: White on Roast #784018 / hover #603010 / pressed #482008 printed 14.13 exact 1.713 (#784018 #784018 / #482008 #482008)",
+   "DIFF>0.02: White on Cherry #B00030 / hover #880028 printed 7.26 exact 1.390 (#B00030 #B00030 / #880028 #880028)",
+   "DIFF>0.02: White on Cherry #B00030 / hover #880028 printed 10.1 exact 1.390 (#B00030 #B00030 / #880028 #880028)",
+   "DIFF>0.02: Slate #305890 / Moss #307028 on their tints (lowest of info/success/error strong on tint) printed 5.8 exact 5.173 (computed 5.803 / 5.173 / 5.762)",
+   "DIFF>0.02: Slate #305890 / Moss #307028 on their tints (highest of info/success/error strong on tint) printed 5.17 exact 5.803 (computed 5.803 / 5.173 / 5.762)",
+   "DIFF>0.02: Warning text #804000 on #F8E8B8 / Cherry on #F8E0D8 printed 5.76 exact 6.278 (#804000 #804000 / #F8E0D8 #F8E0D8)",
+ ]
```

```
Error: table rows the script could not resolve

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "Espresso on Oat #F8F0E0 (colours found: #F8F0E0)",
+ ]
```

```
Error: role pairs below AA

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "text-link on selected-bg (link on selected row): 4.351 < 4.5",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - paragraph [ref=e3]:
    - link "LEVEL Brew brand directions" [active] [ref=e4] [cursor=pointer]:
      - /url: index.html
    - text: "/ Direction A: Roast"
  - banner [ref=e5]:
    - 'heading "Direction A: Roast" [level=1] [ref=e6]'
    - paragraph [ref=e7]: Warm and craft. Earthy roasted tones, soft shapes, a serif with character. It should feel like a neighborhood roaster that takes the work seriously and the customer gently.
    - generic [ref=e8]:
      - term [ref=e9]: Feature
      - definition [ref=e10]: LEVEL Brew rebrand (brand look; not applied to the apps)
      - term [ref=e11]: Board
      - definition [ref=e12]: "Direction A of three: logo concepts, app icon, palette, contrast, type, mockups, voice, dos and don'ts"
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
        - text: (Crema gold, decorative only) and
        - code [ref=e28]: "--font-family-display"
        - text: (heading font). Shape values for the existing
        - code [ref=e29]: "--radius-*"
        - text: roles are rounder than today.
  - region "1. Wordmark and logo concepts" [ref=e30]:
    - heading "1. Wordmark and logo concepts" [level=2] [ref=e31]
    - paragraph [ref=e32]:
      - text: "\"LEVEL\" is drawn from strokes (every letter is a straight line, so it survives any size and any renderer). \"Brew\" is set in the display font; final artwork must outline the real font. Each concept is shown full color, one color and reversed."
      - strong [ref=e33]: "Minimum size:"
      - text: "A1 96 px / 25 mm wide, A2 112 px / 30 mm, the stamp A3 64 px / 18 mm. Below that use the app icon mark. Clear space: the height of the letter \"E\" on all sides."
    - generic [ref=e34]:
      - article [ref=e35]:
        - heading "A1. Crema line" [level=3] [ref=e36]
        - paragraph [ref=e37]: Soft rounded LEVEL over a flat gold line (the level of a perfect pour) and an italic Brew.
        - generic [ref=e38]:
          - generic [ref=e39]:
            - generic [ref=e40]: Full color
            - img "LEVEL Brew logo A1, full color" [ref=e41]
            - img "LEVEL Brew logo A1 at minimum size, 96 pixels" [ref=e43]
            - generic [ref=e45]: Minimum size, 96 px wide
          - generic [ref=e46]:
            - generic [ref=e47]: One color
            - img "LEVEL Brew logo A1, one color" [ref=e48]
          - generic [ref=e50]:
            - generic [ref=e51]: Reversed
            - img "LEVEL Brew logo A1, reversed" [ref=e52]
      - article [ref=e54]:
        - heading "A2. Cup level" [level=3] [ref=e55]
        - paragraph [ref=e56]: A cup with its liquid line drawn flat, beside the wordmark. Works as a horizontal lockup for headers.
        - generic [ref=e57]:
          - generic [ref=e58]:
            - generic [ref=e59]: Full color
            - img "LEVEL Brew logo A2, full color" [ref=e60]
            - img "LEVEL Brew logo A2 at minimum size, 112 pixels" [ref=e62]
            - generic [ref=e64]: Minimum size, 112 px wide
          - generic [ref=e65]:
            - generic [ref=e66]: One color
            - img "LEVEL Brew logo A2, one color" [ref=e67]
          - generic [ref=e69]:
            - generic [ref=e70]: Reversed
            - img "LEVEL Brew logo A2, reversed" [ref=e71]
      - article [ref=e73]:
        - heading "A3. Stamp" [level=3] [ref=e74]
        - paragraph [ref=e75]: A round seal for cups, bags, stickers and the counter. Pairs with A1 or A2 on packaging.
        - generic [ref=e76]:
          - generic [ref=e77]:
            - generic [ref=e78]: Full color
            - img "LEVEL Brew stamp A3, full color" [ref=e79]
            - img "LEVEL Brew stamp A3 at minimum size, 64 pixels" [ref=e81]
            - generic [ref=e83]: Minimum size, 64 px wide
          - generic [ref=e84]:
            - generic [ref=e85]: One color
            - img "LEVEL Brew stamp A3, one color" [ref=e86]
          - generic [ref=e88]:
            - generic [ref=e89]: Reversed
            - img "LEVEL Brew stamp A3, reversed" [ref=e90]
  - region "2. App icon concept (Home Screen and favicon)" [ref=e92]:
    - heading "2. App icon concept (Home Screen and favicon)" [level=2] [ref=e93]
    - paragraph [ref=e94]: Cream cup and steam on Espresso, with the gold level line. Art is a full-bleed square (the phone applies its own corner mask). The favicon is a simpler, bolder drawing so it holds at 16 px.
    - generic [ref=e95]:
      - figure [ref=e96]:
        - img "App icon, 180 by 180, full-bleed square" [ref=e97]
        - text: 180 x 180, full-bleed art
      - figure [ref=e99]:
        - img "App icon with the phone's rounded mask applied" [ref=e101]
        - text: As it appears on a Home Screen
      - figure [ref=e103]:
        - img "Favicon at 32 pixels" [ref=e104]
        - text: Favicon 32
      - figure [ref=e106]:
        - img "Favicon at 16 pixels" [ref=e107]
        - text: Favicon 16
      - figure [ref=e109]:
        - generic [ref=e110]: LEVEL Brew
        - text: In a browser tab
  - region "3. Palette and the role each color fills" [ref=e114]:
    - heading "3. Palette and the role each color fills" [level=2] [ref=e115]
    - paragraph [ref=e116]:
      - text: Every color maps to an existing role in
      - code [ref=e117]: tokens.css
      - text: ", except the one marked Proposed. Several roles share one value on purpose (fewer colors to keep consistent)."
    - generic [ref=e118]:
      - heading "Surfaces and text" [level=3] [ref=e119]
      - list [ref=e120]:
        - listitem [ref=e121]:
          - generic [ref=e122]: Aa
          - generic [ref=e123]:
            - generic [ref=e124]: Oat
            - generic [ref=e125]: "#F8F0E0"
            - generic [ref=e126]: "--color-bg-page; --color-text-inverse"
        - listitem [ref=e127]:
          - generic [ref=e128]: Aa
          - generic [ref=e129]:
            - generic [ref=e130]: Steamed milk
            - generic [ref=e131]: "#FFF8F0"
            - generic [ref=e132]: "--color-surface"
        - listitem [ref=e133]:
          - generic [ref=e134]: Aa
          - generic [ref=e135]:
            - generic [ref=e136]: Parchment
            - generic [ref=e137]: "#F0E8D8"
            - generic [ref=e138]: "--color-surface-sunken; --color-neutral-subtle"
        - listitem [ref=e139]:
          - generic [ref=e140]: Aa
          - generic [ref=e141]:
            - generic [ref=e142]: Dust
            - generic [ref=e143]: "#E0D8C8"
            - generic [ref=e144]: "--color-surface-disabled"
        - listitem [ref=e145]:
          - generic [ref=e146]: Aa
          - generic [ref=e147]:
            - generic [ref=e148]: Espresso
            - generic [ref=e149]: "#281810"
            - generic [ref=e150]: "--color-text; --color-surface-inverse"
        - listitem [ref=e151]:
          - generic [ref=e152]: Aa
          - generic [ref=e153]:
            - generic [ref=e154]: Mocha
            - generic [ref=e155]: "#685848"
            - generic [ref=e156]: "--color-text-muted; --color-neutral-strong and -text; Picked up status"
        - listitem [ref=e157]:
          - generic [ref=e159]:
            - generic [ref=e160]: Cocoa
            - generic [ref=e161]: "#887058"
            - generic [ref=e162]: "--color-border-control; --color-text-disabled (borders only, never body text)"
        - listitem [ref=e163]:
          - generic [ref=e165]:
            - generic [ref=e166]: Biscuit
            - generic [ref=e167]: "#E8D8C0"
            - generic [ref=e168]: "--color-border-subtle (decorative dividers only)"
    - generic [ref=e169]:
      - heading "Actions, focus and links" [level=3] [ref=e170]
      - list [ref=e171]:
        - listitem [ref=e172]:
          - generic [ref=e173]: Aa
          - generic [ref=e174]:
            - generic [ref=e175]: Roast
            - generic [ref=e176]: "#784018"
            - generic [ref=e177]: "--color-action-primary; --color-selected-border"
        - listitem [ref=e178]:
          - generic [ref=e179]: Aa
          - generic [ref=e180]:
            - generic [ref=e181]: Dark roast
            - generic [ref=e182]: "#603010"
            - generic [ref=e183]: "--color-action-primary-hover"
        - listitem [ref=e184]:
          - generic [ref=e185]: Aa
          - generic [ref=e186]:
            - generic [ref=e187]: Char
            - generic [ref=e188]: "#482008"
            - generic [ref=e189]: "--color-action-primary-active"
        - listitem [ref=e190]:
          - generic [ref=e191]: Aa
          - generic [ref=e192]:
            - generic [ref=e193]: Toffee tint
            - generic [ref=e194]: "#F0D8B8"
            - generic [ref=e195]: "--color-action-primary-subtle; --color-selected-bg"
        - listitem [ref=e196]:
          - generic [ref=e197]: Link
          - generic [ref=e198]:
            - generic [ref=e199]: Steam blue
            - generic [ref=e200]: "#0868A0"
            - generic [ref=e201]: "--color-focus; --color-text-link"
        - listitem [ref=e202]:
          - generic [ref=e203]: Focus
          - generic [ref=e204]:
            - generic [ref=e205]: Steam light
            - generic [ref=e206]: "#88C8E8"
            - generic [ref=e207]: "--color-focus-inverse"
        - listitem [ref=e208]:
          - generic [ref=e209]: Aa
          - generic [ref=e210]:
            - generic [ref=e211]: Cherry
            - generic [ref=e212]: "#B00030"
            - generic [ref=e213]: "--color-action-destructive; error; Canceled status"
        - listitem [ref=e214]:
          - generic [ref=e215]: Aa
          - generic [ref=e216]:
            - generic [ref=e217]: Crema gold (Proposed)
            - generic [ref=e218]: "#E8A838"
            - generic [ref=e219]: "--color-accent (new role). Decorative only; text on it is Espresso"
    - generic [ref=e220]:
      - heading "Tones (banners, notices)" [level=3] [ref=e221]
      - list [ref=e222]:
        - listitem [ref=e223]:
          - generic [ref=e224]: Info
          - generic [ref=e225]:
            - generic [ref=e226]: Info
            - generic [ref=e227]: "#305890 on #E0E8F0"
            - generic [ref=e228]: "--color-info-strong / -text on -subtle"
        - listitem [ref=e229]:
          - generic [ref=e230]: Success
          - generic [ref=e231]:
            - generic [ref=e232]: Success
            - generic [ref=e233]: "#307028 on #E8F0E0"
            - generic [ref=e234]: "--color-success-strong / -text on -subtle"
        - listitem [ref=e235]:
          - generic [ref=e236]: Warning
          - generic [ref=e237]:
            - generic [ref=e238]: Warning
            - generic [ref=e239]: "#985000 / #804000 on #F8E8B8"
            - generic [ref=e240]: "--color-warning-strong (icon, edge), -text; -subtle also --color-attention-bg"
        - listitem [ref=e241]:
          - generic [ref=e242]: Error
          - generic [ref=e243]:
            - generic [ref=e244]: Error
            - generic [ref=e245]: "#B00030 on #F8E0D8"
            - generic [ref=e246]: "--color-error-strong / -text on -subtle"
    - generic [ref=e247]:
      - heading "Order status (white label and icon on every fill)" [level=3] [ref=e248]
      - generic [ref=e249]:
        - generic [ref=e250]: Received
        - generic [ref=e253]: Being made
        - generic [ref=e256]: Ready
        - generic [ref=e259]: Picked up
        - generic [ref=e262]: Canceled
      - paragraph [ref=e265]: "Same chips in grayscale: still told apart by label and icon (inbox, cup, bell, check circle, x circle), not by color."
      - generic [aria-hidden] [ref=e266]:
        - generic [ref=e267]: Received
        - generic [ref=e270]: Being made
        - generic [ref=e273]: Ready
        - generic [ref=e276]: Picked up
        - generic [ref=e279]: Canceled
      - list [ref=e282]:
        - listitem [ref=e283]:
          - generic [ref=e284]: Received
          - generic [ref=e285]:
            - generic [ref=e286]: Slate
            - generic [ref=e287]: "#305890"
            - generic [ref=e288]: "--color-status-received; icon inbox"
        - listitem [ref=e289]:
          - generic [ref=e290]: Being made
          - generic [ref=e291]:
            - generic [ref=e292]: Plum
            - generic [ref=e293]: "#883878"
            - generic [ref=e294]: "--color-status-being-made; icon coffee"
        - listitem [ref=e295]:
          - generic [ref=e296]: Ready
          - generic [ref=e297]:
            - generic [ref=e298]: Moss
            - generic [ref=e299]: "#307028"
            - generic [ref=e300]: "--color-status-ready; icon bell-ring"
        - listitem [ref=e301]:
          - generic [ref=e302]: Picked up
          - generic [ref=e303]:
            - generic [ref=e304]: Mocha
            - generic [ref=e305]: "#685848"
            - generic [ref=e306]: "--color-status-picked-up; icon circle-check"
        - listitem [ref=e307]:
          - generic [ref=e308]: Canceled
          - generic [ref=e309]:
            - generic [ref=e310]: Cherry
            - generic [ref=e311]: "#B00030"
            - generic [ref=e312]: "--color-status-cancelled; icon circle-x"
    - generic [ref=e313]:
      - heading "Button states" [level=3] [ref=e314]
      - generic [ref=e315]:
        - button "Default" [ref=e316] [cursor=pointer]
        - button "Hover" [ref=e317] [cursor=pointer]
        - button "Pressed" [ref=e318] [cursor=pointer]
        - button "Focus" [ref=e319] [cursor=pointer]
        - button "Disabled" [disabled] [ref=e320]
        - button "Secondary" [ref=e321] [cursor=pointer]
  - region "4. Contrast (WCAG 2.2 AA)" [ref=e322]:
    - heading "4. Contrast (WCAG 2.2 AA)" [level=2] [ref=e323]
    - paragraph [ref=e324]:
      - text: Computed with the WCAG 2.x relative-luminance formula (sRGB channels linearized; ratio = (L1 + 0.05) / (L2 + 0.05)) and truncated, never rounded up, to two decimals. Text needs 4.5:1; borders, focus rings, icons and fills that carry meaning need 3:1. The hand calculation has been done to five decimals of luminance; re-run it with a script before the values go into
      - code [ref=e325]: tokens.css
      - text: . Every row passes.
    - table [ref=e327]:
      - rowgroup [ref=e328]:
        - row [ref=e329]:
          - columnheader "Pair (foreground on background)" [ref=e330]
          - columnheader "Used for" [ref=e331]
          - columnheader "Ratio" [ref=e332]
          - columnheader "Needs" [ref=e333]
          - columnheader "AA" [ref=e334]
      - rowgroup [ref=e335]:
        - row [ref=e336]:
          - columnheader "Text" [ref=e337]
        - row [ref=e338]:
          - 'cell "Espresso #281810 on Steamed milk #FFF8F0" [ref=e339]'
          - cell "Body and headings on cards" [ref=e340]
          - cell "16.23" [ref=e341]
          - cell "4.5" [ref=e342]
          - cell "Pass" [ref=e343]
        - row [ref=e344]:
          - 'cell "Espresso on Oat #F8F0E0" [ref=e345]'
          - cell "Body on the page" [ref=e346]
          - cell "15.09" [ref=e347]
          - cell "4.5" [ref=e348]
          - cell "Pass" [ref=e349]
        - row [ref=e350]:
          - 'cell "Espresso on Parchment #F0E8D8" [ref=e351]'
          - cell "Sunken areas, neutral tags" [ref=e352]
          - cell "14.03" [ref=e353]
          - cell "4.5" [ref=e354]
          - cell "Pass" [ref=e355]
        - row [ref=e356]:
          - 'cell "Espresso on Toffee tint #F0D8B8" [ref=e357]'
          - cell "Selected option row" [ref=e358]
          - cell "12.39" [ref=e359]
          - cell "4.5" [ref=e360]
          - cell "Pass" [ref=e361]
        - row [ref=e362]:
          - 'cell "Espresso on info tint #E0E8F0 / success tint #E8F0E0" [ref=e363]'
          - cell "Info banner / success banner, Ready alert" [ref=e364]
          - cell "13.81 / 14.63" [ref=e365]
          - cell "4.5" [ref=e366]
          - cell "Pass" [ref=e367]
        - row [ref=e368]:
          - 'cell "Espresso on warning tint #F8E8B8 / error tint #F8E0D8" [ref=e369]'
          - cell "Warning, attention card / error banner" [ref=e370]
          - cell "14.02 / 13.55" [ref=e371]
          - cell "4.5" [ref=e372]
          - cell "Pass" [ref=e373]
        - row [ref=e374]:
          - 'cell "Mocha #685848 on Steamed milk / Oat" [ref=e375]'
          - cell "Hints, meta, timestamps" [ref=e376]
          - cell "6.47 / 6.02" [ref=e377]
          - cell "4.5" [ref=e378]
          - cell "Pass" [ref=e379]
        - row [ref=e380]:
          - cell "Mocha on Parchment / Toffee tint" [ref=e381]
          - cell "Neutral tag text / price on selected row" [ref=e382]
          - cell "5.60 / 4.94" [ref=e383]
          - cell "4.5" [ref=e384]
          - cell "Pass" [ref=e385]
        - row [ref=e386]:
          - 'cell "Mocha on warning tint / Dust #E0D8C8" [ref=e387]'
          - cell "Timestamp on attention card / reason on a blocked option" [ref=e388]
          - cell "5.59 / 4.81" [ref=e389]
          - cell "4.5" [ref=e390]
          - cell "Pass" [ref=e391]
        - row [ref=e392]:
          - 'cell "White on Roast #784018 / hover #603010 / pressed #482008" [ref=e393]'
          - cell "Primary button label" [ref=e394]
          - cell "8.25 / 10.89 / 14.13" [ref=e395]
          - cell "4.5" [ref=e396]
          - cell "Pass" [ref=e397]
        - row [ref=e398]:
          - 'cell "White on Cherry #B00030 / hover #880028" [ref=e399]'
          - cell "Destructive button label" [ref=e400]
          - cell "7.26 / 10.10" [ref=e401]
          - cell "4.5" [ref=e402]
          - cell "Pass" [ref=e403]
        - row [ref=e404]:
          - cell "Roast on Steamed milk / Toffee tint" [ref=e405]
          - cell "Secondary button label, links in action color" [ref=e406]
          - cell "7.83 / 5.97" [ref=e407]
          - cell "4.5" [ref=e408]
          - cell "Pass" [ref=e409]
        - row [ref=e410]:
          - 'cell "Steam blue #0868A0 on Steamed milk / Oat" [ref=e411]'
          - cell "Inline links" [ref=e412]
          - cell "5.70 / 5.29" [ref=e413]
          - cell "4.5" [ref=e414]
          - cell "Pass" [ref=e415]
        - row [ref=e416]:
          - 'cell "Oat #F8F0E0 on Espresso #281810" [ref=e417]'
          - cell "Toast, tablet top bar, reversed logo" [ref=e418]
          - cell "15.09" [ref=e419]
          - cell "4.5" [ref=e420]
          - cell "Pass" [ref=e421]
        - row [ref=e422]:
          - 'cell "Espresso on Crema gold #E8A838" [ref=e423]'
          - cell "Text on an accent chip" [ref=e424]
          - cell "8.21" [ref=e425]
          - cell "4.5" [ref=e426]
          - cell "Pass" [ref=e427]
        - row [ref=e428]:
          - 'cell "Slate #305890 / Moss #307028 on their tints" [ref=e429]'
          - 'cell "Info text on #E0E8F0 / success text on #E8F0E0" [ref=e430]'
          - cell "5.80 / 5.17" [ref=e431]
          - cell "4.5" [ref=e432]
          - cell "Pass" [ref=e433]
        - row [ref=e434]:
          - 'cell "Warning text #804000 on #F8E8B8 / Cherry on #F8E0D8" [ref=e435]'
          - cell "Warning text / error text" [ref=e436]
          - cell "6.49 / 5.76" [ref=e437]
          - cell "4.5" [ref=e438]
          - cell "Pass" [ref=e439]
        - row [ref=e440]:
          - columnheader "UI parts (borders, rings, edges, fills)" [ref=e441]
        - row [ref=e442]:
          - 'cell "Cocoa #887058 vs Steamed milk / Oat / Parchment" [ref=e443]'
          - cell "Input, stepper and option edges" [ref=e444]
          - cell "4.42 / 4.11 / 3.82" [ref=e445]
          - cell "3" [ref=e446]
          - cell "Pass" [ref=e447]
        - row [ref=e448]:
          - cell "Steam blue ring vs Oat / Steamed milk / Parchment" [ref=e449]
          - cell "Focus ring" [ref=e450]
          - cell "5.29 / 5.70 / 4.92" [ref=e451]
          - cell "3" [ref=e452]
          - cell "Pass" [ref=e453]
        - row [ref=e454]:
          - cell "Steam blue ring vs Toffee tint / warning tint" [ref=e455]
          - cell "Focus ring on a selected row / attention card" [ref=e456]
          - cell "4.35 / 4.92" [ref=e457]
          - cell "3" [ref=e458]
          - cell "Pass" [ref=e459]
        - row [ref=e460]:
          - 'cell "Steam light #88C8E8 ring vs Espresso" [ref=e461]'
          - cell "Focus ring on dark surfaces" [ref=e462]
          - cell "9.34" [ref=e463]
          - cell "3" [ref=e464]
          - cell "Pass" [ref=e465]
        - row [ref=e466]:
          - cell "Roast fill vs Oat / Steamed milk / Toffee tint" [ref=e467]
          - cell "Primary button, secondary edge, selected border" [ref=e468]
          - cell "7.28 / 7.83 / 5.97" [ref=e469]
          - cell "3" [ref=e470]
          - cell "Pass" [ref=e471]
        - row [ref=e472]:
          - 'cell "Warning #985000 vs warning tint / Steamed milk / Oat" [ref=e473]'
          - cell "Attention card edge, flag icon" [ref=e474]
          - cell "4.94 / 5.72 / 5.32" [ref=e475]
          - cell "3" [ref=e476]
          - cell "Pass" [ref=e477]
        - row [ref=e478]:
          - cell "Strong tones vs their tints" [ref=e479]
          - 'cell "Info #305890 5.80; success #307028 5.17; error #B00030 5.76 (6.90 on Steamed milk)" [ref=e480]'
          - cell "5.17 to 5.80" [ref=e481]
          - cell "3" [ref=e482]
          - cell "Pass" [ref=e483]
    - heading "Order status fills" [level=3] [ref=e484]
    - table [ref=e486]:
      - rowgroup [ref=e487]:
        - row [ref=e488]:
          - columnheader "Status (icon + label)" [ref=e489]
          - columnheader "Fill" [ref=e490]
          - columnheader "White text on fill (4.5)" [ref=e491]
          - columnheader "Fill vs Steamed milk (3)" [ref=e492]
          - columnheader "vs Oat (3)" [ref=e493]
          - columnheader "vs attention tint (3)" [ref=e494]
          - columnheader "AA" [ref=e495]
      - rowgroup [ref=e496]:
        - row [ref=e497]:
          - cell "Received (inbox)" [ref=e498]
          - cell "#305890" [ref=e499]
          - cell "7.18" [ref=e501]
          - cell "6.81" [ref=e502]
          - cell "6.33" [ref=e503]
          - cell "5.89" [ref=e504]
          - cell "Pass" [ref=e505]
        - row [ref=e506]:
          - cell "Being made (coffee)" [ref=e507]
          - cell "#883878" [ref=e508]
          - cell "7.28" [ref=e510]
          - cell "6.91" [ref=e511]
          - cell "6.42" [ref=e512]
          - cell "5.97" [ref=e513]
          - cell "Pass" [ref=e514]
        - row [ref=e515]:
          - cell "Ready (bell-ring)" [ref=e516]
          - cell "#307028" [ref=e517]
          - cell "6.04" [ref=e519]
          - cell "5.73" [ref=e520]
          - cell "5.33" [ref=e521]
          - cell "4.95" [ref=e522]
          - cell "Pass" [ref=e523]
        - row [ref=e524]:
          - cell "Picked up (circle-check)" [ref=e525]
          - cell "#685848" [ref=e526]
          - cell "6.82" [ref=e528]
          - cell "6.47" [ref=e529]
          - cell "6.02" [ref=e530]
          - cell "5.59" [ref=e531]
          - cell "Pass" [ref=e532]
        - row [ref=e533]:
          - cell "Canceled (circle-x)" [ref=e534]
          - cell "#B00030" [ref=e535]
          - cell "7.26" [ref=e537]
          - cell "6.90" [ref=e538]
          - cell "6.41" [ref=e539]
          - cell "5.96" [ref=e540]
          - cell "Pass" [ref=e541]
    - paragraph [ref=e542]: "Not claimed for contrast: Crema gold (1.97 on Steamed milk) is decoration only, never text or a meaningful edge; Biscuit is decorative dividers only; Cocoa is for edges, not text (4.42 is below the 4.5 text need)."
  - region "5. Type pairing" [ref=e543]:
    - heading "5. Type pairing" [level=2] [ref=e544]
    - paragraph [ref=e545]:
      - strong [ref=e546]: "Display and headings: Fraunces"
      - text: (SIL OFL), a soft "wonky" serif with warm, rounded terminals.
      - strong [ref=e547]: "Text and controls: Public Sans"
      - text: "(SIL OFL), a plain, sturdy sans that stays clear at 14 px. Fallback stack (what this page renders offline): headings"
      - code [ref=e548]: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, Georgia, serif"
      - text: ; text
      - code [ref=e549]: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif
      - text: (the design system's current stack). Sizes, weights and line heights follow the existing scale roles unchanged. Tabular figures must be confirmed in the final font files for prices, times and order numbers.
    - table [ref=e551]:
      - rowgroup [ref=e552]:
        - row [ref=e553]:
          - columnheader "Role" [ref=e554]
          - columnheader "Token" [ref=e555]
          - columnheader "Phone / tablet" [ref=e556]
          - columnheader "Weight" [ref=e557]
          - columnheader "Line height" [ref=e558]
          - columnheader "Font" [ref=e559]
      - rowgroup [ref=e560]:
        - row [ref=e561]:
          - cell "Display (order number)" [ref=e562]
          - cell "--type-display-size" [ref=e563]
          - cell "32 / 40 px" [ref=e564]
          - cell "700" [ref=e565]
          - cell "1.15" [ref=e566]
          - cell "Fraunces" [ref=e567]
        - row [ref=e568]:
          - cell "Heading" [ref=e569]
          - cell "--type-heading-size" [ref=e570]
          - cell "24 / 28 px" [ref=e571]
          - cell "700" [ref=e572]
          - cell "1.25" [ref=e573]
          - cell "Fraunces" [ref=e574]
        - row [ref=e575]:
          - cell "Title" [ref=e576]
          - cell "--type-title-size" [ref=e577]
          - cell "20 / 24 px" [ref=e578]
          - cell "600" [ref=e579]
          - cell "1.25" [ref=e580]
          - cell "Fraunces" [ref=e581]
        - row [ref=e582]:
          - cell "Body" [ref=e583]
          - cell "--type-body-size" [ref=e584]
          - cell "16 / 18 px" [ref=e585]
          - cell "400" [ref=e586]
          - cell "1.5" [ref=e587]
          - cell "Public Sans" [ref=e588]
        - row [ref=e589]:
          - cell "Label (buttons, badges 700)" [ref=e590]
          - cell "--type-label-size" [ref=e591]
          - cell "16 / 18 px" [ref=e592]
          - cell "600 (700)" [ref=e593]
          - cell "1.5" [ref=e594]
          - cell "Public Sans" [ref=e595]
        - row [ref=e596]:
          - cell "Caption" [ref=e597]
          - cell "--type-caption-size" [ref=e598]
          - cell "14 / 16 px" [ref=e599]
          - cell "400" [ref=e600]
          - cell "1.5" [ref=e601]
          - cell "Public Sans" [ref=e602]
    - generic [ref=e603]:
      - generic [ref=e604]:
        - paragraph [ref=e605]: Order 42
        - paragraph [ref=e606]: Your order is ready
        - paragraph [ref=e607]: Flat white, oat cortado
        - paragraph [ref=e608]: "Body: pick up at the counter. Prices like $4.50 and times like 7:45 AM stay in tabular figures."
        - paragraph [ref=e609]: "Caption: placed at 7:31 AM"
        - paragraph [ref=e610]:
          - 'button "Label: Pay and place order" [ref=e611] [cursor=pointer]'
      - generic [ref=e612]:
        - paragraph [ref=e613]: Order 42
        - paragraph [ref=e614]: Received
        - paragraph [ref=e615]: Maya
        - paragraph [ref=e616]: "Body (tablet 18 px): 1 x Flat white, 1 x Oat cortado"
        - paragraph [ref=e617]: "Caption (tablet 16 px): pickup 7:45 AM"
        - paragraph [ref=e618]:
          - button "Start making" [ref=e619] [cursor=pointer]
  - region "6. Mockups" [ref=e620]:
    - heading "6. Mockups" [level=2] [ref=e621]
    - paragraph [ref=e622]: "Built only from the variables at the top of this file. Copy: button and status words are the glossary's (\"Pay and place order\", \"Start making\", \"Mark ready\", \"Ready\", \"Check this order\", \"Got it\", \"Back online.\"); everything else is sample."
    - heading "Customer phone, 390 px wide" [level=3] [ref=e623]
    - generic [ref=e624]:
      - figure "Menu card, unavailable item tag, cart and the primary button." [ref=e625]:
        - generic [ref=e627]:
          - generic [ref=e628]:
            - img "LEVEL Brew" [ref=e629]
            - button "Cart, 2 items" [ref=e631] [cursor=pointer]:
              - generic [ref=e634]: "2"
          - generic [ref=e635]:
            - heading "Menu" [level=4] [ref=e636]
            - article [ref=e637]:
              - img "Flat white photo placeholder" [ref=e638]
              - generic [ref=e641]:
                - heading "Flat white" [level=5] [ref=e642]
                - paragraph [ref=e643]: Double shot, steamed milk.
                - paragraph [ref=e644]: $4.50
              - button "Add" [ref=e645] [cursor=pointer]
            - article [ref=e646]:
              - img "Cold brew photo placeholder" [ref=e647]
              - generic [ref=e650]:
                - generic [ref=e651]:
                  - heading "Cold brew" [level=5] [ref=e652]
                  - paragraph [ref=e653]: $5.00
                - generic [ref=e654]: Unavailable
            - region "Your cart" [ref=e657]:
              - heading "Your cart" [level=4] [ref=e658]
              - list [ref=e659]:
                - listitem [ref=e660]:
                  - generic [ref=e661]: 1 x Flat white
                  - generic [ref=e662]: $4.50
                - listitem [ref=e663]:
                  - generic [ref=e664]: 1 x Oat cortado
                  - generic [ref=e665]: $4.75
              - separator [ref=e666]
              - paragraph [ref=e667]:
                - generic [ref=e668]: Total
                - generic [ref=e669]: $9.25
              - paragraph [ref=e670]: Pickup at 7:45 AM
              - button "Pay and place order" [ref=e671] [cursor=pointer]
      - figure "Order page with the status Ready (label and icon, not color alone)." [ref=e673]:
        - generic [ref=e675]:
          - img "LEVEL Brew" [ref=e677]
          - generic [ref=e679]:
            - heading "Order 42" [level=4] [ref=e680]
            - status [ref=e681]:
              - generic [ref=e684]:
                - generic [ref=e685]: Ready
                - paragraph [ref=e688]: Your order is ready. Pick it up at the counter.
                - paragraph [ref=e689]: Marked ready at 7:41 AM
            - region "Order details" [ref=e690]:
              - heading "Your order" [level=5] [ref=e691]
              - list [ref=e692]:
                - listitem [ref=e693]:
                  - generic [ref=e694]: 1 x Flat white
                  - generic [ref=e695]: $4.50
                - listitem [ref=e696]:
                  - generic [ref=e697]: 1 x Oat cortado
                  - generic [ref=e698]: $4.75
              - separator [ref=e699]
              - paragraph [ref=e700]:
                - generic [ref=e701]: Pickup
                - generic [ref=e702]: 7:45 AM
            - generic [ref=e703]:
              - paragraph [ref=e704]: Selected option row (shows the selected tokens)
              - paragraph [ref=e705]: Oat milk +$0.50
            - button "Back to menu" [ref=e706] [cursor=pointer]
    - heading "Barista counter tablet, 1194 x 834 landscape" [level=3] [ref=e708]
    - region "Tablet mockup, scrolls sideways on small screens" [ref=e709]:
      - generic [ref=e711]:
        - generic [ref=e712]:
          - img "LEVEL Brew" [ref=e713]
          - generic [ref=e715]: 7:42 AM
        - generic [ref=e716]:
          - status [ref=e717]:
            - paragraph [ref=e721]: Back online.
          - generic [ref=e722]:
            - region "Received" [ref=e723]:
              - heading "Received 2" [level=4] [ref=e724]:
                - text: Received
                - generic [ref=e725]: "2"
              - generic [ref=e726]:
                - article [ref=e727]:
                  - generic [ref=e728]:
                    - generic [ref=e729]: Order 42
                    - generic [ref=e730]: Received
                  - paragraph [ref=e733]: Maya
                  - list [ref=e734]:
                    - listitem [ref=e735]: 1 x Flat white
                    - listitem [ref=e736]: 1 x Oat cortado
                  - paragraph [ref=e737]: Pickup 7:45 AM
                  - button "Start making" [ref=e738] [cursor=pointer]
                - article [ref=e739]:
                  - generic [ref=e740]:
                    - generic [ref=e741]: Order 43
                    - generic [ref=e742]: Received
                  - paragraph [ref=e745]: Priya
                  - paragraph [ref=e746]:
                    - generic [ref=e747]: Check this order
                  - button "Got it" [ref=e750] [cursor=pointer]
            - region "Being made" [ref=e751]:
              - heading "Being made 1" [level=4] [ref=e752]:
                - text: Being made
                - generic [ref=e753]: "1"
              - article [ref=e755]:
                - generic [ref=e756]:
                  - generic [ref=e757]: Order 41
                  - generic [ref=e758]: Being made
                - paragraph [ref=e761]: Jordan
                - list [ref=e762]:
                  - listitem [ref=e763]: 1 x Cortado
                  - listitem [ref=e764]: 1 x Almond croissant
                - paragraph [ref=e765]: Started 7:36 AM
                - button "Mark ready" [ref=e766] [cursor=pointer]
            - region "Ready" [ref=e767]:
              - heading "Ready 1" [level=4] [ref=e768]:
                - text: Ready
                - generic [ref=e769]: "1"
              - article [ref=e771]:
                - generic [ref=e772]:
                  - generic [ref=e773]: Order 40
                  - generic [ref=e774]: Ready
                - paragraph [ref=e777]: Sam
                - list [ref=e778]:
                  - listitem [ref=e779]: 2 x Cold brew
                - paragraph [ref=e780]: Ready 7:38 AM
                - button "Mark picked up" [ref=e781] [cursor=pointer]
  - region "7. Voice and tone (sample copy, US English; UX owns final wording)" [ref=e782]:
    - heading "7. Voice and tone (sample copy, US English; UX owns final wording)" [level=2] [ref=e783]
    - paragraph [ref=e784]:
      - strong [ref=e785]: Warm, plain and unhurried.
      - text: "Short sentences, first person plural (\"we\"), no exclamation marks, no jargon. Tagline idea: \"Brewed steady.\""
    - generic [ref=e786]:
      - blockquote [ref=e787]:
        - generic [ref=e788]: Ready push, title
        - text: Order 42 is ready
      - blockquote [ref=e789]:
        - generic [ref=e790]: Ready push, body
        - text: Come on by. We've set it on the counter for you.
      - blockquote [ref=e791]:
        - generic [ref=e792]: Closed message
        - text: We're closed for now. Ordering ahead opens at 7:00 AM, and your cart is saved.
      - blockquote [ref=e793]:
        - generic [ref=e794]: Empty state (cart)
        - text: Your cart is empty. Pick something from the menu and we'll take it from there.
  - region "8. Dos and don'ts" [ref=e795]:
    - heading "8. Dos and don'ts" [level=2] [ref=e796]
    - generic [ref=e797]:
      - generic [ref=e798]:
        - heading "Do" [level=3] [ref=e799]
        - list [ref=e800]:
          - listitem [ref=e801]: Set text in Espresso on Oat or Steamed milk; use Mocha for hints.
          - listitem [ref=e802]: Keep gold for the level line, the icon and big decorative moments, with Espresso beside it.
          - listitem [ref=e803]: Pair every status color with its icon and label.
          - listitem [ref=e804]: Use the one-color stamp on kraft cups, bags and the window.
          - listitem [ref=e805]: Keep corners soft (12 px buttons, 20 px cards) and spacing generous.
      - generic [ref=e806]:
        - heading "Don't" [level=3] [ref=e807]
        - list [ref=e808]:
          - listitem [ref=e809]: Don't set text in gold or Cocoa on cream (gold is 1.97:1, Cocoa 4.42:1).
          - listitem [ref=e810]: Don't put the wordmark on a photo without a solid Espresso or Oat panel behind it.
          - listitem [ref=e811]: Don't use Roast brown and Cherry next to each other to tell "primary" from "cancel"; the icon and label do that job.
          - listitem [ref=e812]: Don't stretch, outline or recolor the logo, or add coffee-bean clip art.
          - listitem [ref=e813]: Don't use the display serif below 20 px or for buttons and prices.
  - paragraph [ref=e814]:
    - link "Back to the overview and comparison" [ref=e815] [cursor=pointer]:
      - /url: index.html
```

# Test source

```ts
  280 |     test(`${b.name}: recompute every ratio`, async ({ page }) => {
  281 |       await page.setViewportSize({ width: 1280, height: 800 });
  282 |       await page.goto(brandUrl(b.file));
  283 |       const tk = await readTokens(page);
  284 |       const names = await readSwatchNames(page);
  285 |       const tables = await readTables(page);
  286 |       expect(tables.length, 'contrast tables found').toBe(2);
  287 |       const missing = PROPS.filter((p) => !/^#[0-9A-F]{6}$/.test(tk[p]));
  288 |       expect.soft(missing, 'tokens that are not 6-digit hex in :root').toEqual([]);
  289 | 
  290 |       // 1. printed claims
  291 |       const { claims, unparsed } = auditClaims(b.key, tables, tk, names);
  292 |       const claimFlags = claims.filter((c) => c.verdict !== 'ok');
  293 |       expect.soft(claims.length, 'printed numbers checked').toBeGreaterThan(40);
  294 | 
  295 |       // 2. role audit
  296 |       const role = ROLE_PAIRS.map(([f, g, need, use]) => {
  297 |         const r = ratioHex(tk[f], tk[g]);
  298 |         return { fg: f, fgHex: tk[f], bg: g, bgHex: tk[g], need, use, ratio: r, ok: r >= need };
  299 |       });
  300 |       const roleFails = role.filter((r) => !r.ok);
  301 | 
  302 |       // 3. computed text
  303 |       const samples = await sampleText(page);
  304 |       const uniq = new Map<string, { s: TextSample; n: number; ratio: number; need: number; fgHex: string; bgHex: string }>();
  305 |       for (const s of samples) {
  306 |         const bg = s.bg;
  307 |         const fg: RGB = [s.fg[0] * s.fg[3] + bg[0] * (1 - s.fg[3]), s.fg[1] * s.fg[3] + bg[1] * (1 - s.fg[3]), s.fg[2] * s.fg[3] + bg[2] * (1 - s.fg[3])];
  308 |         const large = s.size >= 24 || (s.size >= 18.66 && s.weight >= 700);
  309 |         const need = large ? 3 : 4.5;
  310 |         const key = [toHex(fg), toHex(bg), need, s.inDevice].join('|');
  311 |         const ex = uniq.get(key);
  312 |         if (ex) ex.n++;
  313 |         else uniq.set(key, { s, n: 1, ratio: ratioRgb(fg, bg), need, fgHex: toHex(fg), bgHex: toHex(bg) });
  314 |       }
  315 |       const textRows = [...uniq.values()].sort((a, c) => a.ratio - c.ratio);
  316 |       const textFails = textRows.filter((r) => r.ratio < r.need);
  317 | 
  318 |       // 4. focus ring as drawn
  319 |       const focus: { el: string; ring: string; width: number; offset: number; bgHex: string; ratio: number; ok: boolean }[] = [];
  320 |       const seen = new Set<number>();
  321 |       for (let i = 0; i < 120; i++) {
  322 |         await page.keyboard.press('Tab');
  323 |         const f = await page.evaluate(() => {
  324 |           const el = document.activeElement as HTMLElement | null;
  325 |           if (!el || el === document.body) return null;
  326 |           const cs = getComputedStyle(el);
  327 |           const parse = (s: string) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  328 |           let cur: [number, number, number] = [255, 255, 255];
  329 |           const layers: any[] = [];
  330 |           for (let n: Element | null = el.parentElement; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
  331 |           for (const l of layers.reverse()) cur = [l.r * l.a + cur[0] * (1 - l.a), l.g * l.a + cur[1] * (1 - l.a), l.b * l.a + cur[2] * (1 - l.a)];
  332 |           const oc = parse(cs.outlineColor);
  333 |           return {
  334 |             idx: [...document.querySelectorAll('*')].indexOf(el),
  335 |             el: `${el.tagName.toLowerCase()}${el.classList.length ? '.' + [...el.classList].join('.') : ''} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 24)}"`,
  336 |             style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset),
  337 |             oc: oc ? [oc.r, oc.g, oc.b] : null, bg: cur,
  338 |           };
  339 |         });
  340 |         if (!f) continue;
  341 |         if (seen.has(f.idx)) break;
  342 |         seen.add(f.idx);
  343 |         if (f.style === 'none' || !f.oc) { focus.push({ el: f.el, ring: 'none', width: 0, offset: 0, bgHex: toHex(f.bg as RGB), ratio: 0, ok: false }); continue; }
  344 |         const r = ratioRgb(f.oc as RGB, f.bg as RGB);
  345 |         focus.push({ el: f.el, ring: toHex(f.oc as RGB), width: f.width, offset: f.offset, bgHex: toHex(f.bg as RGB), ratio: r, ok: r >= 3 && f.width >= 2 });
  346 |       }
  347 |       const focusFails = focus.filter((f) => !f.ok);
  348 | 
  349 |       // Logo ink vs its tile background (informational: logotypes are exempt from 1.4.3)
  350 |       const logo = await page.evaluate(() =>
  351 |         [...document.querySelectorAll('.logo-card .lv')].map((lv, i) => {
  352 |           const cs = getComputedStyle(lv);
  353 |           return { i, bg: cs.backgroundColor, ink: cs.getPropertyValue('--lg-ink').trim(), accent: cs.getPropertyValue('--lg-accent').trim(), cls: lv.className };
  354 |         }),
  355 |       );
  356 | 
  357 |       // ---- write the evidence ----
  358 |       ensureDir(contrastDir);
  359 |       const L: string[] = [];
  360 |       L.push(`# ${b.name}: contrast recomputed by script`, '', `Source file: docs/brand/level-brew/${b.file}. Formula: WCAG 2.x relative luminance, ratio = (L1+0.05)/(L2+0.05), exact (untruncated). Tolerance for UI's truncated numbers: ${TOL}.`, '');
  361 |       L.push('## Tokens read from :root', '', '| role | value |', '| --- | --- |', ...PROPS.map((p) => `| --color-${p} | ${tk[p]} |`), '');
  362 |       L.push(`## 1. Numbers printed on the board vs exact (${claims.length} numbers; ${claimFlags.length} flagged)`, '');
  363 |       L.push('| table | row | printed | closest computed pair | exact | exact minus printed | needs | board says | result |', '| --- | --- | ---: | --- | ---: | ---: | ---: | --- | --- |');
  364 |       for (const c of claims) L.push(`| ${c.table} | ${c.row.replace(/\|/g, '/')} | ${c.printed.toFixed(2)} | ${c.best} | ${c.exact.toFixed(3)} | ${c.diff.toFixed(3)} | ${c.needs} | ${c.aaSays} | ${c.verdict} |`);
  365 |       L.push('', `Rows the script could not resolve to two or more colours: ${unparsed.length ? unparsed.map((u) => `"${u}"`).join('; ') : 'none'}`, '');
  366 |       L.push(`## 2. Role audit from :root (${role.length} pairs; ${roleFails.length} below need)`, '', '| foreground | fg hex | background | bg hex | use | exact | needs | result |', '| --- | --- | --- | --- | --- | ---: | ---: | --- |');
  367 |       for (const r of role) L.push(`| ${r.fg} | ${r.fgHex} | ${r.bg} | ${r.bgHex} | ${r.use} | ${r.ratio.toFixed(3)} | ${r.need} | ${r.ok ? 'ok' : 'BELOW NEED'} |`);
  368 |       L.push('', `## 3. Computed text colour vs effective background (${samples.length} text elements, ${uniq.size} unique combinations; ${textFails.length} below need)`, '');
  369 |       L.push('Large text (>= 24 px, or >= 18.66 px and bold) needs 3, other text 4.5. Disabled controls, svg text (logos) and the grayscale duplicate are skipped.', '', '| where | fg | bg | font px / weight | exact | needs | count | example | result |', '| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |');
  370 |       for (const r of textRows) L.push(`| ${r.s.inDevice ? 'mockup/sample' : 'board chrome'} | ${r.fgHex} | ${r.bgHex} | ${r.s.size} / ${r.s.weight} | ${r.ratio.toFixed(3)} | ${r.need} | ${r.n} | "${r.s.text.replace(/\|/g, '/')}" (${r.s.path}) | ${r.ratio >= r.need ? 'ok' : 'BELOW NEED'} |`);
  371 |       L.push('', `## 4. Focus ring as drawn when tabbing (${focus.length} stops; ${focusFails.length} fail)`, '', 'Ring colour vs the background of the element\'s parent (the ring sits outside the control). Needs 3 and a width of at least 2 px.', '', '| element | ring | width / offset | parent bg | exact | result |', '| --- | --- | --- | --- | ---: | --- |');
  372 |       for (const f of focus) L.push(`| ${f.el.replace(/\|/g, '/')} | ${f.ring} | ${f.width} / ${f.offset} | ${f.bgHex} | ${f.ratio.toFixed(3)} | ${f.ok ? 'ok' : 'FAIL'} |`);
  373 |       L.push('', '## 5. Logo tile backgrounds (informational)', '', '```json', JSON.stringify(logo, null, 1), '```');
  374 |       writeFileSync(join(contrastDir, `${b.key}-contrast.md`), L.join('\n') + '\n');
  375 |       writeFileSync(join(contrastDir, `${b.key}-contrast.json`), JSON.stringify({ tk, claims, unparsed, role, textRows: textRows.map((r) => ({ ...r.s, ratio: r.ratio, need: r.need, n: r.n, fgHex: r.fgHex, bgHex: r.bgHex })), focus, logo }, null, 1));
  376 | 
  377 |       // ---- assertions ----
  378 |       expect.soft(claimFlags.map((c) => `${c.verdict}: ${c.row} printed ${c.printed} exact ${c.exact.toFixed(3)} (${c.best})`), 'printed numbers that differ by > 0.02 or fail AA').toEqual([]);
  379 |       expect.soft(unparsed, 'table rows the script could not resolve').toEqual([]);
> 380 |       expect.soft(roleFails.map((r) => `${r.fg} on ${r.bg} (${r.use}): ${r.ratio.toFixed(3)} < ${r.need}`), 'role pairs below AA').toEqual([]);
      |                                                                                                                                    ^ Error: role pairs below AA
  381 |       expect.soft(textFails.map((r) => `${r.fgHex} on ${r.bgHex} ${r.s.size}px "${r.s.text}" ${r.ratio.toFixed(2)} < ${r.need} (${r.s.path})`), 'rendered text below AA').toEqual([]);
  382 |       expect.soft(focusFails.map((f) => `${f.el} ring ${f.ring} ${f.width}px on ${f.bgHex}: ${f.ratio.toFixed(2)}`), 'focus rings below 3:1 or missing').toEqual([]);
  383 |     });
  384 |   }
  385 | });
  386 | 
```