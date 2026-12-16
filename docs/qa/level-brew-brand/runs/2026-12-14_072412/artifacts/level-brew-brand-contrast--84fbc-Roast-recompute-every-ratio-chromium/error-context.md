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
        - term [ref=e26]: Update 2026-12-14
        - definition [ref=e27]:
          - strong [ref=e28]: Direction A was chosen.
          - text: Final values (with two small changes to the link and focus blue, see the file) are in
          - link "direction-a-final-values.md" [ref=e29] [cursor=pointer]:
            - /url: direction-a-final-values.md
          - text: ; app icon files are in
          - link "icon/" [ref=e30] [cursor=pointer]:
            - /url: icon/index.html
          - text: ". The mockups below no longer draw a wordmark or an app bar: the wordmark appears in the apps only on the app icon and the Home Screen. The palette and role table on this page are the board as drawn, so two values here (link and focus, #0868A0) differ from the final values (#086090)."
        - term [ref=e31]: Proposed additions
        - definition [ref=e32]:
          - code [ref=e33]: "--color-accent"
          - text: (Crema gold, decorative only) and
          - code [ref=e34]: "--font-family-display"
          - text: (heading font). Shape values for the existing
          - code [ref=e35]: "--radius-*"
          - text: roles are rounder than today.
    - region "1. Wordmark and logo concepts" [ref=e36]:
      - heading "1. Wordmark and logo concepts" [level=2] [ref=e37]
      - paragraph [ref=e38]:
        - text: "\"LEVEL\" is drawn from strokes (every letter is a straight line, so it survives any size and any renderer). \"Brew\" is set in the display font; final artwork must outline the real font. Each concept is shown full color, one color and reversed."
        - strong [ref=e39]: "Minimum size:"
        - text: "A1 96 px / 25 mm wide, A2 112 px / 30 mm, the stamp A3 64 px / 18 mm. Below that use the app icon mark. Clear space: the height of the letter \"E\" on all sides."
      - generic [ref=e40]:
        - article [ref=e41]:
          - heading "A1. Crema line" [level=3] [ref=e42]
          - paragraph [ref=e43]: Soft rounded LEVEL over a flat gold line (the level of a perfect pour) and an italic Brew.
          - generic [ref=e44]:
            - generic [ref=e45]:
              - generic [ref=e46]: Full color
              - img "LEVEL Brew logo A1, full color" [ref=e47]
              - img "LEVEL Brew logo A1 at minimum size, 96 pixels" [ref=e49]
              - generic [ref=e51]: Minimum size, 96 px wide
            - generic [ref=e52]:
              - generic [ref=e53]: One color
              - img "LEVEL Brew logo A1, one color" [ref=e54]
            - generic [ref=e56]:
              - generic [ref=e57]: Reversed
              - img "LEVEL Brew logo A1, reversed" [ref=e58]
        - article [ref=e60]:
          - heading "A2. Cup level" [level=3] [ref=e61]
          - paragraph [ref=e62]: A cup with its liquid line drawn flat, beside the wordmark. Works as a horizontal lockup for headers.
          - generic [ref=e63]:
            - generic [ref=e64]:
              - generic [ref=e65]: Full color
              - img "LEVEL Brew logo A2, full color" [ref=e66]
              - img "LEVEL Brew logo A2 at minimum size, 112 pixels" [ref=e68]
              - generic [ref=e70]: Minimum size, 112 px wide
            - generic [ref=e71]:
              - generic [ref=e72]: One color
              - img "LEVEL Brew logo A2, one color" [ref=e73]
            - generic [ref=e75]:
              - generic [ref=e76]: Reversed
              - img "LEVEL Brew logo A2, reversed" [ref=e77]
        - article [ref=e79]:
          - heading "A3. Stamp" [level=3] [ref=e80]
          - paragraph [ref=e81]: A round seal for cups, bags, stickers and the counter. Pairs with A1 or A2 on packaging.
          - generic [ref=e82]:
            - generic [ref=e83]:
              - generic [ref=e84]: Full color
              - img "LEVEL Brew stamp A3, full color" [ref=e85]
              - img "LEVEL Brew stamp A3 at minimum size, 64 pixels" [ref=e87]
              - generic [ref=e89]: Minimum size, 64 px wide
            - generic [ref=e90]:
              - generic [ref=e91]: One color
              - img "LEVEL Brew stamp A3, one color" [ref=e92]
            - generic [ref=e94]:
              - generic [ref=e95]: Reversed
              - img "LEVEL Brew stamp A3, reversed" [ref=e96]
    - region "2. App icon concept (Home Screen and favicon)" [ref=e98]:
      - heading "2. App icon concept (Home Screen and favicon)" [level=2] [ref=e99]
      - paragraph [ref=e100]: Cream cup and steam on Espresso, with the gold level line. Art is a full-bleed square (the phone applies its own corner mask). The favicon is a simpler, bolder drawing so it holds at 16 px.
      - generic [ref=e101]:
        - figure [ref=e102]:
          - img "App icon, 180 by 180, full-bleed square" [ref=e103]
          - text: 180 x 180, full-bleed art
        - figure [ref=e105]:
          - img "App icon with the phone's rounded mask applied" [ref=e107]
          - text: As it appears on a Home Screen
        - figure [ref=e109]:
          - img "Favicon at 32 pixels" [ref=e110]
          - text: Favicon 32
        - figure [ref=e112]:
          - img "Favicon at 16 pixels" [ref=e113]
          - text: Favicon 16
        - figure [ref=e115]:
          - generic [ref=e116]: LEVEL Brew
          - text: In a browser tab
    - region "3. Palette and the role each color fills" [ref=e120]:
      - heading "3. Palette and the role each color fills" [level=2] [ref=e121]
      - paragraph [ref=e122]:
        - text: Every color maps to an existing role in
        - code [ref=e123]: tokens.css
        - text: ", except the one marked Proposed. Several roles share one value on purpose (fewer colors to keep consistent)."
      - generic [ref=e124]:
        - heading "Surfaces and text" [level=3] [ref=e125]
        - list [ref=e126]:
          - listitem [ref=e127]:
            - generic [ref=e128]: Aa
            - generic [ref=e129]:
              - generic [ref=e130]: Oat
              - generic [ref=e131]: "#F8F0E0"
              - generic [ref=e132]: "--color-bg-page; --color-text-inverse"
          - listitem [ref=e133]:
            - generic [ref=e134]: Aa
            - generic [ref=e135]:
              - generic [ref=e136]: Steamed milk
              - generic [ref=e137]: "#FFF8F0"
              - generic [ref=e138]: "--color-surface"
          - listitem [ref=e139]:
            - generic [ref=e140]: Aa
            - generic [ref=e141]:
              - generic [ref=e142]: Parchment
              - generic [ref=e143]: "#F0E8D8"
              - generic [ref=e144]: "--color-surface-sunken; --color-neutral-subtle"
          - listitem [ref=e145]:
            - generic [ref=e146]: Aa
            - generic [ref=e147]:
              - generic [ref=e148]: Dust
              - generic [ref=e149]: "#E0D8C8"
              - generic [ref=e150]: "--color-surface-disabled"
          - listitem [ref=e151]:
            - generic [ref=e152]: Aa
            - generic [ref=e153]:
              - generic [ref=e154]: Espresso
              - generic [ref=e155]: "#281810"
              - generic [ref=e156]: "--color-text; --color-surface-inverse"
          - listitem [ref=e157]:
            - generic [ref=e158]: Aa
            - generic [ref=e159]:
              - generic [ref=e160]: Mocha
              - generic [ref=e161]: "#685848"
              - generic [ref=e162]: "--color-text-muted; --color-neutral-strong and -text; Picked up status"
          - listitem [ref=e163]:
            - generic [ref=e165]:
              - generic [ref=e166]: Cocoa
              - generic [ref=e167]: "#887058"
              - generic [ref=e168]: "--color-border-control; --color-text-disabled (borders only, never body text)"
          - listitem [ref=e169]:
            - generic [ref=e171]:
              - generic [ref=e172]: Biscuit
              - generic [ref=e173]: "#E8D8C0"
              - generic [ref=e174]: "--color-border-subtle (decorative dividers only)"
      - generic [ref=e175]:
        - heading "Actions, focus and links" [level=3] [ref=e176]
        - list [ref=e177]:
          - listitem [ref=e178]:
            - generic [ref=e179]: Aa
            - generic [ref=e180]:
              - generic [ref=e181]: Roast
              - generic [ref=e182]: "#784018"
              - generic [ref=e183]: "--color-action-primary; --color-selected-border"
          - listitem [ref=e184]:
            - generic [ref=e185]: Aa
            - generic [ref=e186]:
              - generic [ref=e187]: Dark roast
              - generic [ref=e188]: "#603010"
              - generic [ref=e189]: "--color-action-primary-hover"
          - listitem [ref=e190]:
            - generic [ref=e191]: Aa
            - generic [ref=e192]:
              - generic [ref=e193]: Char
              - generic [ref=e194]: "#482008"
              - generic [ref=e195]: "--color-action-primary-active"
          - listitem [ref=e196]:
            - generic [ref=e197]: Aa
            - generic [ref=e198]:
              - generic [ref=e199]: Toffee tint
              - generic [ref=e200]: "#F0D8B8"
              - generic [ref=e201]: "--color-action-primary-subtle; --color-selected-bg"
          - listitem [ref=e202]:
            - generic [ref=e203]: Link
            - generic [ref=e204]:
              - generic [ref=e205]: Steam blue
              - generic [ref=e206]: "#0868A0"
              - generic [ref=e207]: "--color-focus; --color-text-link"
          - listitem [ref=e208]:
            - generic [ref=e209]: Focus
            - generic [ref=e210]:
              - generic [ref=e211]: Steam light
              - generic [ref=e212]: "#88C8E8"
              - generic [ref=e213]: "--color-focus-inverse"
          - listitem [ref=e214]:
            - generic [ref=e215]: Aa
            - generic [ref=e216]:
              - generic [ref=e217]: Cherry
              - generic [ref=e218]: "#B00030"
              - generic [ref=e219]: "--color-action-destructive; error; Canceled status"
          - listitem [ref=e220]:
            - generic [ref=e221]: Aa
            - generic [ref=e222]:
              - generic [ref=e223]: Crema gold (Proposed)
              - generic [ref=e224]: "#E8A838"
              - generic [ref=e225]: "--color-accent (new role). Decorative only; text on it is Espresso"
      - generic [ref=e226]:
        - heading "Tones (banners, notices)" [level=3] [ref=e227]
        - list [ref=e228]:
          - listitem [ref=e229]:
            - generic [ref=e230]: Info
            - generic [ref=e231]:
              - generic [ref=e232]: Info
              - generic [ref=e233]: "#305890 on #E0E8F0"
              - generic [ref=e234]: "--color-info-strong / -text on -subtle"
          - listitem [ref=e235]:
            - generic [ref=e236]: Success
            - generic [ref=e237]:
              - generic [ref=e238]: Success
              - generic [ref=e239]: "#307028 on #E8F0E0"
              - generic [ref=e240]: "--color-success-strong / -text on -subtle"
          - listitem [ref=e241]:
            - generic [ref=e242]: Warning
            - generic [ref=e243]:
              - generic [ref=e244]: Warning
              - generic [ref=e245]: "#985000 / #804000 on #F8E8B8"
              - generic [ref=e246]: "--color-warning-strong (icon, edge), -text; -subtle also --color-attention-bg"
          - listitem [ref=e247]:
            - generic [ref=e248]: Error
            - generic [ref=e249]:
              - generic [ref=e250]: Error
              - generic [ref=e251]: "#B00030 on #F8E0D8"
              - generic [ref=e252]: "--color-error-strong / -text on -subtle"
      - generic [ref=e253]:
        - heading "Order status (white label and icon on every fill)" [level=3] [ref=e254]
        - generic [ref=e255]:
          - generic [ref=e256]: Received
          - generic [ref=e259]: Being made
          - generic [ref=e262]: Ready
          - generic [ref=e265]: Picked up
          - generic [ref=e268]: Canceled
        - paragraph [ref=e271]: "Same chips in grayscale: still told apart by label and icon (inbox, cup, bell, check circle, x circle), not by color."
        - generic [aria-hidden] [ref=e272]:
          - generic [ref=e273]: Received
          - generic [ref=e276]: Being made
          - generic [ref=e279]: Ready
          - generic [ref=e282]: Picked up
          - generic [ref=e285]: Canceled
        - list [ref=e288]:
          - listitem [ref=e289]:
            - generic [ref=e290]: Received
            - generic [ref=e291]:
              - generic [ref=e292]: Slate
              - generic [ref=e293]: "#305890"
              - generic [ref=e294]: "--color-status-received; icon inbox"
          - listitem [ref=e295]:
            - generic [ref=e296]: Being made
            - generic [ref=e297]:
              - generic [ref=e298]: Plum
              - generic [ref=e299]: "#883878"
              - generic [ref=e300]: "--color-status-being-made; icon coffee"
          - listitem [ref=e301]:
            - generic [ref=e302]: Ready
            - generic [ref=e303]:
              - generic [ref=e304]: Moss
              - generic [ref=e305]: "#307028"
              - generic [ref=e306]: "--color-status-ready; icon bell-ring"
          - listitem [ref=e307]:
            - generic [ref=e308]: Picked up
            - generic [ref=e309]:
              - generic [ref=e310]: Mocha
              - generic [ref=e311]: "#685848"
              - generic [ref=e312]: "--color-status-picked-up; icon circle-check"
          - listitem [ref=e313]:
            - generic [ref=e314]: Canceled
            - generic [ref=e315]:
              - generic [ref=e316]: Cherry
              - generic [ref=e317]: "#B00030"
              - generic [ref=e318]: "--color-status-cancelled; icon circle-x"
      - generic [ref=e319]:
        - heading "Button states" [level=3] [ref=e320]
        - generic [ref=e321]:
          - button "Default" [ref=e322] [cursor=pointer]
          - button "Hover" [ref=e323] [cursor=pointer]
          - button "Pressed" [ref=e324] [cursor=pointer]
          - button "Focus" [ref=e325] [cursor=pointer]
          - button "Disabled" [disabled] [ref=e326]
          - button "Secondary" [ref=e327] [cursor=pointer]
    - region "4. Contrast (WCAG 2.2 AA)" [ref=e328]:
      - heading "4. Contrast (WCAG 2.2 AA)" [level=2] [ref=e329]
      - paragraph [ref=e330]:
        - text: Computed with the WCAG 2.x relative-luminance formula (sRGB channels linearized; ratio = (L1 + 0.05) / (L2 + 0.05)) and truncated, never rounded up, to two decimals. Text needs 4.5:1; borders, focus rings, icons and fills that carry meaning need 3:1. The hand calculation has been done to five decimals of luminance; re-run it with a script before the values go into
        - code [ref=e331]: tokens.css
        - text: . Every row passes.
      - table [ref=e333]:
        - rowgroup [ref=e334]:
          - row [ref=e335]:
            - columnheader "Pair (foreground on background)" [ref=e336]
            - columnheader "Used for" [ref=e337]
            - columnheader "Ratio" [ref=e338]
            - columnheader "Needs" [ref=e339]
            - columnheader "AA" [ref=e340]
        - rowgroup [ref=e341]:
          - row [ref=e342]:
            - columnheader "Text" [ref=e343]
          - row [ref=e344]:
            - 'cell "Espresso #281810 on Steamed milk #FFF8F0" [ref=e345]'
            - cell "Body and headings on cards" [ref=e346]
            - cell "16.23" [ref=e347]
            - cell "4.5" [ref=e348]
            - cell "Pass" [ref=e349]
          - row [ref=e350]:
            - 'cell "Espresso on Oat #F8F0E0" [ref=e351]'
            - cell "Body on the page" [ref=e352]
            - cell "15.09" [ref=e353]
            - cell "4.5" [ref=e354]
            - cell "Pass" [ref=e355]
          - row [ref=e356]:
            - 'cell "Espresso on Parchment #F0E8D8" [ref=e357]'
            - cell "Sunken areas, neutral tags" [ref=e358]
            - cell "14.03" [ref=e359]
            - cell "4.5" [ref=e360]
            - cell "Pass" [ref=e361]
          - row [ref=e362]:
            - 'cell "Espresso on Toffee tint #F0D8B8" [ref=e363]'
            - cell "Selected option row" [ref=e364]
            - cell "12.39" [ref=e365]
            - cell "4.5" [ref=e366]
            - cell "Pass" [ref=e367]
          - row [ref=e368]:
            - 'cell "Espresso on info tint #E0E8F0 / success tint #E8F0E0" [ref=e369]'
            - cell "Info banner / success banner, Ready alert" [ref=e370]
            - cell "13.81 / 14.63" [ref=e371]
            - cell "4.5" [ref=e372]
            - cell "Pass" [ref=e373]
          - row [ref=e374]:
            - 'cell "Espresso on warning tint #F8E8B8 / error tint #F8E0D8" [ref=e375]'
            - cell "Warning, attention card / error banner" [ref=e376]
            - cell "14.02 / 13.55" [ref=e377]
            - cell "4.5" [ref=e378]
            - cell "Pass" [ref=e379]
          - row [ref=e380]:
            - 'cell "Mocha #685848 on Steamed milk / Oat" [ref=e381]'
            - cell "Hints, meta, timestamps" [ref=e382]
            - cell "6.47 / 6.02" [ref=e383]
            - cell "4.5" [ref=e384]
            - cell "Pass" [ref=e385]
          - row [ref=e386]:
            - cell "Mocha on Parchment / Toffee tint" [ref=e387]
            - cell "Neutral tag text / price on selected row" [ref=e388]
            - cell "5.60 / 4.94" [ref=e389]
            - cell "4.5" [ref=e390]
            - cell "Pass" [ref=e391]
          - row [ref=e392]:
            - 'cell "Mocha on warning tint / Dust #E0D8C8" [ref=e393]'
            - cell "Timestamp on attention card / reason on a blocked option" [ref=e394]
            - cell "5.59 / 4.81" [ref=e395]
            - cell "4.5" [ref=e396]
            - cell "Pass" [ref=e397]
          - row [ref=e398]:
            - 'cell "White on Roast #784018 / hover #603010 / pressed #482008" [ref=e399]'
            - cell "Primary button label" [ref=e400]
            - cell "8.25 / 10.89 / 14.13" [ref=e401]
            - cell "4.5" [ref=e402]
            - cell "Pass" [ref=e403]
          - row [ref=e404]:
            - 'cell "White on Cherry #B00030 / hover #880028" [ref=e405]'
            - cell "Destructive button label" [ref=e406]
            - cell "7.26 / 10.10" [ref=e407]
            - cell "4.5" [ref=e408]
            - cell "Pass" [ref=e409]
          - row [ref=e410]:
            - cell "Roast on Steamed milk / Toffee tint" [ref=e411]
            - cell "Secondary button label, links in action color" [ref=e412]
            - cell "7.83 / 5.97" [ref=e413]
            - cell "4.5" [ref=e414]
            - cell "Pass" [ref=e415]
          - row [ref=e416]:
            - 'cell "Steam blue #0868A0 on Steamed milk / Oat" [ref=e417]'
            - cell "Inline links" [ref=e418]
            - cell "5.70 / 5.29" [ref=e419]
            - cell "4.5" [ref=e420]
            - cell "Pass" [ref=e421]
          - row [ref=e422]:
            - 'cell "Oat #F8F0E0 on Espresso #281810" [ref=e423]'
            - cell "Toast, tablet top bar, reversed logo" [ref=e424]
            - cell "15.09" [ref=e425]
            - cell "4.5" [ref=e426]
            - cell "Pass" [ref=e427]
          - row [ref=e428]:
            - 'cell "Espresso on Crema gold #E8A838" [ref=e429]'
            - cell "Text on an accent chip" [ref=e430]
            - cell "8.21" [ref=e431]
            - cell "4.5" [ref=e432]
            - cell "Pass" [ref=e433]
          - row [ref=e434]:
            - 'cell "Slate #305890 / Moss #307028 on their tints" [ref=e435]'
            - 'cell "Info text on #E0E8F0 / success text on #E8F0E0" [ref=e436]'
            - cell "5.80 / 5.17" [ref=e437]
            - cell "4.5" [ref=e438]
            - cell "Pass" [ref=e439]
          - row [ref=e440]:
            - 'cell "Warning text #804000 on #F8E8B8 / Cherry on #F8E0D8" [ref=e441]'
            - cell "Warning text / error text" [ref=e442]
            - cell "6.49 / 5.76" [ref=e443]
            - cell "4.5" [ref=e444]
            - cell "Pass" [ref=e445]
          - row [ref=e446]:
            - columnheader "UI parts (borders, rings, edges, fills)" [ref=e447]
          - row [ref=e448]:
            - 'cell "Cocoa #887058 vs Steamed milk / Oat / Parchment" [ref=e449]'
            - cell "Input, stepper and option edges" [ref=e450]
            - cell "4.42 / 4.11 / 3.82" [ref=e451]
            - cell "3" [ref=e452]
            - cell "Pass" [ref=e453]
          - row [ref=e454]:
            - cell "Steam blue ring vs Oat / Steamed milk / Parchment" [ref=e455]
            - cell "Focus ring" [ref=e456]
            - cell "5.29 / 5.70 / 4.92" [ref=e457]
            - cell "3" [ref=e458]
            - cell "Pass" [ref=e459]
          - row [ref=e460]:
            - cell "Steam blue ring vs Toffee tint / warning tint" [ref=e461]
            - cell "Focus ring on a selected row / attention card" [ref=e462]
            - cell "4.35 / 4.92" [ref=e463]
            - cell "3" [ref=e464]
            - cell "Pass" [ref=e465]
          - row [ref=e466]:
            - 'cell "Steam light #88C8E8 ring vs Espresso" [ref=e467]'
            - cell "Focus ring on dark surfaces" [ref=e468]
            - cell "9.34" [ref=e469]
            - cell "3" [ref=e470]
            - cell "Pass" [ref=e471]
          - row [ref=e472]:
            - cell "Roast fill vs Oat / Steamed milk / Toffee tint" [ref=e473]
            - cell "Primary button, secondary edge, selected border" [ref=e474]
            - cell "7.28 / 7.83 / 5.97" [ref=e475]
            - cell "3" [ref=e476]
            - cell "Pass" [ref=e477]
          - row [ref=e478]:
            - 'cell "Warning #985000 vs warning tint / Steamed milk / Oat" [ref=e479]'
            - cell "Attention card edge, flag icon" [ref=e480]
            - cell "4.94 / 5.72 / 5.32" [ref=e481]
            - cell "3" [ref=e482]
            - cell "Pass" [ref=e483]
          - row [ref=e484]:
            - cell "Strong tones vs their tints" [ref=e485]
            - 'cell "Info #305890 5.80; success #307028 5.17; error #B00030 5.76 (6.90 on Steamed milk)" [ref=e486]'
            - cell "5.17 to 5.80" [ref=e487]
            - cell "3" [ref=e488]
            - cell "Pass" [ref=e489]
      - heading "Order status fills" [level=3] [ref=e490]
      - table [ref=e492]:
        - rowgroup [ref=e493]:
          - row [ref=e494]:
            - columnheader "Status (icon + label)" [ref=e495]
            - columnheader "Fill" [ref=e496]
            - columnheader "White text on fill (4.5)" [ref=e497]
            - columnheader "Fill vs Steamed milk (3)" [ref=e498]
            - columnheader "vs Oat (3)" [ref=e499]
            - columnheader "vs attention tint (3)" [ref=e500]
            - columnheader "AA" [ref=e501]
        - rowgroup [ref=e502]:
          - row [ref=e503]:
            - cell "Received (inbox)" [ref=e504]
            - cell "#305890" [ref=e505]
            - cell "7.18" [ref=e507]
            - cell "6.81" [ref=e508]
            - cell "6.33" [ref=e509]
            - cell "5.89" [ref=e510]
            - cell "Pass" [ref=e511]
          - row [ref=e512]:
            - cell "Being made (coffee)" [ref=e513]
            - cell "#883878" [ref=e514]
            - cell "7.28" [ref=e516]
            - cell "6.91" [ref=e517]
            - cell "6.42" [ref=e518]
            - cell "5.97" [ref=e519]
            - cell "Pass" [ref=e520]
          - row [ref=e521]:
            - cell "Ready (bell-ring)" [ref=e522]
            - cell "#307028" [ref=e523]
            - cell "6.04" [ref=e525]
            - cell "5.73" [ref=e526]
            - cell "5.33" [ref=e527]
            - cell "4.95" [ref=e528]
            - cell "Pass" [ref=e529]
          - row [ref=e530]:
            - cell "Picked up (circle-check)" [ref=e531]
            - cell "#685848" [ref=e532]
            - cell "6.82" [ref=e534]
            - cell "6.47" [ref=e535]
            - cell "6.02" [ref=e536]
            - cell "5.59" [ref=e537]
            - cell "Pass" [ref=e538]
          - row [ref=e539]:
            - cell "Canceled (circle-x)" [ref=e540]
            - cell "#B00030" [ref=e541]
            - cell "7.26" [ref=e543]
            - cell "6.90" [ref=e544]
            - cell "6.41" [ref=e545]
            - cell "5.96" [ref=e546]
            - cell "Pass" [ref=e547]
      - paragraph [ref=e548]: "Not claimed for contrast: Crema gold (1.97 on Steamed milk) is decoration only, never text or a meaningful edge; Biscuit is decorative dividers only; Cocoa is for edges, not text (4.42 is below the 4.5 text need)."
    - region "5. Type pairing" [ref=e549]:
      - heading "5. Type pairing" [level=2] [ref=e550]
      - paragraph [ref=e551]:
        - strong [ref=e552]: "Display and headings: Fraunces"
        - text: (SIL OFL), a soft "wonky" serif with warm, rounded terminals.
        - strong [ref=e553]: "Text and controls: Public Sans"
        - text: "(SIL OFL), a plain, sturdy sans that stays clear at 14 px. Fallback stack (what this page renders offline): headings"
        - code [ref=e554]: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, Georgia, serif"
        - text: ; text
        - code [ref=e555]: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif
        - text: (the design system's current stack). Sizes, weights and line heights follow the existing scale roles unchanged. Tabular figures must be confirmed in the final font files for prices, times and order numbers.
      - table [ref=e557]:
        - rowgroup [ref=e558]:
          - row [ref=e559]:
            - columnheader "Role" [ref=e560]
            - columnheader "Token" [ref=e561]
            - columnheader "Phone / tablet" [ref=e562]
            - columnheader "Weight" [ref=e563]
            - columnheader "Line height" [ref=e564]
            - columnheader "Font" [ref=e565]
        - rowgroup [ref=e566]:
          - row [ref=e567]:
            - cell "Display (order number)" [ref=e568]
            - cell "--type-display-size" [ref=e569]
            - cell "32 / 40 px" [ref=e570]
            - cell "700" [ref=e571]
            - cell "1.15" [ref=e572]
            - cell "Fraunces" [ref=e573]
          - row [ref=e574]:
            - cell "Heading" [ref=e575]
            - cell "--type-heading-size" [ref=e576]
            - cell "24 / 28 px" [ref=e577]
            - cell "700" [ref=e578]
            - cell "1.25" [ref=e579]
            - cell "Fraunces" [ref=e580]
          - row [ref=e581]:
            - cell "Title" [ref=e582]
            - cell "--type-title-size" [ref=e583]
            - cell "20 / 24 px" [ref=e584]
            - cell "600" [ref=e585]
            - cell "1.25" [ref=e586]
            - cell "Fraunces" [ref=e587]
          - row [ref=e588]:
            - cell "Body" [ref=e589]
            - cell "--type-body-size" [ref=e590]
            - cell "16 / 18 px" [ref=e591]
            - cell "400" [ref=e592]
            - cell "1.5" [ref=e593]
            - cell "Public Sans" [ref=e594]
          - row [ref=e595]:
            - cell "Label (buttons, badges 700)" [ref=e596]
            - cell "--type-label-size" [ref=e597]
            - cell "16 / 18 px" [ref=e598]
            - cell "600 (700)" [ref=e599]
            - cell "1.5" [ref=e600]
            - cell "Public Sans" [ref=e601]
          - row [ref=e602]:
            - cell "Caption" [ref=e603]
            - cell "--type-caption-size" [ref=e604]
            - cell "14 / 16 px" [ref=e605]
            - cell "400" [ref=e606]
            - cell "1.5" [ref=e607]
            - cell "Public Sans" [ref=e608]
      - generic [ref=e609]:
        - generic [ref=e610]:
          - paragraph [ref=e611]: Order 42
          - paragraph [ref=e612]: Your order is ready
          - paragraph [ref=e613]: Flat white, oat cortado
          - paragraph [ref=e614]: "Body: pick up at the counter. Prices like $4.50 and times like 7:45 AM stay in tabular figures."
          - paragraph [ref=e615]: "Caption: placed at 7:31 AM"
          - paragraph [ref=e616]:
            - 'button "Label: Pay and place order" [ref=e617] [cursor=pointer]'
        - generic [ref=e618]:
          - paragraph [ref=e619]: Order 42
          - paragraph [ref=e620]: Received
          - paragraph [ref=e621]: Maya
          - paragraph [ref=e622]: "Body (tablet 18 px): 1 x Flat white, 1 x Oat cortado"
          - paragraph [ref=e623]: "Caption (tablet 16 px): pickup 7:45 AM"
          - paragraph [ref=e624]:
            - button "Start making" [ref=e625] [cursor=pointer]
    - region "6. Mockups" [ref=e626]:
      - heading "6. Mockups" [level=2] [ref=e627]
      - paragraph [ref=e628]: "Built only from the variables at the top of this file. Copy: button and status words are the glossary's (\"Pay and place order\", \"Start making\", \"Mark ready\", \"Ready\", \"Check this order\", \"Got it\", \"Back online.\"); everything else is sample."
      - heading "Customer phone, 390 px wide" [level=3] [ref=e629]
      - region "Phone mockups, scroll sideways on small screens" [ref=e630]:
        - generic [ref=e631]:
          - figure "Menu card, unavailable item tag, cart and the primary button." [ref=e632]:
            - generic [ref=e634]:
              - button "Cart, 2 items" [ref=e636] [cursor=pointer]:
                - generic [ref=e639]: "2"
              - generic [ref=e640]:
                - heading "Menu" [level=4] [ref=e641]
                - article [ref=e642]:
                  - img "Flat white photo placeholder" [ref=e643]
                  - generic [ref=e646]:
                    - heading "Flat white" [level=5] [ref=e647]
                    - paragraph [ref=e648]: Double shot, steamed milk.
                    - paragraph [ref=e649]: $4.50
                  - button "Add" [ref=e650] [cursor=pointer]
                - article [ref=e651]:
                  - img "Cold brew photo placeholder" [ref=e652]
                  - generic [ref=e655]:
                    - generic [ref=e656]:
                      - heading "Cold brew" [level=5] [ref=e657]
                      - paragraph [ref=e658]: $5.00
                    - generic [ref=e659]: Unavailable
                - region "Your cart" [ref=e662]:
                  - heading "Your cart" [level=4] [ref=e663]
                  - list [ref=e664]:
                    - listitem [ref=e665]:
                      - generic [ref=e666]: 1 x Flat white
                      - generic [ref=e667]: $4.50
                    - listitem [ref=e668]:
                      - generic [ref=e669]: 1 x Oat cortado
                      - generic [ref=e670]: $4.75
                  - separator [ref=e671]
                  - paragraph [ref=e672]:
                    - generic [ref=e673]: Total
                    - generic [ref=e674]: $9.25
                  - paragraph [ref=e675]: Pickup at 7:45 AM
                  - button "Pay and place order" [ref=e676] [cursor=pointer]
          - figure "Order page with the status Ready (label and icon, not color alone)." [ref=e678]:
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
          - generic [ref=e714]: 7:42 AM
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
        - text: Short sentences, first person plural ("we"), no exclamation marks, no jargon. No tagline (owner decision, 2026-12-14).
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