# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/contrast.spec.ts >> Contrast by script (design) >> Direction A Roast: recompute every ratio
- Location: level-brew-brand/contrast.spec.ts:281:5

# Error details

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
  - main [ref=e5]:
    - generic [ref=e6]:
      - 'heading "Direction A: Roast" [level=1] [ref=e7]'
      - paragraph [ref=e8]: Warm and craft. Earthy roasted tones, soft shapes, a serif with character. It should feel like a neighborhood roaster that takes the work seriously and the customer gently.
      - generic [ref=e9]:
        - term [ref=e10]: Feature
        - definition [ref=e11]: LEVEL Brew rebrand (brand look; not applied to the apps)
        - term [ref=e12]: Board
        - definition [ref=e13]: "Direction A of three: logo concepts, app icon, palette, contrast, type, mockups, voice, dos and don'ts"
        - term [ref=e14]: Built from
        - definition [ref=e15]:
          - text: The brief;
          - code [ref=e16]: docs/design-system/README.md
          - text: and
          - code [ref=e17]: tokens.css
          - text: (roles);
          - code [ref=e18]: docs/ux/order-ahead/glossary.md
          - text: (button and status words);
          - code [ref=e19]: docs/ui/order-ahead-phone/
          - text: and
          - code [ref=e20]: order-ahead-tablet/
          - text: (where color and type show up). No UX doc exists for the rebrand.
        - term [ref=e21]: Design system
        - definition [ref=e22]:
          - text: 0.7.0 (2026-12-10);
          - code [ref=e23]: tokens.css
          - text: "0.3.1. Role names unchanged: this board only proposes new VALUES."
        - term [ref=e24]: Assumptions
        - definition [ref=e25]: Sample copy (voice section, order names, "7:45 AM") is made up for the preview and is not UX-approved. Fonts are named but not embedded (offline); the pages render the fallback stack. Ratios were calculated by hand with the WCAG formula (see Contrast).
        - term [ref=e26]: Proposed additions
        - definition [ref=e27]:
          - code [ref=e28]: "--color-accent"
          - text: (Crema gold, decorative only) and
          - code [ref=e29]: "--font-family-display"
          - text: (heading font). Shape values for the existing
          - code [ref=e30]: "--radius-*"
          - text: roles are rounder than today.
    - region "1. Wordmark and logo concepts" [ref=e31]:
      - heading "1. Wordmark and logo concepts" [level=2] [ref=e32]
      - paragraph [ref=e33]:
        - text: "\"LEVEL\" is drawn from strokes (every letter is a straight line, so it survives any size and any renderer). \"Brew\" is set in the display font; final artwork must outline the real font. Each concept is shown full color, one color and reversed."
        - strong [ref=e34]: "Minimum size:"
        - text: "A1 96 px / 25 mm wide, A2 112 px / 30 mm, the stamp A3 64 px / 18 mm. Below that use the app icon mark. Clear space: the height of the letter \"E\" on all sides."
      - generic [ref=e35]:
        - article [ref=e36]:
          - heading "A1. Crema line" [level=3] [ref=e37]
          - paragraph [ref=e38]: Soft rounded LEVEL over a flat gold line (the level of a perfect pour) and an italic Brew.
          - generic [ref=e39]:
            - generic [ref=e40]:
              - generic [ref=e41]: Full color
              - img "LEVEL Brew logo A1, full color" [ref=e42]
              - img "LEVEL Brew logo A1 at minimum size, 96 pixels" [ref=e44]
              - generic [ref=e46]: Minimum size, 96 px wide
            - generic [ref=e47]:
              - generic [ref=e48]: One color
              - img "LEVEL Brew logo A1, one color" [ref=e49]
            - generic [ref=e51]:
              - generic [ref=e52]: Reversed
              - img "LEVEL Brew logo A1, reversed" [ref=e53]
        - article [ref=e55]:
          - heading "A2. Cup level" [level=3] [ref=e56]
          - paragraph [ref=e57]: A cup with its liquid line drawn flat, beside the wordmark. Works as a horizontal lockup for headers.
          - generic [ref=e58]:
            - generic [ref=e59]:
              - generic [ref=e60]: Full color
              - img "LEVEL Brew logo A2, full color" [ref=e61]
              - img "LEVEL Brew logo A2 at minimum size, 112 pixels" [ref=e63]
              - generic [ref=e65]: Minimum size, 112 px wide
            - generic [ref=e66]:
              - generic [ref=e67]: One color
              - img "LEVEL Brew logo A2, one color" [ref=e68]
            - generic [ref=e70]:
              - generic [ref=e71]: Reversed
              - img "LEVEL Brew logo A2, reversed" [ref=e72]
        - article [ref=e74]:
          - heading "A3. Stamp" [level=3] [ref=e75]
          - paragraph [ref=e76]: A round seal for cups, bags, stickers and the counter. Pairs with A1 or A2 on packaging.
          - generic [ref=e77]:
            - generic [ref=e78]:
              - generic [ref=e79]: Full color
              - img "LEVEL Brew stamp A3, full color" [ref=e80]
              - img "LEVEL Brew stamp A3 at minimum size, 64 pixels" [ref=e82]
              - generic [ref=e84]: Minimum size, 64 px wide
            - generic [ref=e85]:
              - generic [ref=e86]: One color
              - img "LEVEL Brew stamp A3, one color" [ref=e87]
            - generic [ref=e89]:
              - generic [ref=e90]: Reversed
              - img "LEVEL Brew stamp A3, reversed" [ref=e91]
    - region "2. App icon concept (Home Screen and favicon)" [ref=e93]:
      - heading "2. App icon concept (Home Screen and favicon)" [level=2] [ref=e94]
      - paragraph [ref=e95]: Cream cup and steam on Espresso, with the gold level line. Art is a full-bleed square (the phone applies its own corner mask). The favicon is a simpler, bolder drawing so it holds at 16 px.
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
        - text: ", except the one marked Proposed. Several roles share one value on purpose (fewer colors to keep consistent)."
      - generic [ref=e119]:
        - heading "Surfaces and text" [level=3] [ref=e120]
        - list [ref=e121]:
          - listitem [ref=e122]:
            - generic [ref=e123]: Aa
            - generic [ref=e124]:
              - generic [ref=e125]: Oat
              - generic [ref=e126]: "#F8F0E0"
              - generic [ref=e127]: "--color-bg-page; --color-text-inverse"
          - listitem [ref=e128]:
            - generic [ref=e129]: Aa
            - generic [ref=e130]:
              - generic [ref=e131]: Steamed milk
              - generic [ref=e132]: "#FFF8F0"
              - generic [ref=e133]: "--color-surface"
          - listitem [ref=e134]:
            - generic [ref=e135]: Aa
            - generic [ref=e136]:
              - generic [ref=e137]: Parchment
              - generic [ref=e138]: "#F0E8D8"
              - generic [ref=e139]: "--color-surface-sunken; --color-neutral-subtle"
          - listitem [ref=e140]:
            - generic [ref=e141]: Aa
            - generic [ref=e142]:
              - generic [ref=e143]: Dust
              - generic [ref=e144]: "#E0D8C8"
              - generic [ref=e145]: "--color-surface-disabled"
          - listitem [ref=e146]:
            - generic [ref=e147]: Aa
            - generic [ref=e148]:
              - generic [ref=e149]: Espresso
              - generic [ref=e150]: "#281810"
              - generic [ref=e151]: "--color-text; --color-surface-inverse"
          - listitem [ref=e152]:
            - generic [ref=e153]: Aa
            - generic [ref=e154]:
              - generic [ref=e155]: Mocha
              - generic [ref=e156]: "#685848"
              - generic [ref=e157]: "--color-text-muted; --color-neutral-strong and -text; Picked up status"
          - listitem [ref=e158]:
            - generic [ref=e160]:
              - generic [ref=e161]: Cocoa
              - generic [ref=e162]: "#887058"
              - generic [ref=e163]: "--color-border-control; --color-text-disabled (borders only, never body text)"
          - listitem [ref=e164]:
            - generic [ref=e166]:
              - generic [ref=e167]: Biscuit
              - generic [ref=e168]: "#E8D8C0"
              - generic [ref=e169]: "--color-border-subtle (decorative dividers only)"
      - generic [ref=e170]:
        - heading "Actions, focus and links" [level=3] [ref=e171]
        - list [ref=e172]:
          - listitem [ref=e173]:
            - generic [ref=e174]: Aa
            - generic [ref=e175]:
              - generic [ref=e176]: Roast
              - generic [ref=e177]: "#784018"
              - generic [ref=e178]: "--color-action-primary; --color-selected-border"
          - listitem [ref=e179]:
            - generic [ref=e180]: Aa
            - generic [ref=e181]:
              - generic [ref=e182]: Dark roast
              - generic [ref=e183]: "#603010"
              - generic [ref=e184]: "--color-action-primary-hover"
          - listitem [ref=e185]:
            - generic [ref=e186]: Aa
            - generic [ref=e187]:
              - generic [ref=e188]: Char
              - generic [ref=e189]: "#482008"
              - generic [ref=e190]: "--color-action-primary-active"
          - listitem [ref=e191]:
            - generic [ref=e192]: Aa
            - generic [ref=e193]:
              - generic [ref=e194]: Toffee tint
              - generic [ref=e195]: "#F0D8B8"
              - generic [ref=e196]: "--color-action-primary-subtle; --color-selected-bg"
          - listitem [ref=e197]:
            - generic [ref=e198]: Link
            - generic [ref=e199]:
              - generic [ref=e200]: Steam blue
              - generic [ref=e201]: "#0868A0"
              - generic [ref=e202]: "--color-focus; --color-text-link"
          - listitem [ref=e203]:
            - generic [ref=e204]: Focus
            - generic [ref=e205]:
              - generic [ref=e206]: Steam light
              - generic [ref=e207]: "#88C8E8"
              - generic [ref=e208]: "--color-focus-inverse"
          - listitem [ref=e209]:
            - generic [ref=e210]: Aa
            - generic [ref=e211]:
              - generic [ref=e212]: Cherry
              - generic [ref=e213]: "#B00030"
              - generic [ref=e214]: "--color-action-destructive; error; Canceled status"
          - listitem [ref=e215]:
            - generic [ref=e216]: Aa
            - generic [ref=e217]:
              - generic [ref=e218]: Crema gold (Proposed)
              - generic [ref=e219]: "#E8A838"
              - generic [ref=e220]: "--color-accent (new role). Decorative only; text on it is Espresso"
      - generic [ref=e221]:
        - heading "Tones (banners, notices)" [level=3] [ref=e222]
        - list [ref=e223]:
          - listitem [ref=e224]:
            - generic [ref=e225]: Info
            - generic [ref=e226]:
              - generic [ref=e227]: Info
              - generic [ref=e228]: "#305890 on #E0E8F0"
              - generic [ref=e229]: "--color-info-strong / -text on -subtle"
          - listitem [ref=e230]:
            - generic [ref=e231]: Success
            - generic [ref=e232]:
              - generic [ref=e233]: Success
              - generic [ref=e234]: "#307028 on #E8F0E0"
              - generic [ref=e235]: "--color-success-strong / -text on -subtle"
          - listitem [ref=e236]:
            - generic [ref=e237]: Warning
            - generic [ref=e238]:
              - generic [ref=e239]: Warning
              - generic [ref=e240]: "#985000 / #804000 on #F8E8B8"
              - generic [ref=e241]: "--color-warning-strong (icon, edge), -text; -subtle also --color-attention-bg"
          - listitem [ref=e242]:
            - generic [ref=e243]: Error
            - generic [ref=e244]:
              - generic [ref=e245]: Error
              - generic [ref=e246]: "#B00030 on #F8E0D8"
              - generic [ref=e247]: "--color-error-strong / -text on -subtle"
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
              - generic [ref=e287]: Slate
              - generic [ref=e288]: "#305890"
              - generic [ref=e289]: "--color-status-received; icon inbox"
          - listitem [ref=e290]:
            - generic [ref=e291]: Being made
            - generic [ref=e292]:
              - generic [ref=e293]: Plum
              - generic [ref=e294]: "#883878"
              - generic [ref=e295]: "--color-status-being-made; icon coffee"
          - listitem [ref=e296]:
            - generic [ref=e297]: Ready
            - generic [ref=e298]:
              - generic [ref=e299]: Moss
              - generic [ref=e300]: "#307028"
              - generic [ref=e301]: "--color-status-ready; icon bell-ring"
          - listitem [ref=e302]:
            - generic [ref=e303]: Picked up
            - generic [ref=e304]:
              - generic [ref=e305]: Mocha
              - generic [ref=e306]: "#685848"
              - generic [ref=e307]: "--color-status-picked-up; icon circle-check"
          - listitem [ref=e308]:
            - generic [ref=e309]: Canceled
            - generic [ref=e310]:
              - generic [ref=e311]: Cherry
              - generic [ref=e312]: "#B00030"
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
            - 'cell "Espresso #281810 on Steamed milk #FFF8F0" [ref=e340]'
            - cell "Body and headings on cards" [ref=e341]
            - cell "16.23" [ref=e342]
            - cell "4.5" [ref=e343]
            - cell "Pass" [ref=e344]
          - row [ref=e345]:
            - 'cell "Espresso on Oat #F8F0E0" [ref=e346]'
            - cell "Body on the page" [ref=e347]
            - cell "15.09" [ref=e348]
            - cell "4.5" [ref=e349]
            - cell "Pass" [ref=e350]
          - row [ref=e351]:
            - 'cell "Espresso on Parchment #F0E8D8" [ref=e352]'
            - cell "Sunken areas, neutral tags" [ref=e353]
            - cell "14.03" [ref=e354]
            - cell "4.5" [ref=e355]
            - cell "Pass" [ref=e356]
          - row [ref=e357]:
            - 'cell "Espresso on Toffee tint #F0D8B8" [ref=e358]'
            - cell "Selected option row" [ref=e359]
            - cell "12.39" [ref=e360]
            - cell "4.5" [ref=e361]
            - cell "Pass" [ref=e362]
          - row [ref=e363]:
            - 'cell "Espresso on info tint #E0E8F0 / success tint #E8F0E0" [ref=e364]'
            - cell "Info banner / success banner, Ready alert" [ref=e365]
            - cell "13.81 / 14.63" [ref=e366]
            - cell "4.5" [ref=e367]
            - cell "Pass" [ref=e368]
          - row [ref=e369]:
            - 'cell "Espresso on warning tint #F8E8B8 / error tint #F8E0D8" [ref=e370]'
            - cell "Warning, attention card / error banner" [ref=e371]
            - cell "14.02 / 13.55" [ref=e372]
            - cell "4.5" [ref=e373]
            - cell "Pass" [ref=e374]
          - row [ref=e375]:
            - 'cell "Mocha #685848 on Steamed milk / Oat" [ref=e376]'
            - cell "Hints, meta, timestamps" [ref=e377]
            - cell "6.47 / 6.02" [ref=e378]
            - cell "4.5" [ref=e379]
            - cell "Pass" [ref=e380]
          - row [ref=e381]:
            - cell "Mocha on Parchment / Toffee tint" [ref=e382]
            - cell "Neutral tag text / price on selected row" [ref=e383]
            - cell "5.60 / 4.94" [ref=e384]
            - cell "4.5" [ref=e385]
            - cell "Pass" [ref=e386]
          - row [ref=e387]:
            - 'cell "Mocha on warning tint / Dust #E0D8C8" [ref=e388]'
            - cell "Timestamp on attention card / reason on a blocked option" [ref=e389]
            - cell "5.59 / 4.81" [ref=e390]
            - cell "4.5" [ref=e391]
            - cell "Pass" [ref=e392]
          - row [ref=e393]:
            - 'cell "White on Roast #784018 / hover #603010 / pressed #482008" [ref=e394]'
            - cell "Primary button label" [ref=e395]
            - cell "8.25 / 10.89 / 14.13" [ref=e396]
            - cell "4.5" [ref=e397]
            - cell "Pass" [ref=e398]
          - row [ref=e399]:
            - 'cell "White on Cherry #B00030 / hover #880028" [ref=e400]'
            - cell "Destructive button label" [ref=e401]
            - cell "7.26 / 10.10" [ref=e402]
            - cell "4.5" [ref=e403]
            - cell "Pass" [ref=e404]
          - row [ref=e405]:
            - cell "Roast on Steamed milk / Toffee tint" [ref=e406]
            - cell "Secondary button label, links in action color" [ref=e407]
            - cell "7.83 / 5.97" [ref=e408]
            - cell "4.5" [ref=e409]
            - cell "Pass" [ref=e410]
          - row [ref=e411]:
            - 'cell "Steam blue #0868A0 on Steamed milk / Oat" [ref=e412]'
            - cell "Inline links" [ref=e413]
            - cell "5.70 / 5.29" [ref=e414]
            - cell "4.5" [ref=e415]
            - cell "Pass" [ref=e416]
          - row [ref=e417]:
            - 'cell "Oat #F8F0E0 on Espresso #281810" [ref=e418]'
            - cell "Toast, tablet top bar, reversed logo" [ref=e419]
            - cell "15.09" [ref=e420]
            - cell "4.5" [ref=e421]
            - cell "Pass" [ref=e422]
          - row [ref=e423]:
            - 'cell "Espresso on Crema gold #E8A838" [ref=e424]'
            - cell "Text on an accent chip" [ref=e425]
            - cell "8.21" [ref=e426]
            - cell "4.5" [ref=e427]
            - cell "Pass" [ref=e428]
          - row [ref=e429]:
            - 'cell "Slate #305890 / Moss #307028 on their tints" [ref=e430]'
            - 'cell "Info text on #E0E8F0 / success text on #E8F0E0" [ref=e431]'
            - cell "5.80 / 5.17" [ref=e432]
            - cell "4.5" [ref=e433]
            - cell "Pass" [ref=e434]
          - row [ref=e435]:
            - 'cell "Warning text #804000 on #F8E8B8 / Cherry on #F8E0D8" [ref=e436]'
            - cell "Warning text / error text" [ref=e437]
            - cell "6.49 / 5.76" [ref=e438]
            - cell "4.5" [ref=e439]
            - cell "Pass" [ref=e440]
          - row [ref=e441]:
            - columnheader "UI parts (borders, rings, edges, fills)" [ref=e442]
          - row [ref=e443]:
            - 'cell "Cocoa #887058 vs Steamed milk / Oat / Parchment" [ref=e444]'
            - cell "Input, stepper and option edges" [ref=e445]
            - cell "4.42 / 4.11 / 3.82" [ref=e446]
            - cell "3" [ref=e447]
            - cell "Pass" [ref=e448]
          - row [ref=e449]:
            - cell "Steam blue ring vs Oat / Steamed milk / Parchment" [ref=e450]
            - cell "Focus ring" [ref=e451]
            - cell "5.29 / 5.70 / 4.92" [ref=e452]
            - cell "3" [ref=e453]
            - cell "Pass" [ref=e454]
          - row [ref=e455]:
            - cell "Steam blue ring vs Toffee tint / warning tint" [ref=e456]
            - cell "Focus ring on a selected row / attention card" [ref=e457]
            - cell "4.35 / 4.92" [ref=e458]
            - cell "3" [ref=e459]
            - cell "Pass" [ref=e460]
          - row [ref=e461]:
            - 'cell "Steam light #88C8E8 ring vs Espresso" [ref=e462]'
            - cell "Focus ring on dark surfaces" [ref=e463]
            - cell "9.34" [ref=e464]
            - cell "3" [ref=e465]
            - cell "Pass" [ref=e466]
          - row [ref=e467]:
            - cell "Roast fill vs Oat / Steamed milk / Toffee tint" [ref=e468]
            - cell "Primary button, secondary edge, selected border" [ref=e469]
            - cell "7.28 / 7.83 / 5.97" [ref=e470]
            - cell "3" [ref=e471]
            - cell "Pass" [ref=e472]
          - row [ref=e473]:
            - 'cell "Warning #985000 vs warning tint / Steamed milk / Oat" [ref=e474]'
            - cell "Attention card edge, flag icon" [ref=e475]
            - cell "4.94 / 5.72 / 5.32" [ref=e476]
            - cell "3" [ref=e477]
            - cell "Pass" [ref=e478]
          - row [ref=e479]:
            - cell "Strong tones vs their tints" [ref=e480]
            - 'cell "Info #305890 5.80; success #307028 5.17; error #B00030 5.76 (6.90 on Steamed milk)" [ref=e481]'
            - cell "5.17 to 5.80" [ref=e482]
            - cell "3" [ref=e483]
            - cell "Pass" [ref=e484]
      - heading "Order status fills" [level=3] [ref=e485]
      - table [ref=e487]:
        - rowgroup [ref=e488]:
          - row [ref=e489]:
            - columnheader "Status (icon + label)" [ref=e490]
            - columnheader "Fill" [ref=e491]
            - columnheader "White text on fill (4.5)" [ref=e492]
            - columnheader "Fill vs Steamed milk (3)" [ref=e493]
            - columnheader "vs Oat (3)" [ref=e494]
            - columnheader "vs attention tint (3)" [ref=e495]
            - columnheader "AA" [ref=e496]
        - rowgroup [ref=e497]:
          - row [ref=e498]:
            - cell "Received (inbox)" [ref=e499]
            - cell "#305890" [ref=e500]
            - cell "7.18" [ref=e502]
            - cell "6.81" [ref=e503]
            - cell "6.33" [ref=e504]
            - cell "5.89" [ref=e505]
            - cell "Pass" [ref=e506]
          - row [ref=e507]:
            - cell "Being made (coffee)" [ref=e508]
            - cell "#883878" [ref=e509]
            - cell "7.28" [ref=e511]
            - cell "6.91" [ref=e512]
            - cell "6.42" [ref=e513]
            - cell "5.97" [ref=e514]
            - cell "Pass" [ref=e515]
          - row [ref=e516]:
            - cell "Ready (bell-ring)" [ref=e517]
            - cell "#307028" [ref=e518]
            - cell "6.04" [ref=e520]
            - cell "5.73" [ref=e521]
            - cell "5.33" [ref=e522]
            - cell "4.95" [ref=e523]
            - cell "Pass" [ref=e524]
          - row [ref=e525]:
            - cell "Picked up (circle-check)" [ref=e526]
            - cell "#685848" [ref=e527]
            - cell "6.82" [ref=e529]
            - cell "6.47" [ref=e530]
            - cell "6.02" [ref=e531]
            - cell "5.59" [ref=e532]
            - cell "Pass" [ref=e533]
          - row [ref=e534]:
            - cell "Canceled (circle-x)" [ref=e535]
            - cell "#B00030" [ref=e536]
            - cell "7.26" [ref=e538]
            - cell "6.90" [ref=e539]
            - cell "6.41" [ref=e540]
            - cell "5.96" [ref=e541]
            - cell "Pass" [ref=e542]
      - paragraph [ref=e543]: "Not claimed for contrast: Crema gold (1.97 on Steamed milk) is decoration only, never text or a meaningful edge; Biscuit is decorative dividers only; Cocoa is for edges, not text (4.42 is below the 4.5 text need)."
    - region "5. Type pairing" [ref=e544]:
      - heading "5. Type pairing" [level=2] [ref=e545]
      - paragraph [ref=e546]:
        - strong [ref=e547]: "Display and headings: Fraunces"
        - text: (SIL OFL), a soft "wonky" serif with warm, rounded terminals.
        - strong [ref=e548]: "Text and controls: Public Sans"
        - text: "(SIL OFL), a plain, sturdy sans that stays clear at 14 px. Fallback stack (what this page renders offline): headings"
        - code [ref=e549]: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, Georgia, serif"
        - text: ; text
        - code [ref=e550]: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif
        - text: (the design system's current stack). Sizes, weights and line heights follow the existing scale roles unchanged. Tabular figures must be confirmed in the final font files for prices, times and order numbers.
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
            - cell "Fraunces" [ref=e568]
          - row [ref=e569]:
            - cell "Heading" [ref=e570]
            - cell "--type-heading-size" [ref=e571]
            - cell "24 / 28 px" [ref=e572]
            - cell "700" [ref=e573]
            - cell "1.25" [ref=e574]
            - cell "Fraunces" [ref=e575]
          - row [ref=e576]:
            - cell "Title" [ref=e577]
            - cell "--type-title-size" [ref=e578]
            - cell "20 / 24 px" [ref=e579]
            - cell "600" [ref=e580]
            - cell "1.25" [ref=e581]
            - cell "Fraunces" [ref=e582]
          - row [ref=e583]:
            - cell "Body" [ref=e584]
            - cell "--type-body-size" [ref=e585]
            - cell "16 / 18 px" [ref=e586]
            - cell "400" [ref=e587]
            - cell "1.5" [ref=e588]
            - cell "Public Sans" [ref=e589]
          - row [ref=e590]:
            - cell "Label (buttons, badges 700)" [ref=e591]
            - cell "--type-label-size" [ref=e592]
            - cell "16 / 18 px" [ref=e593]
            - cell "600 (700)" [ref=e594]
            - cell "1.5" [ref=e595]
            - cell "Public Sans" [ref=e596]
          - row [ref=e597]:
            - cell "Caption" [ref=e598]
            - cell "--type-caption-size" [ref=e599]
            - cell "14 / 16 px" [ref=e600]
            - cell "400" [ref=e601]
            - cell "1.5" [ref=e602]
            - cell "Public Sans" [ref=e603]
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
      - region "Phone mockups, scroll sideways on small screens" [ref=e625]:
        - generic [ref=e626]:
          - figure "Menu card, unavailable item tag, cart and the primary button." [ref=e627]:
            - generic [ref=e629]:
              - generic [ref=e630]:
                - img "LEVEL Brew" [ref=e631]
                - button "Cart, 2 items" [ref=e633] [cursor=pointer]:
                  - generic [ref=e636]: "2"
              - generic [ref=e637]:
                - heading "Menu" [level=4] [ref=e638]
                - article [ref=e639]:
                  - img "Flat white photo placeholder" [ref=e640]
                  - generic [ref=e643]:
                    - heading "Flat white" [level=5] [ref=e644]
                    - paragraph [ref=e645]: Double shot, steamed milk.
                    - paragraph [ref=e646]: $4.50
                  - button "Add" [ref=e647] [cursor=pointer]
                - article [ref=e648]:
                  - img "Cold brew photo placeholder" [ref=e649]
                  - generic [ref=e652]:
                    - generic [ref=e653]:
                      - heading "Cold brew" [level=5] [ref=e654]
                      - paragraph [ref=e655]: $5.00
                    - generic [ref=e656]: Unavailable
                - region "Your cart" [ref=e659]:
                  - heading "Your cart" [level=4] [ref=e660]
                  - list [ref=e661]:
                    - listitem [ref=e662]:
                      - generic [ref=e663]: 1 x Flat white
                      - generic [ref=e664]: $4.50
                    - listitem [ref=e665]:
                      - generic [ref=e666]: 1 x Oat cortado
                      - generic [ref=e667]: $4.75
                  - separator [ref=e668]
                  - paragraph [ref=e669]:
                    - generic [ref=e670]: Total
                    - generic [ref=e671]: $9.25
                  - paragraph [ref=e672]: Pickup at 7:45 AM
                  - button "Pay and place order" [ref=e673] [cursor=pointer]
          - figure "Order page with the status Ready (label and icon, not color alone)." [ref=e675]:
            - generic [ref=e677]:
              - img "LEVEL Brew" [ref=e679]
              - generic [ref=e681]:
                - heading "Order 42" [level=4] [ref=e682]
                - status [ref=e683]:
                  - generic [ref=e686]:
                    - generic [ref=e687]: Ready
                    - paragraph [ref=e690]: Your order is ready. Pick it up at the counter.
                    - paragraph [ref=e691]: Marked ready at 7:41 AM
                - region "Order details" [ref=e692]:
                  - heading "Your order" [level=5] [ref=e693]
                  - list [ref=e694]:
                    - listitem [ref=e695]:
                      - generic [ref=e696]: 1 x Flat white
                      - generic [ref=e697]: $4.50
                    - listitem [ref=e698]:
                      - generic [ref=e699]: 1 x Oat cortado
                      - generic [ref=e700]: $4.75
                  - separator [ref=e701]
                  - paragraph [ref=e702]:
                    - generic [ref=e703]: Pickup
                    - generic [ref=e704]: 7:45 AM
                - generic [ref=e705]:
                  - paragraph [ref=e706]: Selected option row (shows the selected tokens)
                  - paragraph [ref=e707]: Oat milk +$0.50
                - button "Back to menu" [ref=e708] [cursor=pointer]
      - heading "Barista counter tablet, 1194 x 834 landscape" [level=3] [ref=e710]
      - region "Tablet mockup, scrolls sideways on small screens" [ref=e711]:
        - generic [ref=e713]:
          - generic [ref=e714]:
            - img "LEVEL Brew" [ref=e715]
            - generic [ref=e717]: 7:42 AM
          - generic [ref=e718]:
            - status [ref=e719]:
              - paragraph [ref=e723]: Back online.
            - generic [ref=e724]:
              - region "Received" [ref=e725]:
                - heading "Received 2" [level=4] [ref=e726]:
                  - text: Received
                  - generic [ref=e727]: "2"
                - generic [ref=e728]:
                  - article [ref=e729]:
                    - generic [ref=e730]:
                      - generic [ref=e731]: Order 42
                      - generic [ref=e732]: Received
                    - paragraph [ref=e735]: Maya
                    - list [ref=e736]:
                      - listitem [ref=e737]: 1 x Flat white
                      - listitem [ref=e738]: 1 x Oat cortado
                    - paragraph [ref=e739]: Pickup 7:45 AM
                    - button "Start making" [ref=e740] [cursor=pointer]
                  - article [ref=e741]:
                    - generic [ref=e742]:
                      - generic [ref=e743]: Order 43
                      - generic [ref=e744]: Received
                    - paragraph [ref=e747]: Priya
                    - paragraph [ref=e748]:
                      - generic [ref=e749]: Check this order
                    - button "Got it" [ref=e752] [cursor=pointer]
              - region "Being made" [ref=e753]:
                - heading "Being made 1" [level=4] [ref=e754]:
                  - text: Being made
                  - generic [ref=e755]: "1"
                - article [ref=e757]:
                  - generic [ref=e758]:
                    - generic [ref=e759]: Order 41
                    - generic [ref=e760]: Being made
                  - paragraph [ref=e763]: Jordan
                  - list [ref=e764]:
                    - listitem [ref=e765]: 1 x Cortado
                    - listitem [ref=e766]: 1 x Almond croissant
                  - paragraph [ref=e767]: Started 7:36 AM
                  - button "Mark ready" [ref=e768] [cursor=pointer]
              - region "Ready" [ref=e769]:
                - heading "Ready 1" [level=4] [ref=e770]:
                  - text: Ready
                  - generic [ref=e771]: "1"
                - article [ref=e773]:
                  - generic [ref=e774]:
                    - generic [ref=e775]: Order 40
                    - generic [ref=e776]: Ready
                  - paragraph [ref=e779]: Sam
                  - list [ref=e780]:
                    - listitem [ref=e781]: 2 x Cold brew
                  - paragraph [ref=e782]: Ready 7:38 AM
                  - button "Mark picked up" [ref=e783] [cursor=pointer]
    - region "7. Voice and tone (sample copy, US English; UX owns final wording)" [ref=e784]:
      - heading "7. Voice and tone (sample copy, US English; UX owns final wording)" [level=2] [ref=e785]
      - paragraph [ref=e786]:
        - strong [ref=e787]: Warm, plain and unhurried.
        - text: "Short sentences, first person plural (\"we\"), no exclamation marks, no jargon. Tagline idea: \"Brewed steady.\""
      - generic [ref=e788]:
        - blockquote [ref=e789]:
          - generic [ref=e790]: Ready push, title
          - text: Order 42 is ready
        - blockquote [ref=e791]:
          - generic [ref=e792]: Ready push, body
          - text: Come on by. We've set it on the counter for you.
        - blockquote [ref=e793]:
          - generic [ref=e794]: Closed message
          - text: We're closed for now. Ordering ahead opens at 7:00 AM, and your cart is saved.
        - blockquote [ref=e795]:
          - generic [ref=e796]: Empty state (cart)
          - text: Your cart is empty. Pick something from the menu and we'll take it from there.
    - region "8. Dos and don'ts" [ref=e797]:
      - heading "8. Dos and don'ts" [level=2] [ref=e798]
      - generic [ref=e799]:
        - generic [ref=e800]:
          - heading "Do" [level=3] [ref=e801]
          - list [ref=e802]:
            - listitem [ref=e803]: Set text in Espresso on Oat or Steamed milk; use Mocha for hints.
            - listitem [ref=e804]: Keep gold for the level line, the icon and big decorative moments, with Espresso beside it.
            - listitem [ref=e805]: Pair every status color with its icon and label.
            - listitem [ref=e806]: Use the one-color stamp on kraft cups, bags and the window.
            - listitem [ref=e807]: Keep corners soft (12 px buttons, 20 px cards) and spacing generous.
        - generic [ref=e808]:
          - heading "Don't" [level=3] [ref=e809]
          - list [ref=e810]:
            - listitem [ref=e811]: Don't set text in gold or Cocoa on cream (gold is 1.97:1, Cocoa 4.42:1).
            - listitem [ref=e812]: Don't put the wordmark on a photo without a solid Espresso or Oat panel behind it.
            - listitem [ref=e813]: Don't use Roast brown and Cherry next to each other to tell "primary" from "cancel"; the icon and label do that job.
            - listitem [ref=e814]: Don't stretch, outline or recolor the logo, or add coffee-bean clip art.
            - listitem [ref=e815]: Don't use the display serif below 20 px or for buttons and prices.
    - paragraph [ref=e816]:
      - link "Back to the overview and comparison" [ref=e817] [cursor=pointer]:
        - /url: index.html
```

# Test source

```ts
  304 |       const samples = await sampleText(page);
  305 |       const uniq = new Map<string, { s: TextSample; n: number; ratio: number; need: number; fgHex: string; bgHex: string }>();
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
> 404 |       expect.soft(roleFails.map((r) => `${r.fg} on ${r.bg} (${r.use}): ${r.ratio.toFixed(3)} < ${r.need}`), 'role pairs below AA').toEqual([]);
      |                                                                                                                                    ^ Error: role pairs below AA
  405 |       expect.soft(textFails.map((r) => `${r.fgHex} on ${r.bgHex} ${r.s.size}px "${r.s.text}" ${r.ratio.toFixed(2)} < ${r.need} (${r.s.path})`), 'rendered text below AA').toEqual([]);
  406 |       expect.soft(iconFails.map((i) => `${i.where}: icon ${i.fgHex} on ${i.bgHex} = ${i.ratio.toFixed(2)}`), 'icons below 3:1 against their background (WCAG 1.4.11)').toEqual([]);
  407 |       expect.soft(focusFails.map((f) => `${f.el} ring ${f.ring} ${f.width}px on ${f.bgHex}: ${f.ratio.toFixed(2)}`), 'focus rings below 3:1 or missing').toEqual([]);
  408 |     });
  409 |   }
  410 | });
  411 | 
```