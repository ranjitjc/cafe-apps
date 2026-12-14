# Direction A Roast: contrast recomputed by script

Source file: docs/brand/level-brew/direction-a-roast.html. Formula: WCAG 2.x relative luminance, ratio = (L1+0.05)/(L2+0.05), exact (untruncated). Tolerance for UI's truncated numbers: 0.02.

## Tokens read from :root

| role | value |
| --- | --- |
| --color-bg-page | #F8F0E0 |
| --color-surface | #FFF8F0 |
| --color-surface-sunken | #F0E8D8 |
| --color-surface-disabled | #E0D8C8 |
| --color-surface-inverse | #281810 |
| --color-text | #281810 |
| --color-text-muted | #685848 |
| --color-text-disabled | #887058 |
| --color-text-on-fill | #FFFFFF |
| --color-text-inverse | #F8F0E0 |
| --color-text-link | #0868A0 |
| --color-border-subtle | #E8D8C0 |
| --color-border-control | #887058 |
| --color-focus | #0868A0 |
| --color-focus-inverse | #88C8E8 |
| --color-action-primary | #784018 |
| --color-action-primary-hover | #603010 |
| --color-action-primary-active | #482008 |
| --color-action-primary-subtle | #F0D8B8 |
| --color-action-destructive | #B00030 |
| --color-action-destructive-hover | #880028 |
| --color-selected-border | #784018 |
| --color-selected-bg | #F0D8B8 |
| --color-info-strong | #305890 |
| --color-info-subtle | #E0E8F0 |
| --color-info-text | #305890 |
| --color-success-strong | #307028 |
| --color-success-subtle | #E8F0E0 |
| --color-success-text | #307028 |
| --color-warning-strong | #985000 |
| --color-warning-subtle | #F8E8B8 |
| --color-warning-text | #804000 |
| --color-error-strong | #B00030 |
| --color-error-subtle | #F8E0D8 |
| --color-error-text | #B00030 |
| --color-neutral-strong | #685848 |
| --color-neutral-subtle | #F0E8D8 |
| --color-neutral-text | #685848 |
| --color-attention-border | #985000 |
| --color-attention-bg | #F8E8B8 |
| --color-status-received | #305890 |
| --color-status-being-made | #883878 |
| --color-status-ready | #307028 |
| --color-status-picked-up | #685848 |
| --color-status-cancelled | #B00030 |
| --color-item-unavailable-bg | #F8E0D8 |
| --color-item-unavailable-text | #B00030 |
| --color-accent | #E8A838 |

## 1. Numbers printed on the board vs exact (66 numbers; 0 flagged)

| table | row | printed | closest computed pair | exact | exact minus printed | needs | board says | result |
| --- | --- | ---: | --- | ---: | ---: | ---: | --- | --- |
| main | Espresso #281810 on Steamed milk #FFF8F0 | 16.23 | #281810 #281810 / #FFF8F0 #FFF8F0 | 16.231 | 0.001 | 4.5 | Pass | ok |
| main | Espresso on Oat #F8F0E0 | 15.09 | Espresso #281810 / #F8F0E0 #F8F0E0 | 15.087 | -0.003 | 4.5 | Pass | ok |
| main | Espresso on Parchment #F0E8D8 | 14.03 | Espresso #281810 / #F0E8D8 #F0E8D8 | 14.034 | 0.004 | 4.5 | Pass | ok |
| main | Espresso on Toffee tint #F0D8B8 | 12.39 | Espresso #281810 / #F0D8B8 #F0D8B8 | 12.390 | 0.000 | 4.5 | Pass | ok |
| main | Espresso on info tint #E0E8F0 / success tint #E8F0E0 | 13.81 | Espresso #281810 / info tint #E0E8F0 | 13.815 | 0.005 | 4.5 | Pass | ok |
| main | Espresso on info tint #E0E8F0 / success tint #E8F0E0 | 14.63 | Espresso #281810 / success tint #E8F0E0 | 14.631 | 0.001 | 4.5 | Pass | ok |
| main | Espresso on warning tint #F8E8B8 / error tint #F8E0D8 | 14.02 | Espresso #281810 / warning tint #F8E8B8 | 14.024 | 0.004 | 4.5 | Pass | ok |
| main | Espresso on warning tint #F8E8B8 / error tint #F8E0D8 | 13.55 | Espresso #281810 / error tint #F8E0D8 | 13.551 | 0.001 | 4.5 | Pass | ok |
| main | Mocha #685848 on Steamed milk / Oat | 6.47 | #685848 #685848 / Steamed milk #FFF8F0 | 6.477 | 0.007 | 4.5 | Pass | ok |
| main | Mocha #685848 on Steamed milk / Oat | 6.02 | #685848 #685848 / Oat #F8F0E0 | 6.021 | 0.001 | 4.5 | Pass | ok |
| main | Mocha on Parchment / Toffee tint | 5.60 | Mocha #685848 / Parchment #F0E8D8 | 5.601 | 0.001 | 4.5 | Pass | ok |
| main | Mocha on Parchment / Toffee tint | 4.94 | Mocha #685848 / Toffee tint #F0D8B8 | 4.944 | 0.004 | 4.5 | Pass | ok |
| main | Mocha on warning tint / Dust #E0D8C8 | 5.59 | Mocha #685848 / warning tint #F8E8B8 | 5.596 | 0.006 | 4.5 | Pass | ok |
| main | Mocha on warning tint / Dust #E0D8C8 | 4.81 | Mocha #685848 / #E0D8C8 #E0D8C8 | 4.817 | 0.007 | 4.5 | Pass | ok |
| main | White on Roast #784018 / hover #603010 / pressed #482008 | 8.25 | White #FFFFFF / #784018 #784018 | 8.251 | 0.001 | 4.5 | Pass | ok |
| main | White on Roast #784018 / hover #603010 / pressed #482008 | 10.89 | White #FFFFFF / #603010 #603010 | 10.894 | 0.004 | 4.5 | Pass | ok |
| main | White on Roast #784018 / hover #603010 / pressed #482008 | 14.13 | White #FFFFFF / #482008 #482008 | 14.135 | 0.005 | 4.5 | Pass | ok |
| main | White on Cherry #B00030 / hover #880028 | 7.26 | White #FFFFFF / #B00030 #B00030 | 7.270 | 0.010 | 4.5 | Pass | ok |
| main | White on Cherry #B00030 / hover #880028 | 10.10 | White #FFFFFF / #880028 #880028 | 10.108 | 0.008 | 4.5 | Pass | ok |
| main | Roast on Steamed milk / Toffee tint | 7.83 | Roast #784018 / Steamed milk #FFF8F0 | 7.833 | 0.003 | 4.5 | Pass | ok |
| main | Roast on Steamed milk / Toffee tint | 5.97 | Roast #784018 / Toffee tint #F0D8B8 | 5.980 | 0.010 | 4.5 | Pass | ok |
| main | Steam blue #0868A0 on Steamed milk / Oat | 5.70 | #0868A0 #0868A0 / Steamed milk #FFF8F0 | 5.700 | -0.000 | 4.5 | Pass | ok |
| main | Steam blue #0868A0 on Steamed milk / Oat | 5.29 | #0868A0 #0868A0 / Oat #F8F0E0 | 5.298 | 0.008 | 4.5 | Pass | ok |
| main | Oat #F8F0E0 on Espresso #281810 | 15.09 | #F8F0E0 #F8F0E0 / #281810 #281810 | 15.087 | -0.003 | 4.5 | Pass | ok |
| main | Espresso on Crema gold #E8A838 | 8.21 | Espresso #281810 / #E8A838 #E8A838 | 8.214 | 0.004 | 4.5 | Pass | ok |
| main | Slate #305890 / Moss #307028 on their tints | 5.80 | #305890 #305890 / #E0E8F0 #E0E8F0 | 5.803 | 0.003 | 4.5 | Pass | ok |
| main | Slate #305890 / Moss #307028 on their tints | 5.17 | #307028 #307028 / #E8F0E0 #E8F0E0 | 5.173 | 0.003 | 4.5 | Pass | ok |
| main | Warning text #804000 on #F8E8B8 / Cherry on #F8E0D8 | 6.49 | #804000 #804000 / #F8E8B8 #F8E8B8 | 6.497 | 0.007 | 4.5 | Pass | ok |
| main | Warning text #804000 on #F8E8B8 / Cherry on #F8E0D8 | 5.76 | Cherry #B00030 / #F8E0D8 #F8E0D8 | 5.762 | 0.002 | 4.5 | Pass | ok |
| main | Cocoa #887058 vs Steamed milk / Oat / Parchment | 4.42 | #887058 #887058 / Steamed milk #FFF8F0 | 4.425 | 0.005 | 3 | Pass | ok |
| main | Cocoa #887058 vs Steamed milk / Oat / Parchment | 4.11 | #887058 #887058 / Oat #F8F0E0 | 4.113 | 0.003 | 3 | Pass | ok |
| main | Cocoa #887058 vs Steamed milk / Oat / Parchment | 3.82 | #887058 #887058 / Parchment #F0E8D8 | 3.826 | 0.006 | 3 | Pass | ok |
| main | Steam blue ring vs Oat / Steamed milk / Parchment | 5.29 | Steam blue #0868A0 / Oat #F8F0E0 | 5.298 | 0.008 | 3 | Pass | ok |
| main | Steam blue ring vs Oat / Steamed milk / Parchment | 5.70 | Steam blue #0868A0 / Steamed milk #FFF8F0 | 5.700 | -0.000 | 3 | Pass | ok |
| main | Steam blue ring vs Oat / Steamed milk / Parchment | 4.92 | Steam blue #0868A0 / Parchment #F0E8D8 | 4.928 | 0.008 | 3 | Pass | ok |
| main | Steam blue ring vs Toffee tint / warning tint | 4.35 | Steam blue #0868A0 / Toffee tint #F0D8B8 | 4.351 | 0.001 | 3 | Pass | ok |
| main | Steam blue ring vs Toffee tint / warning tint | 4.92 | Steam blue #0868A0 / warning tint #F8E8B8 | 4.924 | 0.004 | 3 | Pass | ok |
| main | Steam light #88C8E8 ring vs Espresso | 9.34 | #88C8E8 #88C8E8 / Espresso #281810 | 9.341 | 0.001 | 3 | Pass | ok |
| main | Roast fill vs Oat / Steamed milk / Toffee tint | 7.28 | Roast #784018 / Oat #F8F0E0 | 7.281 | 0.001 | 3 | Pass | ok |
| main | Roast fill vs Oat / Steamed milk / Toffee tint | 7.83 | Roast #784018 / Steamed milk #FFF8F0 | 7.833 | 0.003 | 3 | Pass | ok |
| main | Roast fill vs Oat / Steamed milk / Toffee tint | 5.97 | Roast #784018 / Toffee tint #F0D8B8 | 5.980 | 0.010 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Steamed milk / Oat | 4.94 | #985000 #985000 / warning tint #F8E8B8 | 4.946 | 0.006 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Steamed milk / Oat | 5.72 | #985000 #985000 / Steamed milk #FFF8F0 | 5.725 | 0.005 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Steamed milk / Oat | 5.32 | #985000 #985000 / Oat #F8F0E0 | 5.321 | 0.001 | 3 | Pass | ok |
| main | Strong tones vs their tints (lowest of info/success/error strong on tint) | 5.17 | computed 5.803 / 5.173 / 5.762 | 5.173 | 0.003 | 3 | Pass | ok |
| main | Strong tones vs their tints (highest of info/success/error strong on tint) | 5.80 | computed 5.803 / 5.173 / 5.762 | 5.803 | 0.003 | 3 | Pass | ok |
| status | Received (inbox) vs white | 7.18 | #305890 / #FFFFFF | 7.181 | 0.001 | 4.5 | Pass | ok |
| status | Received (inbox) vs surface | 6.81 | #305890 / #FFF8F0 | 6.818 | 0.008 | 3 | Pass | ok |
| status | Received (inbox) vs page | 6.33 | #305890 / #F8F0E0 | 6.337 | 0.007 | 3 | Pass | ok |
| status | Received (inbox) vs attention-bg | 5.89 | #305890 / #F8E8B8 | 5.891 | 0.001 | 3 | Pass | ok |
| status | Being made (coffee) vs white | 7.28 | #883878 / #FFFFFF | 7.282 | 0.002 | 4.5 | Pass | ok |
| status | Being made (coffee) vs surface | 6.91 | #883878 / #FFF8F0 | 6.914 | 0.004 | 3 | Pass | ok |
| status | Being made (coffee) vs page | 6.42 | #883878 / #F8F0E0 | 6.426 | 0.006 | 3 | Pass | ok |
| status | Being made (coffee) vs attention-bg | 5.97 | #883878 / #F8E8B8 | 5.974 | 0.004 | 3 | Pass | ok |
| status | Ready (bell-ring) vs white | 6.04 | #307028 / #FFFFFF | 6.045 | 0.005 | 4.5 | Pass | ok |
| status | Ready (bell-ring) vs surface | 5.73 | #307028 / #FFF8F0 | 5.739 | 0.009 | 3 | Pass | ok |
| status | Ready (bell-ring) vs page | 5.33 | #307028 / #F8F0E0 | 5.334 | 0.004 | 3 | Pass | ok |
| status | Ready (bell-ring) vs attention-bg | 4.95 | #307028 / #F8E8B8 | 4.959 | 0.009 | 3 | Pass | ok |
| status | Picked up (circle-check) vs white | 6.82 | #685848 / #FFFFFF | 6.822 | 0.002 | 4.5 | Pass | ok |
| status | Picked up (circle-check) vs surface | 6.47 | #685848 / #FFF8F0 | 6.477 | 0.007 | 3 | Pass | ok |
| status | Picked up (circle-check) vs page | 6.02 | #685848 / #F8F0E0 | 6.021 | 0.001 | 3 | Pass | ok |
| status | Picked up (circle-check) vs attention-bg | 5.59 | #685848 / #F8E8B8 | 5.596 | 0.006 | 3 | Pass | ok |
| status | Canceled (circle-x) vs white | 7.26 | #B00030 / #FFFFFF | 7.270 | 0.010 | 4.5 | Pass | ok |
| status | Canceled (circle-x) vs surface | 6.90 | #B00030 / #FFF8F0 | 6.902 | 0.002 | 3 | Pass | ok |
| status | Canceled (circle-x) vs page | 6.41 | #B00030 / #F8F0E0 | 6.415 | 0.005 | 3 | Pass | ok |
| status | Canceled (circle-x) vs attention-bg | 5.96 | #B00030 / #F8E8B8 | 5.963 | 0.003 | 3 | Pass | ok |

Rows the script could not resolve to two or more colours: none

## 2. Role audit from :root (86 pairs; 1 below need)

| foreground | fg hex | background | bg hex | use | exact | needs | result |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| text | #281810 | surface | #FFF8F0 | body on card | 16.231 | 4.5 | ok |
| text | #281810 | bg-page | #F8F0E0 | body on page | 15.087 | 4.5 | ok |
| text | #281810 | surface-sunken | #F0E8D8 | body on sunken | 14.034 | 4.5 | ok |
| text | #281810 | selected-bg | #F0D8B8 | body on selected row | 12.390 | 4.5 | ok |
| text | #281810 | action-primary-subtle | #F0D8B8 | body on secondary hover | 12.390 | 4.5 | ok |
| text | #281810 | info-subtle | #E0E8F0 | body on info banner | 13.815 | 4.5 | ok |
| text | #281810 | success-subtle | #E8F0E0 | body on success banner | 14.631 | 4.5 | ok |
| text | #281810 | warning-subtle | #F8E8B8 | body on warning | 14.024 | 4.5 | ok |
| text | #281810 | error-subtle | #F8E0D8 | body on error banner | 13.551 | 4.5 | ok |
| text | #281810 | attention-bg | #F8E8B8 | body on attention card / check tag | 14.024 | 4.5 | ok |
| text | #281810 | neutral-subtle | #F0E8D8 | body on neutral | 14.034 | 4.5 | ok |
| text | #281810 | accent | #E8A838 | text on accent chip | 8.214 | 4.5 | ok |
| text-muted | #685848 | surface | #FFF8F0 | muted on card | 6.477 | 4.5 | ok |
| text-muted | #685848 | bg-page | #F8F0E0 | muted on page | 6.021 | 4.5 | ok |
| text-muted | #685848 | surface-sunken | #F0E8D8 | muted on sunken (thumb icon) | 5.601 | 4.5 | ok |
| text-muted | #685848 | selected-bg | #F0D8B8 | muted on selected row | 4.944 | 4.5 | ok |
| text-muted | #685848 | attention-bg | #F8E8B8 | muted on attention card | 5.596 | 4.5 | ok |
| text-muted | #685848 | surface-disabled | #E0D8C8 | muted on blocked option | 4.817 | 4.5 | ok |
| text-muted | #685848 | neutral-subtle | #F0E8D8 | muted on neutral | 5.601 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary | #784018 | primary label | 8.251 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary-hover | #603010 | primary label hover | 10.894 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary-active | #482008 | primary label pressed | 14.135 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-destructive | #B00030 | destructive label | 7.270 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-destructive-hover | #880028 | destructive label hover | 10.108 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-received | #305890 | status Received label | 7.181 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-being-made | #883878 | status Being made label | 7.282 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-ready | #307028 | status Ready label | 6.045 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-picked-up | #685848 | status Picked up label | 6.822 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-cancelled | #B00030 | status Canceled label | 7.270 | 4.5 | ok |
| action-primary | #784018 | surface | #FFF8F0 | secondary button label on card | 7.833 | 4.5 | ok |
| action-primary | #784018 | action-primary-subtle | #F0D8B8 | secondary label on hover tint | 5.980 | 4.5 | ok |
| text-link | #0868A0 | surface | #FFF8F0 | link on card | 5.700 | 4.5 | ok |
| text-link | #0868A0 | bg-page | #F8F0E0 | link on page | 5.298 | 4.5 | ok |
| text-link | #0868A0 | selected-bg | #F0D8B8 | link on selected row | 4.351 | 4.5 | BELOW NEED |
| text-link | #0868A0 | info-subtle | #E0E8F0 | link on info banner | 4.851 | 4.5 | ok |
| text-inverse | #F8F0E0 | surface-inverse | #281810 | tablet top bar text | 15.087 | 4.5 | ok |
| info-text | #305890 | info-subtle | #E0E8F0 | info text | 5.803 | 4.5 | ok |
| success-text | #307028 | success-subtle | #E8F0E0 | success text | 5.173 | 4.5 | ok |
| warning-text | #804000 | warning-subtle | #F8E8B8 | warning text | 6.497 | 4.5 | ok |
| error-text | #B00030 | error-subtle | #F8E0D8 | error text | 5.762 | 4.5 | ok |
| neutral-text | #685848 | neutral-subtle | #F0E8D8 | neutral text | 5.601 | 4.5 | ok |
| item-unavailable-text | #B00030 | item-unavailable-bg | #F8E0D8 | Unavailable tag | 5.762 | 4.5 | ok |
| item-unavailable-text | #B00030 | surface | #FFF8F0 | Unavailable text on card | 6.902 | 4.5 | ok |
| error-text | #B00030 | surface | #FFF8F0 | error text on card | 6.902 | 4.5 | ok |
| success-text | #307028 | surface | #FFF8F0 | success text on card | 5.739 | 4.5 | ok |
| warning-text | #804000 | attention-bg | #F8E8B8 | warning text on attention | 6.497 | 4.5 | ok |
| border-control | #887058 | surface | #FFF8F0 | input edge on card | 4.425 | 3 | ok |
| border-control | #887058 | bg-page | #F8F0E0 | input edge on page | 4.113 | 3 | ok |
| border-control | #887058 | surface-sunken | #F0E8D8 | input edge on sunken | 3.826 | 3 | ok |
| focus | #0868A0 | surface | #FFF8F0 | focus ring on card | 5.700 | 3 | ok |
| focus | #0868A0 | bg-page | #F8F0E0 | focus ring on page | 5.298 | 3 | ok |
| focus | #0868A0 | surface-sunken | #F0E8D8 | focus ring on sunken | 4.928 | 3 | ok |
| focus | #0868A0 | selected-bg | #F0D8B8 | focus ring on selected row | 4.351 | 3 | ok |
| focus | #0868A0 | attention-bg | #F8E8B8 | focus ring on attention card | 4.924 | 3 | ok |
| focus | #0868A0 | info-subtle | #E0E8F0 | focus ring on info banner | 4.851 | 3 | ok |
| focus | #0868A0 | success-subtle | #E8F0E0 | focus ring on success banner | 5.138 | 3 | ok |
| focus | #0868A0 | action-primary-subtle | #F0D8B8 | focus ring on tinted hover | 4.351 | 3 | ok |
| focus-inverse | #88C8E8 | surface-inverse | #281810 | focus ring on dark bar | 9.341 | 3 | ok |
| action-primary | #784018 | bg-page | #F8F0E0 | primary fill vs page | 7.281 | 3 | ok |
| action-primary | #784018 | surface | #FFF8F0 | primary fill vs card | 7.833 | 3 | ok |
| action-primary | #784018 | selected-bg | #F0D8B8 | primary fill vs selected | 5.980 | 3 | ok |
| selected-border | #784018 | surface | #FFF8F0 | selected border vs card | 7.833 | 3 | ok |
| selected-border | #784018 | selected-bg | #F0D8B8 | selected border vs its fill | 5.980 | 3 | ok |
| attention-border | #985000 | attention-bg | #F8E8B8 | attention edge vs tint | 4.946 | 3 | ok |
| attention-border | #985000 | surface | #FFF8F0 | attention edge vs card | 5.725 | 3 | ok |
| attention-border | #985000 | bg-page | #F8F0E0 | attention edge vs page | 5.321 | 3 | ok |
| status-received | #305890 | surface | #FFF8F0 | status fill vs card | 6.818 | 3 | ok |
| status-being-made | #883878 | surface | #FFF8F0 | status fill vs card | 6.914 | 3 | ok |
| status-ready | #307028 | surface | #FFF8F0 | status fill vs card | 5.739 | 3 | ok |
| status-picked-up | #685848 | surface | #FFF8F0 | status fill vs card | 6.477 | 3 | ok |
| status-cancelled | #B00030 | surface | #FFF8F0 | status fill vs card | 6.902 | 3 | ok |
| status-received | #305890 | bg-page | #F8F0E0 | status fill vs page | 6.337 | 3 | ok |
| status-being-made | #883878 | bg-page | #F8F0E0 | status fill vs page | 6.426 | 3 | ok |
| status-ready | #307028 | bg-page | #F8F0E0 | status fill vs page | 5.334 | 3 | ok |
| status-picked-up | #685848 | bg-page | #F8F0E0 | status fill vs page | 6.021 | 3 | ok |
| status-cancelled | #B00030 | bg-page | #F8F0E0 | status fill vs page | 6.415 | 3 | ok |
| status-received | #305890 | attention-bg | #F8E8B8 | status fill vs attention card | 5.891 | 3 | ok |
| status-being-made | #883878 | attention-bg | #F8E8B8 | status fill vs attention card | 5.974 | 3 | ok |
| status-ready | #307028 | attention-bg | #F8E8B8 | status fill vs attention card | 4.959 | 3 | ok |
| status-picked-up | #685848 | attention-bg | #F8E8B8 | status fill vs attention card | 5.596 | 3 | ok |
| status-cancelled | #B00030 | attention-bg | #F8E8B8 | status fill vs attention card | 5.963 | 3 | ok |
| info-strong | #305890 | info-subtle | #E0E8F0 | info icon/edge | 5.803 | 3 | ok |
| success-strong | #307028 | success-subtle | #E8F0E0 | success icon/edge | 5.173 | 3 | ok |
| error-strong | #B00030 | error-subtle | #F8E0D8 | error icon/edge | 5.762 | 3 | ok |
| warning-strong | #985000 | warning-subtle | #F8E8B8 | warning icon/edge | 4.946 | 3 | ok |
| accent | #E8A838 | surface-inverse | #281810 | accent on dark (logo, icon) | 8.214 | 3 | ok |

## 3. Computed text colour vs effective background (508 text elements, 56 unique combinations; 0 below need)

Large text (>= 24 px, or >= 18.66 px and bold) needs 3, other text 4.5. Disabled controls, svg text (logos) and the grayscale duplicate are skipped.

| where | fg | bg | font px / weight | exact | needs | count | example | result |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| mockup/sample | #685848 | #F0D8B8 | 14 / 400 | 4.944 | 4.5 | 2 | "Selected option row (shows the selected " (div.main > div.selected > p.t-caption.muted) | ok |
| board chrome | #307028 | #E8F0E0 | 16 / 700 | 5.173 | 4.5 | 1 | "Success" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #0868A0 | #FFF8F0 | 16 / 700 | 5.700 | 4.5 | 1 | "Link" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #B00030 | #F8E0D8 | 16 / 700 | 5.762 | 4.5 | 1 | "Error" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #B00030 | #F8E0D8 | 14 / 600 | 5.762 | 4.5 | 1 | "Unavailable" (article.card.item > div.stack > span.tag.tag-unavailable) | ok |
| board chrome | #305890 | #E0E8F0 | 16 / 700 | 5.803 | 4.5 | 1 | "Info" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #685848 | #E8F0E0 | 14 / 400 | 5.839 | 4.5 | 1 | "Marked ready at 7:41 AM" (div.banner.banner-success > div.banner-body.stack > p.t-caption.muted) | ok |
| mockup/sample | #685848 | #F8F0E0 | 14 / 400 | 6.021 | 4.5 | 2 | "Caption: placed at 7:31 AM" (div.grid-2 > div.device.device-phone.card > p.t-caption.muted) | ok |
| mockup/sample | #FFFFFF | #307028 | 16 / 700 | 6.045 | 4.5 | 3 | "Ready" (div.sw-group > div.device.device-phone.states > span.badge.st-ready) | ok |
| board chrome | #FFFFFF | #307028 | 16 / 700 | 6.045 | 4.5 | 1 | "Ready" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #1D4ED8 | #F4F4F5 | 15 / 400 | 6.097 | 4.5 | 2 | "LEVEL Brew brand directions" (div.page > p.crumbs > a) | ok |
| board chrome | #685848 | #FFF8F0 | 16 / 700 | 6.477 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #685848 | #FFF8F0 | 14 / 400 | 6.477 | 4.5 | 6 | "Double shot, steamed milk." (article.card.item > div > p.t-caption.muted) | ok |
| board chrome | #804000 | #F8E8B8 | 16 / 700 | 6.497 | 4.5 | 1 | "Warning" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #1D4ED8 | #FFFFFF | 15 / 400 | 6.702 | 4.5 | 2 | "direction-a-final-values.md" (dl > dd > a) | ok |
| mockup/sample | #FFFFFF | #685848 | 16 / 700 | 6.822 | 4.5 | 1 | "Picked up" (div.sw-group > div.device.device-phone.states > span.badge.st-picked-up) | ok |
| board chrome | #FFFFFF | #685848 | 16 / 700 | 6.822 | 4.5 | 1 | "Picked up" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #305890 | 16 / 700 | 7.181 | 4.5 | 3 | "Received" (div.sw-group > div.device.device-phone.states > span.badge.st-received) | ok |
| board chrome | #FFFFFF | #305890 | 16 / 700 | 7.181 | 4.5 | 1 | "Received" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #FFFFFF | #B00030 | 16 / 700 | 7.270 | 4.5 | 2 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #B00030 | 16 / 700 | 7.270 | 4.5 | 1 | "Canceled" (div.sw-group > div.device.device-phone.states > span.badge.st-cancelled) | ok |
| mockup/sample | #FFFFFF | #883878 | 16 / 700 | 7.282 | 4.5 | 2 | "Being made" (div.sw-group > div.device.device-phone.states > span.badge.st-being-made) | ok |
| board chrome | #FFFFFF | #883878 | 16 / 700 | 7.282 | 4.5 | 1 | "Being made" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #784018 | #FFF8F0 | 16 / 700 | 7.833 | 4.5 | 5 | "Secondary" (div.sw-group > div.device.device-phone.states > button.btn.btn-secondary) | ok |
| board chrome | #281810 | #E8A838 | 16 / 700 | 8.214 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #3F3F46 | #E4E4E7 | 13 / 400 | 8.231 | 4.5 | 1 | "LEVEL Brew" (figure.icon-fig > div.tab-strip > span) | ok |
| board chrome | #FFFFFF | #784018 | 16 / 700 | 8.251 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #784018 | 16 / 700 | 8.251 | 4.5 | 8 | "Default" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary) | ok |
| board chrome | #88C8E8 | #281810 | 16 / 700 | 9.341 | 4.5 | 1 | "Focus" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #3F3F46 | #F4F4F5 | 13 / 700 | 9.501 | 4.5 | 4 | "Ready push, title" (div.voice > blockquote > b) | ok |
| board chrome | #3F3F46 | #FFFFFF | 15 / 700 | 10.444 | 4.5 | 69 | "Feature" (header.hdr > dl > dt) | ok |
| board chrome | #FFFFFF | #603010 | 16 / 700 | 10.894 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #603010 | 16 / 700 | 10.894 | 4.5 | 1 | "Hover" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary.is-hover) | ok |
| board chrome | #281810 | #E0D8C8 | 16 / 700 | 12.070 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #281810 | #F0D8B8 | 16 / 700 | 12.390 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #281810 | #F0D8B8 | 16 / 700 | 12.390 | 4.5 | 1 | "Oat milk" (div.selected > p > b) | ok |
| mockup/sample | #281810 | #E0E8F0 | 18 / 600 | 13.815 | 4.5 | 1 | "Back online." (div.banner-body > p > b) | ok |
| mockup/sample | #281810 | #F8E8B8 | 28 / 700 | 14.024 | 3 | 2 | "Order 43" (article.card.o-card.attention > div.top > span.t-display) | ok |
| mockup/sample | #281810 | #F8E8B8 | 16 / 600 | 14.024 | 4.5 | 1 | "Check this order" (article.card.o-card.attention > p > span.tag.tag-check) | ok |
| board chrome | #281810 | #F0E8D8 | 16 / 700 | 14.034 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #281810 | #F0E8D8 | 18 / 700 | 14.034 | 4.5 | 3 | "2" (section > h4.col-head.t-title > span.n) | ok |
| board chrome | #FFFFFF | #482008 | 16 / 700 | 14.135 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #482008 | 16 / 700 | 14.135 | 4.5 | 1 | "Pressed" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary.is-active) | ok |
| mockup/sample | #281810 | #E8F0E0 | 16 / 400 | 14.631 | 4.5 | 2 | "Pick it up at the counter." (div.banner.banner-success > div.banner-body.stack > p) | ok |
| board chrome | #281810 | #F8F0E0 | 13 / 700 | 15.087 | 4.5 | 7 | "Full color" (div.lv-row > div.lv.full > span.lv-name) | ok |
| board chrome | #F8F0E0 | #281810 | 13 / 700 | 15.087 | 4.5 | 4 | "Reversed" (div.lv-row > div.lv.rev > span.lv-name) | ok |
| mockup/sample | #281810 | #F8F0E0 | 32 / 700 | 15.087 | 3 | 10 | "Order 42" (div.grid-2 > div.device.device-phone.card > p.t-display) | ok |
| mockup/sample | #281810 | #F8F0E0 | 20 / 600 | 15.087 | 4.5 | 3 | "Flat white, oat cortado" (div.grid-2 > div.device.device-phone.card > p.t-title) | ok |
| mockup/sample | #F8F0E0 | #281810 | 24 / 600 | 15.087 | 3 | 1 | "7:42 AM" (div.device.device-tablet > header.t-bar > span.t-clock) | ok |
| board chrome | #18181B | #F4F4F5 | 15 / 400 | 16.118 | 4.5 | 38 | "/ Direction A: Roast" (body.chrome > div.page > p.crumbs) | ok |
| board chrome | #281810 | #FFF8F0 | 16 / 700 | 16.231 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #281810 | #FFF8F0 | 20 / 600 | 16.231 | 4.5 | 22 | "Flat white" (article.card.item > div > h5.t-title) | ok |
| mockup/sample | #281810 | #FFF8F0 | 28 / 700 | 16.231 | 3 | 6 | "Order 42" (article.card.o-card > div.top > span.t-display) | ok |
| board chrome | #281810 | #FFFFFF | 13 / 700 | 17.096 | 4.5 | 3 | "One color" (div.lv-row > div.lv.one > span.lv-name) | ok |
| board chrome | #18181B | #FFFFFF | 28 / 700 | 17.717 | 3 | 9 | "Direction A: Roast" (main > header.hdr > h1) | ok |
| board chrome | #18181B | #FFFFFF | 16 / 400 | 17.717 | 4.5 | 259 | "Warm and craft. Earthy roasted tones, so" (main > header.hdr > p) | ok |

## 4. Focus ring as drawn when tabbing (21 stops; 0 fail)

Ring colour vs the background of the element's parent (the ring sits outside the control). Needs 3 and a width of at least 2 px.

| element | ring | width / offset | parent bg | exact | result |
| --- | --- | --- | --- | ---: | --- |
| a "LEVEL Brew brand directi" | #1D4ED8 | 3 / 2 | #F4F4F5 | 6.097 | ok |
| a "direction-a-final-values" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| a "icon/" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| button.btn.btn-primary "Default" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| button.btn.btn-primary.is-hover "Hover" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| button.btn.btn-primary.is-active "Pressed" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| button.btn.btn-primary.is-focus "Focus" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| button.btn.btn-secondary "Secondary" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| button.btn.btn-primary "Label: Pay and place ord" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| button.btn.btn-primary "Start making" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| div.scroll-x "Phone mockups, scroll si" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| button.icon-btn "Cart, 2 items" | #0868A0 | 3 / 2 | #FFF8F0 | 5.700 | ok |
| button.btn.btn-secondary "Add" | #0868A0 | 3 / 2 | #FFF8F0 | 5.700 | ok |
| button.btn.btn-primary.btn-block "Pay and place order" | #0868A0 | 3 / 2 | #FFF8F0 | 5.700 | ok |
| button.btn.btn-secondary.btn-block "Back to menu" | #0868A0 | 3 / 2 | #F8F0E0 | 5.298 | ok |
| div.scroll-x "Tablet mockup, scrolls s" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| button.btn.btn-primary.btn-block.act "Start making" | #0868A0 | 3 / 2 | #FFF8F0 | 5.700 | ok |
| button.btn.btn-secondary.btn-block.act "Got it" | #0868A0 | 3 / 2 | #F8E8B8 | 4.924 | ok |
| button.btn.btn-primary.btn-block.act "Mark ready" | #0868A0 | 3 / 2 | #FFF8F0 | 5.700 | ok |
| button.btn.btn-secondary.btn-block.act "Mark picked up" | #0868A0 | 3 / 2 | #FFF8F0 | 5.700 | ok |
| a "Back to the overview and" | #1D4ED8 | 3 / 2 | #F4F4F5 | 6.097 | ok |

## 5. Icons (svg.ic) stroke colour vs the background behind them (17 icons; 0 below 3:1)

| icon in | stroke | behind | exact | result |
| --- | --- | --- | ---: | --- |
| span.badge.st-received "Received" | #FFFFFF | #305890 | 7.181 | ok |
| span.badge.st-being-made "Being made" | #FFFFFF | #883878 | 7.282 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #307028 | 6.045 | ok |
| span.badge.st-picked-up "Picked up" | #FFFFFF | #685848 | 6.822 | ok |
| span.badge.st-cancelled "Canceled" | #FFFFFF | #B00030 | 7.270 | ok |
| button.icon-btn "2" | #281810 | #FFF8F0 | 16.231 | ok |
| div.thumb "" | #685848 | #F0E8D8 | 5.601 | ok |
| div.thumb "" | #685848 | #F0E8D8 | 5.601 | ok |
| span.tag.tag-unavailable "Unavailable" | #B00030 | #F8E0D8 | 5.762 | ok |
| div.banner.banner-success "ReadyYour order is r" | #307028 | #E8F0E0 | 5.173 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #307028 | 6.045 | ok |
| div.banner "Back online." | #305890 | #E0E8F0 | 5.803 | ok |
| span.badge.st-received "Received" | #FFFFFF | #305890 | 7.181 | ok |
| span.badge.st-received "Received" | #FFFFFF | #305890 | 7.181 | ok |
| span.tag.tag-check "Check this order" | #985000 | #F8E8B8 | 4.946 | ok |
| span.badge.st-being-made "Being made" | #FFFFFF | #883878 | 7.282 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #307028 | 6.045 | ok |

## 6. Logo tile backgrounds (informational)

```json
[
 {
  "i": 0,
  "bg": "rgb(248, 240, 224)",
  "ink": "#281810",
  "accent": "#E8A838",
  "cls": "lv full"
 },
 {
  "i": 1,
  "bg": "rgb(255, 255, 255)",
  "ink": "#281810",
  "accent": "#281810",
  "cls": "lv one"
 },
 {
  "i": 2,
  "bg": "rgb(40, 24, 16)",
  "ink": "#F8F0E0",
  "accent": "#E8A838",
  "cls": "lv rev"
 },
 {
  "i": 3,
  "bg": "rgb(248, 240, 224)",
  "ink": "#281810",
  "accent": "#E8A838",
  "cls": "lv full"
 },
 {
  "i": 4,
  "bg": "rgb(255, 255, 255)",
  "ink": "#281810",
  "accent": "#281810",
  "cls": "lv one"
 },
 {
  "i": 5,
  "bg": "rgb(40, 24, 16)",
  "ink": "#F8F0E0",
  "accent": "#E8A838",
  "cls": "lv rev"
 },
 {
  "i": 6,
  "bg": "rgb(248, 240, 224)",
  "ink": "#281810",
  "accent": "#E8A838",
  "cls": "lv full"
 },
 {
  "i": 7,
  "bg": "rgb(255, 255, 255)",
  "ink": "#281810",
  "accent": "#281810",
  "cls": "lv one"
 },
 {
  "i": 8,
  "bg": "rgb(40, 24, 16)",
  "ink": "#F8F0E0",
  "accent": "#E8A838",
  "cls": "lv rev"
 }
]
```
