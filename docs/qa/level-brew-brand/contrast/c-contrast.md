# Direction C Sunshine: contrast recomputed by script

Source file: docs/brand/level-brew/direction-c-sunshine.html. Formula: WCAG 2.x relative luminance, ratio = (L1+0.05)/(L2+0.05), exact (untruncated). Tolerance for UI's truncated numbers: 0.02.

## Tokens read from :root

| role | value |
| --- | --- |
| --color-bg-page | #E8F8F0 |
| --color-surface | #FFFFFF |
| --color-surface-sunken | #D8F0E8 |
| --color-surface-disabled | #D0E0E0 |
| --color-surface-inverse | #082830 |
| --color-text | #082830 |
| --color-text-muted | #305858 |
| --color-text-disabled | #508080 |
| --color-text-on-fill | #FFFFFF |
| --color-text-inverse | #FFFFFF |
| --color-text-link | #3830B8 |
| --color-border-subtle | #C0E0D8 |
| --color-border-control | #508080 |
| --color-focus | #3830B8 |
| --color-focus-inverse | #FFC830 |
| --color-action-primary | #006880 |
| --color-action-primary-hover | #005068 |
| --color-action-primary-active | #003850 |
| --color-action-primary-subtle | #D0F0F0 |
| --color-action-destructive | #B81028 |
| --color-action-destructive-hover | #901020 |
| --color-selected-border | #006880 |
| --color-selected-bg | #D0F0F0 |
| --color-info-strong | #2858D0 |
| --color-info-subtle | #E0E8FF |
| --color-info-text | #2858D0 |
| --color-success-strong | #107838 |
| --color-success-subtle | #D8F8E0 |
| --color-success-text | #107838 |
| --color-warning-strong | #985000 |
| --color-warning-subtle | #FFF0C0 |
| --color-warning-text | #804000 |
| --color-error-strong | #B81028 |
| --color-error-subtle | #F8E0E0 |
| --color-error-text | #B81028 |
| --color-neutral-strong | #305858 |
| --color-neutral-subtle | #D8F0E8 |
| --color-neutral-text | #305858 |
| --color-attention-border | #985000 |
| --color-attention-bg | #FFF0C0 |
| --color-status-received | #2858D0 |
| --color-status-being-made | #B04800 |
| --color-status-ready | #107838 |
| --color-status-picked-up | #305858 |
| --color-status-cancelled | #B81028 |
| --color-item-unavailable-bg | #F8E0E0 |
| --color-item-unavailable-text | #B81028 |
| --color-accent | #FFC830 |

## 1. Numbers printed on the board vs exact (69 numbers; 0 flagged)

| table | row | printed | closest computed pair | exact | exact minus printed | needs | board says | result |
| --- | --- | ---: | --- | ---: | ---: | ---: | --- | --- |
| main | Deep sea #082830 on Paper #FFFFFF | 15.48 | #082830 #082830 / #FFFFFF #FFFFFF | 15.481 | 0.001 | 4.5 | Pass | ok |
| main | Deep sea on Seafoam #E8F8F0 | 14.09 | Deep sea #082830 / #E8F8F0 #E8F8F0 | 14.092 | 0.002 | 4.5 | Pass | ok |
| main | Deep sea on Mint #D8F0E8 / Splash #D0F0F0 | 12.93 | Deep sea #082830 / #D8F0E8 #D8F0E8 | 12.937 | 0.007 | 4.5 | Pass | ok |
| main | Deep sea on Mint #D8F0E8 / Splash #D0F0F0 | 12.82 | Deep sea #082830 / #D0F0F0 #D0F0F0 | 12.830 | 0.010 | 4.5 | Pass | ok |
| main | Deep sea on info tint #E0E8FF / success tint #D8F8E0 | 12.64 | Deep sea #082830 / info tint #E0E8FF | 12.647 | 0.007 | 4.5 | Pass | ok |
| main | Deep sea on info tint #E0E8FF / success tint #D8F8E0 | 13.58 | Deep sea #082830 / success tint #D8F8E0 | 13.581 | 0.001 | 4.5 | Pass | ok |
| main | Deep sea on warning tint #FFF0C0 / error tint #F8E0E0 | 13.62 | Deep sea #082830 / warning tint #FFF0C0 | 13.621 | 0.001 | 4.5 | Pass | ok |
| main | Deep sea on warning tint #FFF0C0 / error tint #F8E0E0 | 12.33 | Deep sea #082830 / error tint #F8E0E0 | 12.333 | 0.003 | 4.5 | Pass | ok |
| main | Kelp #305858 on Paper / Seafoam | 7.88 | #305858 #305858 / Paper #FFFFFF | 7.887 | 0.007 | 4.5 | Pass | ok |
| main | Kelp #305858 on Paper / Seafoam | 7.17 | #305858 #305858 / Seafoam #E8F8F0 | 7.180 | 0.010 | 4.5 | Pass | ok |
| main | Kelp on Mint / Splash | 6.59 | Kelp #305858 / Mint #D8F0E8 | 6.591 | 0.001 | 4.5 | Pass | ok |
| main | Kelp on Mint / Splash | 6.53 | Kelp #305858 / Splash #D0F0F0 | 6.537 | 0.007 | 4.5 | Pass | ok |
| main | Kelp on warning tint / Fog #D0E0E0 | 6.93 | Kelp #305858 / warning tint #FFF0C0 | 6.940 | 0.010 | 4.5 | Pass | ok |
| main | Kelp on warning tint / Fog #D0E0E0 | 5.79 | Kelp #305858 / #D0E0E0 #D0E0E0 | 5.792 | 0.002 | 4.5 | Pass | ok |
| main | White on Peacock #006880 / hover #005068 / pressed #003850 | 6.38 | White #FFFFFF / #006880 #006880 | 6.379 | -0.001 | 4.5 | Pass | ok |
| main | White on Peacock #006880 / hover #005068 / pressed #003850 | 8.94 | White #FFFFFF / #005068 #005068 | 8.946 | 0.006 | 4.5 | Pass | ok |
| main | White on Peacock #006880 / hover #005068 / pressed #003850 | 12.48 | White #FFFFFF / #003850 #003850 | 12.489 | 0.009 | 4.5 | Pass | ok |
| main | White on Berry red #B81028 / hover #901020 | 6.68 | White #FFFFFF / #B81028 #B81028 | 6.682 | 0.002 | 4.5 | Pass | ok |
| main | White on Berry red #B81028 / hover #901020 | 9.20 | White #FFFFFF / #901020 #901020 | 9.207 | 0.007 | 4.5 | Pass | ok |
| main | Peacock on Paper / Splash | 6.38 | Peacock #006880 / Paper #FFFFFF | 6.379 | -0.001 | 4.5 | Pass | ok |
| main | Peacock on Paper / Splash | 5.28 | Peacock #006880 / Splash #D0F0F0 | 5.287 | 0.007 | 4.5 | Pass | ok |
| main | Indigo #3830B8 on Paper / Seafoam / Splash | 9.19 | #3830B8 #3830B8 / Paper #FFFFFF | 9.198 | 0.008 | 4.5 | Pass | ok |
| main | Indigo #3830B8 on Paper / Seafoam / Splash | 8.37 | #3830B8 #3830B8 / Seafoam #E8F8F0 | 8.373 | 0.003 | 4.5 | Pass | ok |
| main | Indigo #3830B8 on Paper / Seafoam / Splash | 7.62 | #3830B8 #3830B8 / Splash #D0F0F0 | 7.623 | 0.003 | 4.5 | Pass | ok |
| main | White on Deep sea | 15.48 | White #FFFFFF / Deep sea #082830 | 15.481 | 0.001 | 4.5 | Pass | ok |
| main | Deep sea on Sunshine #FFC830 / Coral #F86048 | 9.99 | Deep sea #082830 / #FFC830 #FFC830 | 9.993 | 0.003 | 4.5 | Pass | ok |
| main | Deep sea on Sunshine #FFC830 / Coral #F86048 | 4.98 | Deep sea #082830 / #F86048 #F86048 | 4.982 | 0.002 | 4.5 | Pass | ok |
| main | Sunshine on Deep sea | 9.99 | Sunshine #FFC830 / Deep sea #082830 | 9.993 | 0.003 | 4.5 | Pass | ok |
| main | Cobalt #2858D0 on #E0E8FF / Leaf #107838 on #D8F8E0 | 5.05 | #2858D0 #2858D0 / #E0E8FF #E0E8FF | 5.050 | 0.000 | 4.5 | Pass | ok |
| main | Cobalt #2858D0 on #E0E8FF / Leaf #107838 on #D8F8E0 | 4.89 | #107838 #107838 / #D8F8E0 #D8F8E0 | 4.892 | 0.002 | 4.5 | Pass | ok |
| main | Warning text #804000 on #FFF0C0 / Berry red on #F8E0E0 | 6.96 | #804000 #804000 / #FFF0C0 #FFF0C0 | 6.969 | 0.009 | 4.5 | Pass | ok |
| main | Warning text #804000 on #FFF0C0 / Berry red on #F8E0E0 | 5.32 | Berry red #B81028 / #F8E0E0 #F8E0E0 | 5.323 | 0.003 | 4.5 | Pass | ok |
| main | Lagoon #508080 vs Paper / Seafoam / Mint | 4.42 | #508080 #508080 / Paper #FFFFFF | 4.430 | 0.010 | 3 | Pass | ok |
| main | Lagoon #508080 vs Paper / Seafoam / Mint | 4.03 | #508080 #508080 / Seafoam #E8F8F0 | 4.033 | 0.003 | 3 | Pass | ok |
| main | Lagoon #508080 vs Paper / Seafoam / Mint | 3.70 | #508080 #508080 / Mint #D8F0E8 | 3.702 | 0.002 | 3 | Pass | ok |
| main | Indigo ring vs Seafoam / Paper / Mint | 8.37 | Indigo #3830B8 / Seafoam #E8F8F0 | 8.373 | 0.003 | 3 | Pass | ok |
| main | Indigo ring vs Seafoam / Paper / Mint | 9.19 | Indigo #3830B8 / Paper #FFFFFF | 9.198 | 0.008 | 3 | Pass | ok |
| main | Indigo ring vs Seafoam / Paper / Mint | 7.68 | Indigo #3830B8 / Mint #D8F0E8 | 7.687 | 0.007 | 3 | Pass | ok |
| main | Indigo ring vs Splash / warning tint | 7.62 | Indigo #3830B8 / Splash #D0F0F0 | 7.623 | 0.003 | 3 | Pass | ok |
| main | Indigo ring vs Splash / warning tint | 8.09 | Indigo #3830B8 / warning tint #FFF0C0 | 8.093 | 0.003 | 3 | Pass | ok |
| main | Sunshine ring vs Deep sea | 9.99 | Sunshine #FFC830 / Deep sea #082830 | 9.993 | 0.003 | 3 | Pass | ok |
| main | Peacock fill vs Seafoam / Paper / Splash | 5.80 | Peacock #006880 / Seafoam #E8F8F0 | 5.807 | 0.007 | 3 | Pass | ok |
| main | Peacock fill vs Seafoam / Paper / Splash | 6.38 | Peacock #006880 / Paper #FFFFFF | 6.379 | -0.001 | 3 | Pass | ok |
| main | Peacock fill vs Seafoam / Paper / Splash | 5.28 | Peacock #006880 / Splash #D0F0F0 | 5.287 | 0.007 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Paper / Seafoam | 5.30 | #985000 #985000 / warning tint #FFF0C0 | 5.306 | 0.006 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Paper / Seafoam | 6.03 | #985000 #985000 / Paper #FFFFFF | 6.030 | 0.000 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Paper / Seafoam | 5.48 | #985000 #985000 / Seafoam #E8F8F0 | 5.489 | 0.009 | 3 | Pass | ok |
| main | Strong tones vs their tints (lowest of info/success/error strong on tint) | 4.89 | computed 5.050 / 4.892 / 5.323 | 4.892 | 0.002 | 3 | Pass | ok |
| main | Strong tones vs their tints (highest of info/success/error strong on tint) | 5.32 | computed 5.050 / 4.892 / 5.323 | 5.323 | 0.003 | 3 | Pass | ok |
| status | Received (inbox) vs white | 6.18 | #2858D0 / #FFFFFF | 6.182 | 0.002 | 4.5 | Pass | ok |
| status | Received (inbox) vs surface | 6.18 | #2858D0 / #FFFFFF | 6.182 | 0.002 | 3 | Pass | ok |
| status | Received (inbox) vs page | 5.62 | #2858D0 / #E8F8F0 | 5.628 | 0.008 | 3 | Pass | ok |
| status | Received (inbox) vs attention-bg | 5.43 | #2858D0 / #FFF0C0 | 5.439 | 0.009 | 3 | Pass | ok |
| status | Being made (coffee) vs white | 5.56 | #B04800 / #FFFFFF | 5.566 | 0.006 | 4.5 | Pass | ok |
| status | Being made (coffee) vs surface | 5.56 | #B04800 / #FFFFFF | 5.566 | 0.006 | 3 | Pass | ok |
| status | Being made (coffee) vs page | 5.06 | #B04800 / #E8F8F0 | 5.067 | 0.007 | 3 | Pass | ok |
| status | Being made (coffee) vs attention-bg | 4.89 | #B04800 / #FFF0C0 | 4.897 | 0.007 | 3 | Pass | ok |
| status | Ready (bell-ring) vs white | 5.57 | #107838 / #FFFFFF | 5.577 | 0.007 | 4.5 | Pass | ok |
| status | Ready (bell-ring) vs surface | 5.57 | #107838 / #FFFFFF | 5.577 | 0.007 | 3 | Pass | ok |
| status | Ready (bell-ring) vs page | 5.07 | #107838 / #E8F8F0 | 5.076 | 0.006 | 3 | Pass | ok |
| status | Ready (bell-ring) vs attention-bg | 4.90 | #107838 / #FFF0C0 | 4.907 | 0.007 | 3 | Pass | ok |
| status | Picked up (circle-check) vs white | 7.88 | #305858 / #FFFFFF | 7.887 | 0.007 | 4.5 | Pass | ok |
| status | Picked up (circle-check) vs surface | 7.88 | #305858 / #FFFFFF | 7.887 | 0.007 | 3 | Pass | ok |
| status | Picked up (circle-check) vs page | 7.17 | #305858 / #E8F8F0 | 7.180 | 0.010 | 3 | Pass | ok |
| status | Picked up (circle-check) vs attention-bg | 6.93 | #305858 / #FFF0C0 | 6.940 | 0.010 | 3 | Pass | ok |
| status | Canceled (circle-x) vs white | 6.68 | #B81028 / #FFFFFF | 6.682 | 0.002 | 4.5 | Pass | ok |
| status | Canceled (circle-x) vs surface | 6.68 | #B81028 / #FFFFFF | 6.682 | 0.002 | 3 | Pass | ok |
| status | Canceled (circle-x) vs page | 6.08 | #B81028 / #E8F8F0 | 6.083 | 0.003 | 3 | Pass | ok |
| status | Canceled (circle-x) vs attention-bg | 5.87 | #B81028 / #FFF0C0 | 5.879 | 0.009 | 3 | Pass | ok |

Rows the script could not resolve to two or more colours: none

## 2. Role audit from :root (86 pairs; 0 below need)

| foreground | fg hex | background | bg hex | use | exact | needs | result |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| text | #082830 | surface | #FFFFFF | body on card | 15.481 | 4.5 | ok |
| text | #082830 | bg-page | #E8F8F0 | body on page | 14.092 | 4.5 | ok |
| text | #082830 | surface-sunken | #D8F0E8 | body on sunken | 12.937 | 4.5 | ok |
| text | #082830 | selected-bg | #D0F0F0 | body on selected row | 12.830 | 4.5 | ok |
| text | #082830 | action-primary-subtle | #D0F0F0 | body on secondary hover | 12.830 | 4.5 | ok |
| text | #082830 | info-subtle | #E0E8FF | body on info banner | 12.647 | 4.5 | ok |
| text | #082830 | success-subtle | #D8F8E0 | body on success banner | 13.581 | 4.5 | ok |
| text | #082830 | warning-subtle | #FFF0C0 | body on warning | 13.621 | 4.5 | ok |
| text | #082830 | error-subtle | #F8E0E0 | body on error banner | 12.333 | 4.5 | ok |
| text | #082830 | attention-bg | #FFF0C0 | body on attention card / check tag | 13.621 | 4.5 | ok |
| text | #082830 | neutral-subtle | #D8F0E8 | body on neutral | 12.937 | 4.5 | ok |
| text | #082830 | accent | #FFC830 | text on accent chip | 9.993 | 4.5 | ok |
| text-muted | #305858 | surface | #FFFFFF | muted on card | 7.887 | 4.5 | ok |
| text-muted | #305858 | bg-page | #E8F8F0 | muted on page | 7.180 | 4.5 | ok |
| text-muted | #305858 | surface-sunken | #D8F0E8 | muted on sunken (thumb icon) | 6.591 | 4.5 | ok |
| text-muted | #305858 | selected-bg | #D0F0F0 | muted on selected row | 6.537 | 4.5 | ok |
| text-muted | #305858 | attention-bg | #FFF0C0 | muted on attention card | 6.940 | 4.5 | ok |
| text-muted | #305858 | surface-disabled | #D0E0E0 | muted on blocked option | 5.792 | 4.5 | ok |
| text-muted | #305858 | neutral-subtle | #D8F0E8 | muted on neutral | 6.591 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary | #006880 | primary label | 6.379 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary-hover | #005068 | primary label hover | 8.946 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary-active | #003850 | primary label pressed | 12.489 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-destructive | #B81028 | destructive label | 6.682 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-destructive-hover | #901020 | destructive label hover | 9.207 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-received | #2858D0 | status Received label | 6.182 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-being-made | #B04800 | status Being made label | 5.566 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-ready | #107838 | status Ready label | 5.577 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-picked-up | #305858 | status Picked up label | 7.887 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-cancelled | #B81028 | status Canceled label | 6.682 | 4.5 | ok |
| action-primary | #006880 | surface | #FFFFFF | secondary button label on card | 6.379 | 4.5 | ok |
| action-primary | #006880 | action-primary-subtle | #D0F0F0 | secondary label on hover tint | 5.287 | 4.5 | ok |
| text-link | #3830B8 | surface | #FFFFFF | link on card | 9.198 | 4.5 | ok |
| text-link | #3830B8 | bg-page | #E8F8F0 | link on page | 8.373 | 4.5 | ok |
| text-link | #3830B8 | selected-bg | #D0F0F0 | link on selected row | 7.623 | 4.5 | ok |
| text-link | #3830B8 | info-subtle | #E0E8FF | link on info banner | 7.514 | 4.5 | ok |
| text-inverse | #FFFFFF | surface-inverse | #082830 | tablet top bar text | 15.481 | 4.5 | ok |
| info-text | #2858D0 | info-subtle | #E0E8FF | info text | 5.050 | 4.5 | ok |
| success-text | #107838 | success-subtle | #D8F8E0 | success text | 4.892 | 4.5 | ok |
| warning-text | #804000 | warning-subtle | #FFF0C0 | warning text | 6.969 | 4.5 | ok |
| error-text | #B81028 | error-subtle | #F8E0E0 | error text | 5.323 | 4.5 | ok |
| neutral-text | #305858 | neutral-subtle | #D8F0E8 | neutral text | 6.591 | 4.5 | ok |
| item-unavailable-text | #B81028 | item-unavailable-bg | #F8E0E0 | Unavailable tag | 5.323 | 4.5 | ok |
| item-unavailable-text | #B81028 | surface | #FFFFFF | Unavailable text on card | 6.682 | 4.5 | ok |
| error-text | #B81028 | surface | #FFFFFF | error text on card | 6.682 | 4.5 | ok |
| success-text | #107838 | surface | #FFFFFF | success text on card | 5.577 | 4.5 | ok |
| warning-text | #804000 | attention-bg | #FFF0C0 | warning text on attention | 6.969 | 4.5 | ok |
| border-control | #508080 | surface | #FFFFFF | input edge on card | 4.430 | 3 | ok |
| border-control | #508080 | bg-page | #E8F8F0 | input edge on page | 4.033 | 3 | ok |
| border-control | #508080 | surface-sunken | #D8F0E8 | input edge on sunken | 3.702 | 3 | ok |
| focus | #3830B8 | surface | #FFFFFF | focus ring on card | 9.198 | 3 | ok |
| focus | #3830B8 | bg-page | #E8F8F0 | focus ring on page | 8.373 | 3 | ok |
| focus | #3830B8 | surface-sunken | #D8F0E8 | focus ring on sunken | 7.687 | 3 | ok |
| focus | #3830B8 | selected-bg | #D0F0F0 | focus ring on selected row | 7.623 | 3 | ok |
| focus | #3830B8 | attention-bg | #FFF0C0 | focus ring on attention card | 8.093 | 3 | ok |
| focus | #3830B8 | info-subtle | #E0E8FF | focus ring on info banner | 7.514 | 3 | ok |
| focus | #3830B8 | success-subtle | #D8F8E0 | focus ring on success banner | 8.069 | 3 | ok |
| focus | #3830B8 | action-primary-subtle | #D0F0F0 | focus ring on tinted hover | 7.623 | 3 | ok |
| focus-inverse | #FFC830 | surface-inverse | #082830 | focus ring on dark bar | 9.993 | 3 | ok |
| action-primary | #006880 | bg-page | #E8F8F0 | primary fill vs page | 5.807 | 3 | ok |
| action-primary | #006880 | surface | #FFFFFF | primary fill vs card | 6.379 | 3 | ok |
| action-primary | #006880 | selected-bg | #D0F0F0 | primary fill vs selected | 5.287 | 3 | ok |
| selected-border | #006880 | surface | #FFFFFF | selected border vs card | 6.379 | 3 | ok |
| selected-border | #006880 | selected-bg | #D0F0F0 | selected border vs its fill | 5.287 | 3 | ok |
| attention-border | #985000 | attention-bg | #FFF0C0 | attention edge vs tint | 5.306 | 3 | ok |
| attention-border | #985000 | surface | #FFFFFF | attention edge vs card | 6.030 | 3 | ok |
| attention-border | #985000 | bg-page | #E8F8F0 | attention edge vs page | 5.489 | 3 | ok |
| status-received | #2858D0 | surface | #FFFFFF | status fill vs card | 6.182 | 3 | ok |
| status-being-made | #B04800 | surface | #FFFFFF | status fill vs card | 5.566 | 3 | ok |
| status-ready | #107838 | surface | #FFFFFF | status fill vs card | 5.577 | 3 | ok |
| status-picked-up | #305858 | surface | #FFFFFF | status fill vs card | 7.887 | 3 | ok |
| status-cancelled | #B81028 | surface | #FFFFFF | status fill vs card | 6.682 | 3 | ok |
| status-received | #2858D0 | bg-page | #E8F8F0 | status fill vs page | 5.628 | 3 | ok |
| status-being-made | #B04800 | bg-page | #E8F8F0 | status fill vs page | 5.067 | 3 | ok |
| status-ready | #107838 | bg-page | #E8F8F0 | status fill vs page | 5.076 | 3 | ok |
| status-picked-up | #305858 | bg-page | #E8F8F0 | status fill vs page | 7.180 | 3 | ok |
| status-cancelled | #B81028 | bg-page | #E8F8F0 | status fill vs page | 6.083 | 3 | ok |
| status-received | #2858D0 | attention-bg | #FFF0C0 | status fill vs attention card | 5.439 | 3 | ok |
| status-being-made | #B04800 | attention-bg | #FFF0C0 | status fill vs attention card | 4.897 | 3 | ok |
| status-ready | #107838 | attention-bg | #FFF0C0 | status fill vs attention card | 4.907 | 3 | ok |
| status-picked-up | #305858 | attention-bg | #FFF0C0 | status fill vs attention card | 6.940 | 3 | ok |
| status-cancelled | #B81028 | attention-bg | #FFF0C0 | status fill vs attention card | 5.879 | 3 | ok |
| info-strong | #2858D0 | info-subtle | #E0E8FF | info icon/edge | 5.050 | 3 | ok |
| success-strong | #107838 | success-subtle | #D8F8E0 | success icon/edge | 4.892 | 3 | ok |
| error-strong | #B81028 | error-subtle | #F8E0E0 | error icon/edge | 5.323 | 3 | ok |
| warning-strong | #985000 | warning-subtle | #FFF0C0 | warning icon/edge | 5.306 | 3 | ok |
| accent | #FFC830 | surface-inverse | #082830 | accent on dark (logo, icon) | 9.993 | 3 | ok |

## 3. Computed text colour vs effective background (504 text elements, 54 unique combinations; 0 below need)

Large text (>= 24 px, or >= 18.66 px and bold) needs 3, other text 4.5. Disabled controls, svg text (logos) and the grayscale duplicate are skipped.

| where | fg | bg | font px / weight | exact | needs | count | example | result |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| board chrome | #107838 | #D8F8E0 | 16 / 700 | 4.892 | 4.5 | 1 | "Success" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #082830 | #F86048 | 16 / 700 | 4.982 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #2858D0 | #E0E8FF | 16 / 700 | 5.050 | 4.5 | 1 | "Info" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #B81028 | #F8E0E0 | 16 / 700 | 5.323 | 4.5 | 1 | "Error" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #B81028 | #F8E0E0 | 14 / 600 | 5.323 | 4.5 | 1 | "Unavailable" (article.card.item > div.stack > span.tag.tag-unavailable) | ok |
| mockup/sample | #FFFFFF | #B04800 | 16 / 700 | 5.566 | 4.5 | 2 | "Being made" (div.sw-group > div.device.device-phone.states > span.badge.st-being-made) | ok |
| board chrome | #FFFFFF | #B04800 | 16 / 700 | 5.566 | 4.5 | 1 | "Being made" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #107838 | 16 / 700 | 5.577 | 4.5 | 3 | "Ready" (div.sw-group > div.device.device-phone.states > span.badge.st-ready) | ok |
| board chrome | #FFFFFF | #107838 | 16 / 700 | 5.577 | 4.5 | 1 | "Ready" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #1D4ED8 | #F4F4F5 | 15 / 400 | 6.097 | 4.5 | 2 | "LEVEL Brew brand directions" (div.page > p.crumbs > a) | ok |
| mockup/sample | #FFFFFF | #2858D0 | 16 / 700 | 6.182 | 4.5 | 3 | "Received" (div.sw-group > div.device.device-phone.states > span.badge.st-received) | ok |
| board chrome | #FFFFFF | #2858D0 | 16 / 700 | 6.182 | 4.5 | 1 | "Received" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #FFFFFF | #006880 | 16 / 700 | 6.379 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #006880 | 16 / 700 | 6.379 | 4.5 | 8 | "Default" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary) | ok |
| mockup/sample | #006880 | #FFFFFF | 16 / 700 | 6.379 | 4.5 | 5 | "Secondary" (div.sw-group > div.device.device-phone.states > button.btn.btn-secondary) | ok |
| mockup/sample | #305858 | #D0F0F0 | 14 / 400 | 6.537 | 4.5 | 2 | "Selected option row (shows the selected " (div.main > div.selected > p.t-caption.muted) | ok |
| board chrome | #FFFFFF | #B81028 | 16 / 700 | 6.682 | 4.5 | 2 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #B81028 | 16 / 700 | 6.682 | 4.5 | 1 | "Canceled" (div.sw-group > div.device.device-phone.states > span.badge.st-cancelled) | ok |
| mockup/sample | #305858 | #D8F8E0 | 14 / 400 | 6.920 | 4.5 | 1 | "Marked ready at 7:41 AM" (div.banner.banner-success > div.banner-body.stack > p.t-caption.muted) | ok |
| board chrome | #804000 | #FFF0C0 | 16 / 700 | 6.969 | 4.5 | 1 | "Warning" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #305858 | #E8F8F0 | 14 / 400 | 7.180 | 4.5 | 2 | "Caption: placed at 7:31 AM" (div.grid-2 > div.device.device-phone.card > p.t-caption.muted) | ok |
| board chrome | #305858 | #FFFFFF | 16 / 700 | 7.887 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #305858 | 16 / 700 | 7.887 | 4.5 | 1 | "Picked up" (div.sw-group > div.device.device-phone.states > span.badge.st-picked-up) | ok |
| board chrome | #FFFFFF | #305858 | 16 / 700 | 7.887 | 4.5 | 1 | "Picked up" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #305858 | #FFFFFF | 14 / 400 | 7.887 | 4.5 | 6 | "Double shot, steamed milk." (article.card.item > div > p.t-caption.muted) | ok |
| board chrome | #3F3F46 | #E4E4E7 | 13 / 400 | 8.231 | 4.5 | 1 | "LEVEL Brew" (figure.icon-fig > div.tab-strip > span) | ok |
| board chrome | #FFFFFF | #005068 | 16 / 700 | 8.946 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #005068 | 16 / 700 | 8.946 | 4.5 | 1 | "Hover" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary.is-hover) | ok |
| board chrome | #3830B8 | #FFFFFF | 16 / 700 | 9.198 | 4.5 | 1 | "Link" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #3F3F46 | #F4F4F5 | 13 / 700 | 9.501 | 4.5 | 4 | "Ready push, title" (div.voice > blockquote > b) | ok |
| board chrome | #FFC830 | #082830 | 16 / 700 | 9.993 | 4.5 | 1 | "Focus" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #3F3F46 | #FFFFFF | 15 / 700 | 10.444 | 4.5 | 68 | "Feature" (header.hdr > dl > dt) | ok |
| board chrome | #082830 | #D0E0E0 | 16 / 700 | 11.368 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #FFFFFF | #003850 | 16 / 700 | 12.489 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #003850 | 16 / 700 | 12.489 | 4.5 | 1 | "Pressed" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary.is-active) | ok |
| mockup/sample | #082830 | #E0E8FF | 18 / 600 | 12.647 | 4.5 | 1 | "Back online." (div.banner-body > p > b) | ok |
| board chrome | #082830 | #D0F0F0 | 16 / 700 | 12.830 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #082830 | #D0F0F0 | 16 / 700 | 12.830 | 4.5 | 1 | "Oat milk" (div.selected > p > b) | ok |
| board chrome | #082830 | #D8F0E8 | 16 / 700 | 12.937 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #082830 | #D8F0E8 | 18 / 700 | 12.937 | 4.5 | 3 | "2" (section > h4.col-head.t-title > span.n) | ok |
| mockup/sample | #082830 | #D8F8E0 | 16 / 400 | 13.581 | 4.5 | 2 | "Pick it up at the counter." (div.banner.banner-success > div.banner-body.stack > p) | ok |
| mockup/sample | #082830 | #FFF0C0 | 28 / 700 | 13.621 | 3 | 2 | "Order 43" (article.card.o-card.attention > div.top > span.t-display) | ok |
| mockup/sample | #082830 | #FFF0C0 | 16 / 600 | 13.621 | 4.5 | 1 | "Check this order" (article.card.o-card.attention > p > span.tag.tag-check) | ok |
| board chrome | #082830 | #E8F8F0 | 13 / 700 | 14.092 | 4.5 | 7 | "Full color" (div.lv-row > div.lv.full > span.lv-name) | ok |
| mockup/sample | #082830 | #E8F8F0 | 32 / 700 | 14.092 | 3 | 10 | "Order 42" (div.grid-2 > div.device.device-phone.card > p.t-display) | ok |
| mockup/sample | #082830 | #E8F8F0 | 20 / 600 | 14.092 | 4.5 | 3 | "Flat white, oat cortado" (div.grid-2 > div.device.device-phone.card > p.t-title) | ok |
| board chrome | #082830 | #FFFFFF | 13 / 700 | 15.481 | 4.5 | 4 | "One color" (div.lv-row > div.lv.one > span.lv-name) | ok |
| board chrome | #FFFFFF | #082830 | 13 / 700 | 15.481 | 4.5 | 4 | "Reversed" (div.lv-row > div.lv.rev > span.lv-name) | ok |
| mockup/sample | #082830 | #FFFFFF | 20 / 600 | 15.481 | 4.5 | 22 | "Flat white" (article.card.item > div > h5.t-title) | ok |
| mockup/sample | #FFFFFF | #082830 | 24 / 600 | 15.481 | 3 | 1 | "7:42 AM" (div.device.device-tablet > header.t-bar > span.t-clock) | ok |
| mockup/sample | #082830 | #FFFFFF | 28 / 700 | 15.481 | 3 | 6 | "Order 42" (article.card.o-card > div.top > span.t-display) | ok |
| board chrome | #18181B | #F4F4F5 | 15 / 400 | 16.118 | 4.5 | 39 | "/ Direction C: Sunshine" (body.chrome > div.page > p.crumbs) | ok |
| board chrome | #18181B | #FFFFFF | 28 / 700 | 17.717 | 3 | 9 | "Direction C: Sunshine" (main > header.hdr > h1) | ok |
| board chrome | #18181B | #FFFFFF | 16 / 400 | 17.717 | 4.5 | 257 | "Bright and energetic. Peacock teal and a" (main > header.hdr > p) | ok |

## 4. Focus ring as drawn when tabbing (19 stops; 0 fail)

Ring colour vs the background of the element's parent (the ring sits outside the control). Needs 3 and a width of at least 2 px.

| element | ring | width / offset | parent bg | exact | result |
| --- | --- | --- | --- | ---: | --- |
| a "LEVEL Brew brand directi" | #1D4ED8 | 3 / 2 | #F4F4F5 | 6.097 | ok |
| button.btn.btn-primary "Default" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| button.btn.btn-primary.is-hover "Hover" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| button.btn.btn-primary.is-active "Pressed" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| button.btn.btn-primary.is-focus "Focus" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| button.btn.btn-secondary "Secondary" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| button.btn.btn-primary "Label: Pay and place ord" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| button.btn.btn-primary "Start making" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| div.scroll-x "Phone mockups, scroll si" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| button.icon-btn "Cart, 2 items" | #3830B8 | 3 / 2 | #FFFFFF | 9.198 | ok |
| button.btn.btn-secondary "Add" | #3830B8 | 3 / 2 | #FFFFFF | 9.198 | ok |
| button.btn.btn-primary.btn-block "Pay and place order" | #3830B8 | 3 / 2 | #FFFFFF | 9.198 | ok |
| button.btn.btn-secondary.btn-block "Back to menu" | #3830B8 | 3 / 2 | #E8F8F0 | 8.373 | ok |
| div.scroll-x "Tablet mockup, scrolls s" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| button.btn.btn-primary.btn-block.act "Start making" | #3830B8 | 3 / 2 | #FFFFFF | 9.198 | ok |
| button.btn.btn-secondary.btn-block.act "Got it" | #3830B8 | 3 / 2 | #FFF0C0 | 8.093 | ok |
| button.btn.btn-primary.btn-block.act "Mark ready" | #3830B8 | 3 / 2 | #FFFFFF | 9.198 | ok |
| button.btn.btn-secondary.btn-block.act "Mark picked up" | #3830B8 | 3 / 2 | #FFFFFF | 9.198 | ok |
| a "Back to the overview and" | #1D4ED8 | 3 / 2 | #F4F4F5 | 6.097 | ok |

## 5. Icons (svg.ic) stroke colour vs the background behind them (17 icons; 0 below 3:1)

| icon in | stroke | behind | exact | result |
| --- | --- | --- | ---: | --- |
| span.badge.st-received "Received" | #FFFFFF | #2858D0 | 6.182 | ok |
| span.badge.st-being-made "Being made" | #FFFFFF | #B04800 | 5.566 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #107838 | 5.577 | ok |
| span.badge.st-picked-up "Picked up" | #FFFFFF | #305858 | 7.887 | ok |
| span.badge.st-cancelled "Canceled" | #FFFFFF | #B81028 | 6.682 | ok |
| button.icon-btn "2" | #082830 | #FFFFFF | 15.481 | ok |
| div.thumb "" | #305858 | #D8F0E8 | 6.591 | ok |
| div.thumb "" | #305858 | #D8F0E8 | 6.591 | ok |
| span.tag.tag-unavailable "Unavailable" | #B81028 | #F8E0E0 | 5.323 | ok |
| div.banner.banner-success "ReadyYour order is r" | #107838 | #D8F8E0 | 4.892 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #107838 | 5.577 | ok |
| div.banner "Back online." | #2858D0 | #E0E8FF | 5.050 | ok |
| span.badge.st-received "Received" | #FFFFFF | #2858D0 | 6.182 | ok |
| span.badge.st-received "Received" | #FFFFFF | #2858D0 | 6.182 | ok |
| span.tag.tag-check "Check this order" | #985000 | #FFF0C0 | 5.306 | ok |
| span.badge.st-being-made "Being made" | #FFFFFF | #B04800 | 5.566 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #107838 | 5.577 | ok |

## 6. Logo tile backgrounds (informational)

```json
[
 {
  "i": 0,
  "bg": "rgb(232, 248, 240)",
  "ink": "#082830",
  "accent": "#FFC830",
  "cls": "lv full"
 },
 {
  "i": 1,
  "bg": "rgb(255, 255, 255)",
  "ink": "#082830",
  "accent": "#082830",
  "cls": "lv one"
 },
 {
  "i": 2,
  "bg": "rgb(8, 40, 48)",
  "ink": "#fff",
  "accent": "#FFC830",
  "cls": "lv rev"
 },
 {
  "i": 3,
  "bg": "rgb(232, 248, 240)",
  "ink": "#082830",
  "accent": "#FFC830",
  "cls": "lv full"
 },
 {
  "i": 4,
  "bg": "rgb(255, 255, 255)",
  "ink": "#082830",
  "accent": "#082830",
  "cls": "lv one"
 },
 {
  "i": 5,
  "bg": "rgb(8, 40, 48)",
  "ink": "#fff",
  "accent": "#FFC830",
  "cls": "lv rev"
 },
 {
  "i": 6,
  "bg": "rgb(232, 248, 240)",
  "ink": "#082830",
  "accent": "#FFC830",
  "cls": "lv full"
 },
 {
  "i": 7,
  "bg": "rgb(255, 255, 255)",
  "ink": "#082830",
  "accent": "#082830",
  "cls": "lv one"
 },
 {
  "i": 8,
  "bg": "rgb(8, 40, 48)",
  "ink": "#fff",
  "accent": "#FFC830",
  "cls": "lv rev"
 }
]
```
