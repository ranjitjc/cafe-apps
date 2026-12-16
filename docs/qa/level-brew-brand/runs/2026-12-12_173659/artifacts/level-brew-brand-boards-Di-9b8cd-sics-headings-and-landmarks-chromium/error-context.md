# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/boards.spec.ts >> Direction B Graphite (design) >> page basics, headings and landmarks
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
    - text: "/ Direction B: Graphite"
  - banner [ref=e5]:
    - 'heading "Direction B: Graphite" [level=1] [ref=e6]'
    - paragraph [ref=e7]: "Modern and clean. Cool neutrals, near-black ink, one electric accent, geometric type and a heavy square wordmark. It should feel precise and dependable, like a good level: straight, flat, true."
    - generic [ref=e8]:
      - term [ref=e9]: Feature
      - definition [ref=e10]: LEVEL Brew rebrand (brand look; not applied to the apps)
      - term [ref=e11]: Board
      - definition [ref=e12]: "Direction B of three: logo concepts, app icon, palette, contrast, type, mockups, voice, dos and don'ts"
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
        - text: (Volt, used on dark surfaces and in the logo and icon only) and
        - code [ref=e28]: "--font-family-display"
        - text: (heading font). Primary action equals the text color (Ink), so hover and pressed lighten instead of darken. Shape values for
        - code [ref=e29]: "--radius-*"
        - text: are sharper than today.
  - region "1. Wordmark and logo concepts" [ref=e30]:
    - heading "1. Wordmark and logo concepts" [level=2] [ref=e31]
    - paragraph [ref=e32]:
      - text: "\"LEVEL\" is drawn from strokes: every letter is a straight line with a square end, so it survives any size, any renderer and vinyl cutting. \"Brew\" is set in the display font; final artwork must outline the real font. Each concept is shown full color, one color and reversed."
      - strong [ref=e33]: "Minimum size:"
      - text: "B1 96 px / 25 mm wide, B2 144 px / 40 mm, B3 112 px / 30 mm. Below that use the app icon mark. Clear space: the width of one letter stroke times three on all sides. Volt is only ever placed on Ink or inside an Ink outline."
    - generic [ref=e34]:
      - article [ref=e35]:
        - heading "B1. Bubble V" [level=3] [ref=e36]
        - paragraph [ref=e37]: Heavy LEVEL with a spirit-level bubble floating in the V, and a flat rule after Brew.
        - generic [ref=e38]:
          - generic [ref=e39]:
            - generic [ref=e40]: Full color
            - img "LEVEL Brew logo B1, full color" [ref=e41]
            - img "LEVEL Brew logo B1 at minimum size, 96 pixels" [ref=e43]
            - generic [ref=e45]: Minimum size, 96 px wide
          - generic [ref=e46]:
            - generic [ref=e47]: One color
            - img "LEVEL Brew logo B1, one color" [ref=e48]
          - generic [ref=e50]:
            - generic [ref=e51]: Reversed
            - img "LEVEL Brew logo B1, reversed" [ref=e52]
      - article [ref=e54]:
        - heading "B2. Vial" [level=3] [ref=e55]
        - paragraph [ref=e56]: A spirit-level vial with the bubble dead center, then LEVEL Brew on one line. The best header lockup.
        - generic [ref=e57]:
          - generic [ref=e58]:
            - generic [ref=e59]: Full color
            - img "LEVEL Brew logo B2, full color" [ref=e60]
            - img "LEVEL Brew logo B2 at minimum size, 144 pixels" [ref=e62]
            - generic [ref=e64]: Minimum size, 144 px wide
          - generic [ref=e65]:
            - generic [ref=e66]: One color
            - img "LEVEL Brew logo B2, one color" [ref=e67]
          - generic [ref=e69]:
            - generic [ref=e70]: Reversed
            - img "LEVEL Brew logo B2, reversed" [ref=e71]
      - article [ref=e73]:
        - heading "B3. Tile" [level=3] [ref=e74]
        - paragraph [ref=e75]: An L whose foot is the "level up" bar, in a rounded tile, beside a stacked wordmark. The tile alone is the avatar and app icon family.
        - generic [ref=e76]:
          - generic [ref=e77]:
            - generic [ref=e78]: Full color
            - img "LEVEL Brew logo B3, full color" [ref=e79]
            - img "LEVEL Brew logo B3 at minimum size, 112 pixels" [ref=e81]
            - generic [ref=e83]: Minimum size, 112 px wide
          - generic [ref=e84]:
            - generic [ref=e85]: One color
            - img "LEVEL Brew logo B3, one color" [ref=e86]
          - generic [ref=e88]:
            - generic [ref=e89]: Reversed
            - img "LEVEL Brew logo B3, reversed" [ref=e90]
  - region "2. App icon concept (Home Screen and favicon)" [ref=e92]:
    - heading "2. App icon concept (Home Screen and favicon)" [level=2] [ref=e93]
    - paragraph [ref=e94]: A white L on Ink whose foot is a Volt bar. It is bold enough to need no separate favicon drawing. Art is a full-bleed square (the phone applies its own corner mask).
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
      - text: ", except the one marked Proposed. Several roles share one value on purpose."
    - generic [ref=e118]:
      - heading "Surfaces and text" [level=3] [ref=e119]
      - list [ref=e120]:
        - listitem [ref=e121]:
          - generic [ref=e122]: Aa
          - generic [ref=e123]:
            - generic [ref=e124]: Fog
            - generic [ref=e125]: "#F0F0F8"
            - generic [ref=e126]: "--color-bg-page"
        - listitem [ref=e127]:
          - generic [ref=e128]: Aa
          - generic [ref=e129]:
            - generic [ref=e130]: Paper
            - generic [ref=e131]: "#FFFFFF"
            - generic [ref=e132]: "--color-surface; --color-text-on-fill; --color-text-inverse"
        - listitem [ref=e133]:
          - generic [ref=e134]: Aa
          - generic [ref=e135]:
            - generic [ref=e136]: Mist
            - generic [ref=e137]: "#E8E8F0"
            - generic [ref=e138]: "--color-surface-sunken; --color-neutral-subtle"
        - listitem [ref=e139]:
          - generic [ref=e140]: Aa
          - generic [ref=e141]:
            - generic [ref=e142]: Ash
            - generic [ref=e143]: "#D8D8E0"
            - generic [ref=e144]: "--color-surface-disabled"
        - listitem [ref=e145]:
          - generic [ref=e146]: Aa
          - generic [ref=e147]:
            - generic [ref=e148]: Ink
            - generic [ref=e149]: "#101018"
            - generic [ref=e150]: "--color-text; --color-surface-inverse; --color-action-primary; --color-selected-border"
        - listitem [ref=e151]:
          - generic [ref=e152]: Aa
          - generic [ref=e153]:
            - generic [ref=e154]: Slate
            - generic [ref=e155]: "#484858"
            - generic [ref=e156]: "--color-text-muted; --color-action-primary-active; neutral tones; Picked up status"
        - listitem [ref=e157]:
          - generic [ref=e159]:
            - generic [ref=e160]: Steel
            - generic [ref=e161]: "#707080"
            - generic [ref=e162]: "--color-border-control; --color-text-disabled (edges only, never body text)"
        - listitem [ref=e163]:
          - generic [ref=e165]:
            - generic [ref=e166]: Haze
            - generic [ref=e167]: "#D0D0E0"
            - generic [ref=e168]: "--color-border-subtle (decorative dividers only)"
    - generic [ref=e169]:
      - heading "Actions, focus and links" [level=3] [ref=e170]
      - list [ref=e171]:
        - listitem [ref=e172]:
          - generic [ref=e173]: Aa
          - generic [ref=e174]:
            - generic [ref=e175]: Ink
            - generic [ref=e176]: "#101018"
            - generic [ref=e177]: "--color-action-primary"
        - listitem [ref=e178]:
          - generic [ref=e179]: Aa
          - generic [ref=e180]:
            - generic [ref=e181]: Graphite
            - generic [ref=e182]: "#303048"
            - generic [ref=e183]: "--color-action-primary-hover (lighter than Ink)"
        - listitem [ref=e184]:
          - generic [ref=e185]: Aa
          - generic [ref=e186]:
            - generic [ref=e187]: Slate
            - generic [ref=e188]: "#484858"
            - generic [ref=e189]: "--color-action-primary-active (lighter still)"
        - listitem [ref=e190]:
          - generic [ref=e191]: Aa
          - generic [ref=e192]:
            - generic [ref=e193]: Ice
            - generic [ref=e194]: "#E0E8F8"
            - generic [ref=e195]: "--color-action-primary-subtle; --color-selected-bg; --color-info-subtle"
        - listitem [ref=e196]:
          - generic [ref=e197]: Link
          - generic [ref=e198]:
            - generic [ref=e199]: Cobalt
            - generic [ref=e200]: "#2840D8"
            - generic [ref=e201]: "--color-focus; --color-text-link; --color-info-strong and -text"
        - listitem [ref=e202]:
          - generic [ref=e203]: Focus
          - generic [ref=e204]:
            - generic [ref=e205]: Volt (Proposed)
            - generic [ref=e206]: "#C8F038"
            - generic [ref=e207]: "--color-focus-inverse and new --color-accent. Dark surfaces and logo only; text on it is Ink"
        - listitem [ref=e208]:
          - generic [ref=e209]: Aa
          - generic [ref=e210]:
            - generic [ref=e211]: Signal red
            - generic [ref=e212]: "#B81028"
            - generic [ref=e213]: "--color-action-destructive; error; Canceled status"
    - generic [ref=e214]:
      - heading "Tones (banners, notices)" [level=3] [ref=e215]
      - list [ref=e216]:
        - listitem [ref=e217]:
          - generic [ref=e218]: Info
          - generic [ref=e219]:
            - generic [ref=e220]: Info
            - generic [ref=e221]: "#2840D8 on #E0E8F8"
            - generic [ref=e222]: "--color-info-*"
        - listitem [ref=e223]:
          - generic [ref=e224]: Success
          - generic [ref=e225]:
            - generic [ref=e226]: Success
            - generic [ref=e227]: "#087840 on #E0F8E8"
            - generic [ref=e228]: "--color-success-*"
        - listitem [ref=e229]:
          - generic [ref=e230]: Warning
          - generic [ref=e231]:
            - generic [ref=e232]: Warning
            - generic [ref=e233]: "#985000 / #804000 on #F8F0C8"
            - generic [ref=e234]: "--color-warning-*; -subtle also --color-attention-bg"
        - listitem [ref=e235]:
          - generic [ref=e236]: Error
          - generic [ref=e237]:
            - generic [ref=e238]: Error
            - generic [ref=e239]: "#B81028 on #F8E0E8"
            - generic [ref=e240]: "--color-error-*"
    - generic [ref=e241]:
      - heading "Order status (white label and icon on every fill)" [level=3] [ref=e242]
      - generic [ref=e243]:
        - generic [ref=e244]: Received
        - generic [ref=e247]: Being made
        - generic [ref=e250]: Ready
        - generic [ref=e253]: Picked up
        - generic [ref=e256]: Canceled
      - paragraph [ref=e259]: "Same chips in grayscale: still told apart by label and icon (inbox, cup, bell, check circle, x circle), not by color."
      - generic [aria-hidden] [ref=e260]:
        - generic [ref=e261]: Received
        - generic [ref=e264]: Being made
        - generic [ref=e267]: Ready
        - generic [ref=e270]: Picked up
        - generic [ref=e273]: Canceled
      - list [ref=e276]:
        - listitem [ref=e277]:
          - generic [ref=e278]: Received
          - generic [ref=e279]:
            - generic [ref=e280]: Azure
            - generic [ref=e281]: "#1868C8"
            - generic [ref=e282]: "--color-status-received; icon inbox"
        - listitem [ref=e283]:
          - generic [ref=e284]: Being made
          - generic [ref=e285]:
            - generic [ref=e286]: Violet
            - generic [ref=e287]: "#7830C8"
            - generic [ref=e288]: "--color-status-being-made; icon coffee"
        - listitem [ref=e289]:
          - generic [ref=e290]: Ready
          - generic [ref=e291]:
            - generic [ref=e292]: Signal green
            - generic [ref=e293]: "#087840"
            - generic [ref=e294]: "--color-status-ready; icon bell-ring"
        - listitem [ref=e295]:
          - generic [ref=e296]: Picked up
          - generic [ref=e297]:
            - generic [ref=e298]: Slate
            - generic [ref=e299]: "#484858"
            - generic [ref=e300]: "--color-status-picked-up; icon circle-check"
        - listitem [ref=e301]:
          - generic [ref=e302]: Canceled
          - generic [ref=e303]:
            - generic [ref=e304]: Signal red
            - generic [ref=e305]: "#B81028"
            - generic [ref=e306]: "--color-status-cancelled; icon circle-x"
    - generic [ref=e307]:
      - heading "Button states" [level=3] [ref=e308]
      - generic [ref=e309]:
        - button "Default" [ref=e310] [cursor=pointer]
        - button "Hover" [ref=e311] [cursor=pointer]
        - button "Pressed" [ref=e312] [cursor=pointer]
        - button "Focus" [ref=e313] [cursor=pointer]
        - button "Disabled" [disabled] [ref=e314]
        - button "Secondary" [ref=e315] [cursor=pointer]
  - region "4. Contrast (WCAG 2.2 AA)" [ref=e316]:
    - heading "4. Contrast (WCAG 2.2 AA)" [level=2] [ref=e317]
    - paragraph [ref=e318]:
      - text: Computed with the WCAG 2.x relative-luminance formula (sRGB channels linearized; ratio = (L1 + 0.05) / (L2 + 0.05)) and truncated, never rounded up, to two decimals. Text needs 4.5:1; borders, focus rings, icons and fills that carry meaning need 3:1. The hand calculation has been done to five decimals of luminance; re-run it with a script before the values go into
      - code [ref=e319]: tokens.css
      - text: . Every row passes.
    - table [ref=e321]:
      - rowgroup [ref=e322]:
        - row [ref=e323]:
          - columnheader "Pair (foreground on background)" [ref=e324]
          - columnheader "Used for" [ref=e325]
          - columnheader "Ratio" [ref=e326]
          - columnheader "Needs" [ref=e327]
          - columnheader "AA" [ref=e328]
      - rowgroup [ref=e329]:
        - row [ref=e330]:
          - columnheader "Text" [ref=e331]
        - row [ref=e332]:
          - 'cell "Ink #101018 on Paper #FFFFFF" [ref=e333]'
          - cell "Body and headings on cards" [ref=e334]
          - cell "18.93" [ref=e335]
          - cell "4.5" [ref=e336]
          - cell "Pass" [ref=e337]
        - row [ref=e338]:
          - 'cell "Ink on Fog #F0F0F8" [ref=e339]'
          - cell "Body on the page" [ref=e340]
          - cell "16.69" [ref=e341]
          - cell "4.5" [ref=e342]
          - cell "Pass" [ref=e343]
        - row [ref=e344]:
          - 'cell "Ink on Mist #E8E8F0 / Ice #E0E8F8" [ref=e345]'
          - cell "Sunken areas, neutral tags / selected row, info banner" [ref=e346]
          - cell "15.53 / 15.38" [ref=e347]
          - cell "4.5" [ref=e348]
          - cell "Pass" [ref=e349]
        - row [ref=e350]:
          - 'cell "Ink on success tint #E0F8E8 / warning tint #F8F0C8" [ref=e351]'
          - cell "Success banner, Ready alert / warning, attention card" [ref=e352]
          - cell "16.91 / 16.48" [ref=e353]
          - cell "4.5" [ref=e354]
          - cell "Pass" [ref=e355]
        - row [ref=e356]:
          - 'cell "Ink on error tint #F8E0E8" [ref=e357]'
          - cell "Error banner" [ref=e358]
          - cell "15.16" [ref=e359]
          - cell "4.5" [ref=e360]
          - cell "Pass" [ref=e361]
        - row [ref=e362]:
          - 'cell "Slate #484858 on Paper / Fog" [ref=e363]'
          - cell "Hints, meta, timestamps" [ref=e364]
          - cell "8.96 / 7.90" [ref=e365]
          - cell "4.5" [ref=e366]
          - cell "Pass" [ref=e367]
        - row [ref=e368]:
          - cell "Slate on Mist / Ice" [ref=e369]
          - cell "Neutral tag text / price on selected row" [ref=e370]
          - cell "7.35 / 7.28" [ref=e371]
          - cell "4.5" [ref=e372]
          - cell "Pass" [ref=e373]
        - row [ref=e374]:
          - 'cell "Slate on warning tint / Ash #D8D8E0" [ref=e375]'
          - cell "Timestamp on attention card / reason on a blocked option" [ref=e376]
          - cell "7.80 / 6.32" [ref=e377]
          - cell "4.5" [ref=e378]
          - cell "Pass" [ref=e379]
        - row [ref=e380]:
          - 'cell "White on Ink / Graphite #303048 / Slate" [ref=e381]'
          - 'cell "Primary button label: default / hover / pressed" [ref=e382]'
          - cell "18.93 / 12.78 / 8.96" [ref=e383]
          - cell "4.5" [ref=e384]
          - cell "Pass" [ref=e385]
        - row [ref=e386]:
          - 'cell "White on Signal red #B81028 / hover #901020" [ref=e387]'
          - cell "Destructive button label" [ref=e388]
          - cell "6.68 / 9.20" [ref=e389]
          - cell "4.5" [ref=e390]
          - cell "Pass" [ref=e391]
        - row [ref=e392]:
          - cell "Ink on Paper" [ref=e393]
          - cell "Secondary button label (Ink text, Ink 2 px edge)" [ref=e394]
          - cell "18.93" [ref=e395]
          - cell "4.5" [ref=e396]
          - cell "Pass" [ref=e397]
        - row [ref=e398]:
          - 'cell "Cobalt #2840D8 on Paper / Fog / Ice" [ref=e399]'
          - cell "Inline links, info text" [ref=e400]
          - cell "7.45 / 6.58 / 6.06" [ref=e401]
          - cell "4.5" [ref=e402]
          - cell "Pass" [ref=e403]
        - row [ref=e404]:
          - cell "White on Ink" [ref=e405]
          - cell "Toast, tablet top bar, reversed logo" [ref=e406]
          - cell "18.93" [ref=e407]
          - cell "4.5" [ref=e408]
          - cell "Pass" [ref=e409]
        - row [ref=e410]:
          - 'cell "Ink on Volt #C8F038" [ref=e411]'
          - cell "Text on an accent chip" [ref=e412]
          - cell "14.40" [ref=e413]
          - cell "4.5" [ref=e414]
          - cell "Pass" [ref=e415]
        - row [ref=e416]:
          - 'cell "Signal green #087840 on #E0F8E8" [ref=e417]'
          - cell "Success text" [ref=e418]
          - cell "4.97" [ref=e419]
          - cell "4.5" [ref=e420]
          - cell "Pass" [ref=e421]
        - row [ref=e422]:
          - 'cell "Warning text #804000 on #F8F0C8 / Signal red on #F8E0E8" [ref=e423]'
          - cell "Warning text / error text" [ref=e424]
          - cell "6.89 / 5.35" [ref=e425]
          - cell "4.5" [ref=e426]
          - cell "Pass" [ref=e427]
        - row [ref=e428]:
          - columnheader "UI parts (borders, rings, edges, fills)" [ref=e429]
        - row [ref=e430]:
          - 'cell "Steel #707080 vs Paper / Fog / Mist" [ref=e431]'
          - cell "Input, stepper and option edges" [ref=e432]
          - cell "4.86 / 4.28 / 3.99" [ref=e433]
          - cell "3" [ref=e434]
          - cell "Pass" [ref=e435]
        - row [ref=e436]:
          - cell "Cobalt ring vs Fog / Paper / Mist" [ref=e437]
          - cell "Focus ring" [ref=e438]
          - cell "6.58 / 7.45 / 6.12" [ref=e439]
          - cell "3" [ref=e440]
          - cell "Pass" [ref=e441]
        - row [ref=e442]:
          - cell "Cobalt ring vs Ice / warning tint" [ref=e443]
          - cell "Focus ring on a selected row / attention card" [ref=e444]
          - cell "6.06 / 6.49" [ref=e445]
          - cell "3" [ref=e446]
          - cell "Pass" [ref=e447]
        - row [ref=e448]:
          - 'cell "Volt #C8F038 ring vs Ink" [ref=e449]'
          - cell "Focus ring on dark surfaces" [ref=e450]
          - cell "14.40" [ref=e451]
          - cell "3" [ref=e452]
          - cell "Pass" [ref=e453]
        - row [ref=e454]:
          - cell "Ink fill vs Fog / Paper / Ice" [ref=e455]
          - cell "Primary button, secondary edge, selected border" [ref=e456]
          - cell "16.69 / 18.93 / 15.38" [ref=e457]
          - cell "3" [ref=e458]
          - cell "Pass" [ref=e459]
        - row [ref=e460]:
          - 'cell "Warning #985000 vs warning tint / Paper / Fog" [ref=e461]'
          - cell "Attention card edge, flag icon" [ref=e462]
          - cell "5.25 / 5.72 / 5.31" [ref=e463]
          - cell "3" [ref=e464]
          - cell "Pass" [ref=e465]
        - row [ref=e466]:
          - cell "Strong tones vs their tints" [ref=e467]
          - cell "Info 6.06; success 4.97; error 5.35 (6.68 on Paper)" [ref=e468]
          - cell "4.97 to 6.06" [ref=e469]
          - cell "3" [ref=e470]
          - cell "Pass" [ref=e471]
    - heading "Order status fills" [level=3] [ref=e472]
    - table [ref=e474]:
      - rowgroup [ref=e475]:
        - row [ref=e476]:
          - columnheader "Status (icon + label)" [ref=e477]
          - columnheader "Fill" [ref=e478]
          - columnheader "White text on fill (4.5)" [ref=e479]
          - columnheader "Fill vs Paper (3)" [ref=e480]
          - columnheader "vs Fog (3)" [ref=e481]
          - columnheader "vs attention tint (3)" [ref=e482]
          - columnheader "AA" [ref=e483]
      - rowgroup [ref=e484]:
        - row [ref=e485]:
          - cell "Received (inbox)" [ref=e486]
          - cell "#1868C8" [ref=e487]
          - cell "5.45" [ref=e489]
          - cell "5.45" [ref=e490]
          - cell "4.80" [ref=e491]
          - cell "4.74" [ref=e492]
          - cell "Pass" [ref=e493]
        - row [ref=e494]:
          - cell "Being made (coffee)" [ref=e495]
          - cell "#7830C8" [ref=e496]
          - cell "6.87" [ref=e498]
          - cell "6.87" [ref=e499]
          - cell "6.06" [ref=e500]
          - cell "5.98" [ref=e501]
          - cell "Pass" [ref=e502]
        - row [ref=e503]:
          - cell "Ready (bell-ring)" [ref=e504]
          - cell "#087840" [ref=e505]
          - cell "5.56" [ref=e507]
          - cell "5.56" [ref=e508]
          - cell "4.91" [ref=e509]
          - cell "4.85" [ref=e510]
          - cell "Pass" [ref=e511]
        - row [ref=e512]:
          - cell "Picked up (circle-check)" [ref=e513]
          - cell "#484858" [ref=e514]
          - cell "8.96" [ref=e516]
          - cell "8.96" [ref=e517]
          - cell "7.90" [ref=e518]
          - cell "7.80" [ref=e519]
          - cell "Pass" [ref=e520]
        - row [ref=e521]:
          - cell "Canceled (circle-x)" [ref=e522]
          - cell "#B81028" [ref=e523]
          - cell "6.68" [ref=e525]
          - cell "6.68" [ref=e526]
          - cell "5.89" [ref=e527]
          - cell "5.81" [ref=e528]
          - cell "Pass" [ref=e529]
    - paragraph [ref=e530]: "Not claimed for contrast: Volt is 1.31:1 on Paper and 1.15:1 on Fog, so it is never text or a meaningful edge on a light surface; Haze is decorative dividers only; Steel is for edges, not text (4.86 on Paper passes, but 4.28 on Fog does not reach the 4.5 text need)."
  - region "5. Type pairing" [ref=e531]:
    - heading "5. Type pairing" [level=2] [ref=e532]
    - paragraph [ref=e533]:
      - strong [ref=e534]: "Display and headings: Space Grotesk"
      - text: (SIL OFL), a geometric grotesque with a squared, technical feel that echoes the drawn LEVEL.
      - strong [ref=e535]: "Text and controls: Inter"
      - text: "(SIL OFL), neutral and very legible at 14 px, with tabular figures built in. Fallback stack (what this page renders offline):"
      - code [ref=e536]: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif
      - text: "for both (the design system's current stack). Sizes, weights and line heights follow the existing scale roles unchanged. Cheapest variant: ship Inter only and keep it for headings too."
    - table [ref=e538]:
      - rowgroup [ref=e539]:
        - row [ref=e540]:
          - columnheader "Role" [ref=e541]
          - columnheader "Token" [ref=e542]
          - columnheader "Phone / tablet" [ref=e543]
          - columnheader "Weight" [ref=e544]
          - columnheader "Line height" [ref=e545]
          - columnheader "Font" [ref=e546]
      - rowgroup [ref=e547]:
        - row [ref=e548]:
          - cell "Display (order number)" [ref=e549]
          - cell "--type-display-size" [ref=e550]
          - cell "32 / 40 px" [ref=e551]
          - cell "700" [ref=e552]
          - cell "1.15" [ref=e553]
          - cell "Space Grotesk" [ref=e554]
        - row [ref=e555]:
          - cell "Heading" [ref=e556]
          - cell "--type-heading-size" [ref=e557]
          - cell "24 / 28 px" [ref=e558]
          - cell "700" [ref=e559]
          - cell "1.25" [ref=e560]
          - cell "Space Grotesk" [ref=e561]
        - row [ref=e562]:
          - cell "Title" [ref=e563]
          - cell "--type-title-size" [ref=e564]
          - cell "20 / 24 px" [ref=e565]
          - cell "600" [ref=e566]
          - cell "1.25" [ref=e567]
          - cell "Space Grotesk" [ref=e568]
        - row [ref=e569]:
          - cell "Body" [ref=e570]
          - cell "--type-body-size" [ref=e571]
          - cell "16 / 18 px" [ref=e572]
          - cell "400" [ref=e573]
          - cell "1.5" [ref=e574]
          - cell "Inter" [ref=e575]
        - row [ref=e576]:
          - cell "Label (buttons, badges 700)" [ref=e577]
          - cell "--type-label-size" [ref=e578]
          - cell "16 / 18 px" [ref=e579]
          - cell "600 (700)" [ref=e580]
          - cell "1.5" [ref=e581]
          - cell "Inter" [ref=e582]
        - row [ref=e583]:
          - cell "Caption" [ref=e584]
          - cell "--type-caption-size" [ref=e585]
          - cell "14 / 16 px" [ref=e586]
          - cell "400" [ref=e587]
          - cell "1.5" [ref=e588]
          - cell "Inter" [ref=e589]
    - generic [ref=e590]:
      - generic [ref=e591]:
        - paragraph [ref=e592]: Order 42
        - paragraph [ref=e593]: Your order is ready
        - paragraph [ref=e594]: Flat white, oat cortado
        - paragraph [ref=e595]: "Body: pick up at the counter. Prices like $4.50 and times like 7:45 AM stay in tabular figures."
        - paragraph [ref=e596]: "Caption: placed at 7:31 AM"
        - paragraph [ref=e597]:
          - 'button "Label: Pay and place order" [ref=e598] [cursor=pointer]'
      - generic [ref=e599]:
        - paragraph [ref=e600]: Order 42
        - paragraph [ref=e601]: Received
        - paragraph [ref=e602]: Maya
        - paragraph [ref=e603]: "Body (tablet 18 px): 1 x Flat white, 1 x Oat cortado"
        - paragraph [ref=e604]: "Caption (tablet 16 px): pickup 7:45 AM"
        - paragraph [ref=e605]:
          - button "Start making" [ref=e606] [cursor=pointer]
  - region "6. Mockups" [ref=e607]:
    - heading "6. Mockups" [level=2] [ref=e608]
    - paragraph [ref=e609]: "Built only from the variables at the top of this file. Copy: button and status words are the glossary's (\"Pay and place order\", \"Start making\", \"Mark ready\", \"Ready\", \"Check this order\", \"Got it\", \"Back online.\"); everything else is sample."
    - heading "Customer phone, 390 px wide" [level=3] [ref=e610]
    - generic [ref=e611]:
      - figure "Menu card, unavailable item tag, cart and the primary button." [ref=e612]:
        - generic [ref=e614]:
          - generic [ref=e615]:
            - img "LEVEL Brew" [ref=e616]
            - button "Cart, 2 items" [ref=e618] [cursor=pointer]:
              - generic [ref=e621]: "2"
          - generic [ref=e622]:
            - heading "Menu" [level=4] [ref=e623]
            - article [ref=e624]:
              - img "Flat white photo placeholder" [ref=e625]
              - generic [ref=e628]:
                - heading "Flat white" [level=5] [ref=e629]
                - paragraph [ref=e630]: Double shot, steamed milk.
                - paragraph [ref=e631]: $4.50
              - button "Add" [ref=e632] [cursor=pointer]
            - article [ref=e633]:
              - img "Cold brew photo placeholder" [ref=e634]
              - generic [ref=e637]:
                - generic [ref=e638]:
                  - heading "Cold brew" [level=5] [ref=e639]
                  - paragraph [ref=e640]: $5.00
                - generic [ref=e641]: Unavailable
            - region "Your cart" [ref=e644]:
              - heading "Your cart" [level=4] [ref=e645]
              - list [ref=e646]:
                - listitem [ref=e647]:
                  - generic [ref=e648]: 1 x Flat white
                  - generic [ref=e649]: $4.50
                - listitem [ref=e650]:
                  - generic [ref=e651]: 1 x Oat cortado
                  - generic [ref=e652]: $4.75
              - separator [ref=e653]
              - paragraph [ref=e654]:
                - generic [ref=e655]: Total
                - generic [ref=e656]: $9.25
              - paragraph [ref=e657]: Pickup at 7:45 AM
              - button "Pay and place order" [ref=e658] [cursor=pointer]
      - figure "Order page with the status Ready (label and icon, not color alone)." [ref=e660]:
        - generic [ref=e662]:
          - img "LEVEL Brew" [ref=e664]
          - generic [ref=e666]:
            - heading "Order 42" [level=4] [ref=e667]
            - status [ref=e668]:
              - generic [ref=e671]:
                - generic [ref=e672]: Ready
                - paragraph [ref=e675]: Your order is ready. Pick it up at the counter.
                - paragraph [ref=e676]: Marked ready at 7:41 AM
            - region "Order details" [ref=e677]:
              - heading "Your order" [level=5] [ref=e678]
              - list [ref=e679]:
                - listitem [ref=e680]:
                  - generic [ref=e681]: 1 x Flat white
                  - generic [ref=e682]: $4.50
                - listitem [ref=e683]:
                  - generic [ref=e684]: 1 x Oat cortado
                  - generic [ref=e685]: $4.75
              - separator [ref=e686]
              - paragraph [ref=e687]:
                - generic [ref=e688]: Pickup
                - generic [ref=e689]: 7:45 AM
            - generic [ref=e690]:
              - paragraph [ref=e691]: Selected option row (shows the selected tokens)
              - paragraph [ref=e692]: Oat milk +$0.50
            - button "Back to menu" [ref=e693] [cursor=pointer]
    - heading "Barista counter tablet, 1194 x 834 landscape" [level=3] [ref=e695]
    - region "Tablet mockup, scrolls sideways on small screens" [ref=e696]:
      - generic [ref=e698]:
        - generic [ref=e699]:
          - img "LEVEL Brew" [ref=e700]
          - generic [ref=e702]: 7:42 AM
        - generic [ref=e703]:
          - status [ref=e704]:
            - paragraph [ref=e708]: Back online.
          - generic [ref=e709]:
            - region "Received" [ref=e710]:
              - heading "Received 2" [level=4] [ref=e711]:
                - text: Received
                - generic [ref=e712]: "2"
              - generic [ref=e713]:
                - article [ref=e714]:
                  - generic [ref=e715]:
                    - generic [ref=e716]: Order 42
                    - generic [ref=e717]: Received
                  - paragraph [ref=e720]: Maya
                  - list [ref=e721]:
                    - listitem [ref=e722]: 1 x Flat white
                    - listitem [ref=e723]: 1 x Oat cortado
                  - paragraph [ref=e724]: Pickup 7:45 AM
                  - button "Start making" [ref=e725] [cursor=pointer]
                - article [ref=e726]:
                  - generic [ref=e727]:
                    - generic [ref=e728]: Order 43
                    - generic [ref=e729]: Received
                  - paragraph [ref=e732]: Priya
                  - paragraph [ref=e733]:
                    - generic [ref=e734]: Check this order
                  - button "Got it" [ref=e737] [cursor=pointer]
            - region "Being made" [ref=e738]:
              - heading "Being made 1" [level=4] [ref=e739]:
                - text: Being made
                - generic [ref=e740]: "1"
              - article [ref=e742]:
                - generic [ref=e743]:
                  - generic [ref=e744]: Order 41
                  - generic [ref=e745]: Being made
                - paragraph [ref=e748]: Jordan
                - list [ref=e749]:
                  - listitem [ref=e750]: 1 x Cortado
                  - listitem [ref=e751]: 1 x Almond croissant
                - paragraph [ref=e752]: Started 7:36 AM
                - button "Mark ready" [ref=e753] [cursor=pointer]
            - region "Ready" [ref=e754]:
              - heading "Ready 1" [level=4] [ref=e755]:
                - text: Ready
                - generic [ref=e756]: "1"
              - article [ref=e758]:
                - generic [ref=e759]:
                  - generic [ref=e760]: Order 40
                  - generic [ref=e761]: Ready
                - paragraph [ref=e764]: Sam
                - list [ref=e765]:
                  - listitem [ref=e766]: 2 x Cold brew
                - paragraph [ref=e767]: Ready 7:38 AM
                - button "Mark picked up" [ref=e768] [cursor=pointer]
  - region "7. Voice and tone (sample copy, US English; UX owns final wording)" [ref=e769]:
    - heading "7. Voice and tone (sample copy, US English; UX owns final wording)" [level=2] [ref=e770]
    - paragraph [ref=e771]:
      - strong [ref=e772]: Direct, calm and exact.
      - text: "Very short sentences, plain verbs, numbers first, no filler and no exclamation marks. Tagline idea: \"Raise the standard.\""
    - generic [ref=e773]:
      - blockquote [ref=e774]:
        - generic [ref=e775]: Ready push, title
        - text: "Order 42: ready."
      - blockquote [ref=e776]:
        - generic [ref=e777]: Ready push, body
        - text: Pick it up at the counter.
      - blockquote [ref=e778]:
        - generic [ref=e779]: Closed message
        - text: Closed. Ordering ahead opens at 7:00 AM. Your cart is saved.
      - blockquote [ref=e780]:
        - generic [ref=e781]: Empty state (cart)
        - text: Your cart is empty. Add a drink.
  - region "8. Dos and don'ts" [ref=e782]:
    - heading "8. Dos and don'ts" [level=2] [ref=e783]
    - generic [ref=e784]:
      - generic [ref=e785]:
        - heading "Do" [level=3] [ref=e786]
        - list [ref=e787]:
          - listitem [ref=e788]: Use Ink on Fog or Paper for almost everything; let white space do the work.
          - listitem [ref=e789]: Put Volt only on Ink (dark bars, the icon, the toast) or inside an Ink outline.
          - listitem [ref=e790]: Let the primary button be Ink; show its hover and pressed state by lightening.
          - listitem [ref=e791]: Keep corners tight (6 px buttons, 10 px cards) and edges crisp.
          - listitem [ref=e792]: Always pair a status color with its icon and label.
      - generic [ref=e793]:
        - heading "Don't" [level=3] [ref=e794]
        - list [ref=e795]:
          - listitem [ref=e796]: Don't put Volt on white or Fog (1.31:1 and 1.15:1) as text, an icon or an edge.
          - listitem [ref=e797]: Don't set body text in Steel or Haze.
          - listitem [ref=e798]: "Don't use Cobalt for buttons: it is the link and focus color, so it must stay recognizable."
          - listitem [ref=e799]: Don't use the heavy wordmark in tracked-out capitals for "Brew"; keep Brew in title case.
          - listitem [ref=e800]: Don't add gradients, shadows or glows to the logo.
  - paragraph [ref=e801]:
    - link "Back to the overview and comparison" [ref=e802] [cursor=pointer]:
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