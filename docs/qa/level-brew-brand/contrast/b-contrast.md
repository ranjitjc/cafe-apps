# Direction B Graphite: contrast recomputed by script

Source file: docs/brand/level-brew/direction-b-graphite.html. Formula: WCAG 2.x relative luminance, ratio = (L1+0.05)/(L2+0.05), exact (untruncated). Tolerance for UI's truncated numbers: 0.02.

## Tokens read from :root

| role | value |
| --- | --- |
| --color-bg-page | #F0F0F8 |
| --color-surface | #FFFFFF |
| --color-surface-sunken | #E8E8F0 |
| --color-surface-disabled | #D8D8E0 |
| --color-surface-inverse | #101018 |
| --color-text | #101018 |
| --color-text-muted | #484858 |
| --color-text-disabled | #707080 |
| --color-text-on-fill | #FFFFFF |
| --color-text-inverse | #FFFFFF |
| --color-text-link | #2840D8 |
| --color-border-subtle | #D0D0E0 |
| --color-border-control | #707080 |
| --color-focus | #2840D8 |
| --color-focus-inverse | #C8F038 |
| --color-action-primary | #101018 |
| --color-action-primary-hover | #303048 |
| --color-action-primary-active | #484858 |
| --color-action-primary-subtle | #E0E8F8 |
| --color-action-destructive | #B81028 |
| --color-action-destructive-hover | #901020 |
| --color-selected-border | #101018 |
| --color-selected-bg | #E0E8F8 |
| --color-info-strong | #2840D8 |
| --color-info-subtle | #E0E8F8 |
| --color-info-text | #2840D8 |
| --color-success-strong | #087840 |
| --color-success-subtle | #E0F8E8 |
| --color-success-text | #087840 |
| --color-warning-strong | #985000 |
| --color-warning-subtle | #F8F0C8 |
| --color-warning-text | #804000 |
| --color-error-strong | #B81028 |
| --color-error-subtle | #F8E0E8 |
| --color-error-text | #B81028 |
| --color-neutral-strong | #484858 |
| --color-neutral-subtle | #E8E8F0 |
| --color-neutral-text | #484858 |
| --color-attention-border | #985000 |
| --color-attention-bg | #F8F0C8 |
| --color-status-received | #1868C8 |
| --color-status-being-made | #7830C8 |
| --color-status-ready | #087840 |
| --color-status-picked-up | #484858 |
| --color-status-cancelled | #B81028 |
| --color-item-unavailable-bg | #F8E0E8 |
| --color-item-unavailable-text | #B81028 |
| --color-accent | #C8F038 |

## 1. Numbers printed on the board vs exact (64 numbers; 0 flagged)

| table | row | printed | closest computed pair | exact | exact minus printed | needs | board says | result |
| --- | --- | ---: | --- | ---: | ---: | ---: | --- | --- |
| main | Ink #101018 on Paper #FFFFFF | 18.93 | #101018 #101018 / #FFFFFF #FFFFFF | 18.930 | 0.000 | 4.5 | Pass | ok |
| main | Ink on Fog #F0F0F8 | 16.69 | Ink #101018 / #F0F0F8 #F0F0F8 | 16.699 | 0.009 | 4.5 | Pass | ok |
| main | Ink on Mist #E8E8F0 / Ice #E0E8F8 | 15.53 | Ink #101018 / #E8E8F0 #E8E8F0 | 15.534 | 0.004 | 4.5 | Pass | ok |
| main | Ink on Mist #E8E8F0 / Ice #E0E8F8 | 15.38 | Ink #101018 / #E0E8F8 #E0E8F8 | 15.385 | 0.005 | 4.5 | Pass | ok |
| main | Ink on success tint #E0F8E8 / warning tint #F8F0C8 | 16.91 | Ink #101018 / success tint #E0F8E8 | 16.912 | 0.002 | 4.5 | Pass | ok |
| main | Ink on success tint #E0F8E8 / warning tint #F8F0C8 | 16.48 | Ink #101018 / warning tint #F8F0C8 | 16.487 | 0.007 | 4.5 | Pass | ok |
| main | Ink on error tint #F8E0E8 | 15.16 | Ink #101018 / error tint #F8E0E8 | 15.161 | 0.001 | 4.5 | Pass | ok |
| main | Slate #484858 on Paper / Fog | 8.96 | #484858 #484858 / Paper #FFFFFF | 8.961 | 0.001 | 4.5 | Pass | ok |
| main | Slate #484858 on Paper / Fog | 7.90 | #484858 #484858 / Fog #F0F0F8 | 7.905 | 0.005 | 4.5 | Pass | ok |
| main | Slate on Mist / Ice | 7.35 | Slate #484858 / Mist #E8E8F0 | 7.353 | 0.003 | 4.5 | Pass | ok |
| main | Slate on Mist / Ice | 7.28 | Slate #484858 / Ice #E0E8F8 | 7.283 | 0.003 | 4.5 | Pass | ok |
| main | Slate on warning tint / Ash #D8D8E0 | 7.80 | Slate #484858 / warning tint #F8F0C8 | 7.805 | 0.005 | 4.5 | Pass | ok |
| main | Slate on warning tint / Ash #D8D8E0 | 6.32 | Slate #484858 / #D8D8E0 #D8D8E0 | 6.323 | 0.003 | 4.5 | Pass | ok |
| main | White on Ink / Graphite #303048 / Slate | 18.93 | White #FFFFFF / Ink #101018 | 18.930 | 0.000 | 4.5 | Pass | ok |
| main | White on Ink / Graphite #303048 / Slate | 12.78 | White #FFFFFF / #303048 #303048 | 12.789 | 0.009 | 4.5 | Pass | ok |
| main | White on Ink / Graphite #303048 / Slate | 8.96 | White #FFFFFF / Slate #484858 | 8.961 | 0.001 | 4.5 | Pass | ok |
| main | White on Signal red #B81028 / hover #901020 | 6.68 | White #FFFFFF / #B81028 #B81028 | 6.682 | 0.002 | 4.5 | Pass | ok |
| main | White on Signal red #B81028 / hover #901020 | 9.20 | White #FFFFFF / #901020 #901020 | 9.207 | 0.007 | 4.5 | Pass | ok |
| main | Ink on Paper | 18.93 | Ink #101018 / Paper #FFFFFF | 18.930 | 0.000 | 4.5 | Pass | ok |
| main | Cobalt #2840D8 on Paper / Fog / Ice | 7.46 | #2840D8 #2840D8 / Paper #FFFFFF | 7.460 | -0.000 | 4.5 | Pass | ok |
| main | Cobalt #2840D8 on Paper / Fog / Ice | 6.58 | #2840D8 #2840D8 / Fog #F0F0F8 | 6.580 | 0.000 | 4.5 | Pass | ok |
| main | Cobalt #2840D8 on Paper / Fog / Ice | 6.06 | #2840D8 #2840D8 / Ice #E0E8F8 | 6.063 | 0.003 | 4.5 | Pass | ok |
| main | White on Ink | 18.93 | White #FFFFFF / Ink #101018 | 18.930 | 0.000 | 4.5 | Pass | ok |
| main | Ink on Volt #C8F038 | 14.40 | Ink #101018 / #C8F038 #C8F038 | 14.402 | 0.002 | 4.5 | Pass | ok |
| main | Signal green #087840 on #E0F8E8 | 4.97 | #087840 #087840 / #E0F8E8 #E0F8E8 | 4.975 | 0.005 | 4.5 | Pass | ok |
| main | Warning text #804000 on #F8F0C8 / Signal red on #F8E0E8 | 6.89 | #804000 #804000 / #F8F0C8 #F8F0C8 | 6.899 | 0.009 | 4.5 | Pass | ok |
| main | Warning text #804000 on #F8F0C8 / Signal red on #F8E0E8 | 5.35 | Signal red #B81028 / #F8E0E8 #F8E0E8 | 5.351 | 0.001 | 4.5 | Pass | ok |
| main | Steel #707080 vs Paper / Fog / Mist | 4.86 | #707080 #707080 / Paper #FFFFFF | 4.863 | 0.003 | 3 | Pass | ok |
| main | Steel #707080 vs Paper / Fog / Mist | 4.28 | #707080 #707080 / Fog #F0F0F8 | 4.290 | 0.010 | 3 | Pass | ok |
| main | Steel #707080 vs Paper / Fog / Mist | 3.99 | #707080 #707080 / Mist #E8E8F0 | 3.990 | 0.000 | 3 | Pass | ok |
| main | Cobalt ring vs Fog / Paper / Mist | 6.58 | Cobalt #2840D8 / Fog #F0F0F8 | 6.580 | 0.000 | 3 | Pass | ok |
| main | Cobalt ring vs Fog / Paper / Mist | 7.46 | Cobalt #2840D8 / Paper #FFFFFF | 7.460 | -0.000 | 3 | Pass | ok |
| main | Cobalt ring vs Fog / Paper / Mist | 6.12 | Cobalt #2840D8 / Mist #E8E8F0 | 6.121 | 0.001 | 3 | Pass | ok |
| main | Cobalt ring vs Ice / warning tint | 6.06 | Cobalt #2840D8 / Ice #E0E8F8 | 6.063 | 0.003 | 3 | Pass | ok |
| main | Cobalt ring vs Ice / warning tint | 6.49 | Cobalt #2840D8 / warning tint #F8F0C8 | 6.497 | 0.007 | 3 | Pass | ok |
| main | Volt #C8F038 ring vs Ink | 14.40 | #C8F038 #C8F038 / Ink #101018 | 14.402 | 0.002 | 3 | Pass | ok |
| main | Ink fill vs Fog / Paper / Ice | 16.69 | Ink #101018 / Fog #F0F0F8 | 16.699 | 0.009 | 3 | Pass | ok |
| main | Ink fill vs Fog / Paper / Ice | 18.93 | Ink #101018 / Paper #FFFFFF | 18.930 | 0.000 | 3 | Pass | ok |
| main | Ink fill vs Fog / Paper / Ice | 15.38 | Ink #101018 / Ice #E0E8F8 | 15.385 | 0.005 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Paper / Fog | 5.25 | #985000 #985000 / warning tint #F8F0C8 | 5.252 | 0.002 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Paper / Fog | 6.03 | #985000 #985000 / Paper #FFFFFF | 6.030 | 0.000 | 3 | Pass | ok |
| main | Warning #985000 vs warning tint / Paper / Fog | 5.31 | #985000 #985000 / Fog #F0F0F8 | 5.319 | 0.009 | 3 | Pass | ok |
| main | Strong tones vs their tints (lowest of info/success/error strong on tint) | 4.97 | computed 6.063 / 4.975 / 5.351 | 4.975 | 0.005 | 3 | Pass | ok |
| main | Strong tones vs their tints (highest of info/success/error strong on tint) | 6.06 | computed 6.063 / 4.975 / 5.351 | 6.063 | 0.003 | 3 | Pass | ok |
| status | Received (inbox) vs white | 5.45 | #1868C8 / #FFFFFF | 5.450 | 0.000 | 4.5 | Pass | ok |
| status | Received (inbox) vs surface | 5.45 | #1868C8 / #FFFFFF | 5.450 | 0.000 | 3 | Pass | ok |
| status | Received (inbox) vs page | 4.80 | #1868C8 / #F0F0F8 | 4.808 | 0.008 | 3 | Pass | ok |
| status | Received (inbox) vs attention-bg | 4.74 | #1868C8 / #F8F0C8 | 4.747 | 0.007 | 3 | Pass | ok |
| status | Being made (coffee) vs white | 6.87 | #7830C8 / #FFFFFF | 6.873 | 0.003 | 4.5 | Pass | ok |
| status | Being made (coffee) vs surface | 6.87 | #7830C8 / #FFFFFF | 6.873 | 0.003 | 3 | Pass | ok |
| status | Being made (coffee) vs page | 6.06 | #7830C8 / #F0F0F8 | 6.063 | 0.003 | 3 | Pass | ok |
| status | Being made (coffee) vs attention-bg | 5.98 | #7830C8 / #F8F0C8 | 5.986 | 0.006 | 3 | Pass | ok |
| status | Ready (bell-ring) vs white | 5.56 | #087840 / #FFFFFF | 5.569 | 0.009 | 4.5 | Pass | ok |
| status | Ready (bell-ring) vs surface | 5.56 | #087840 / #FFFFFF | 5.569 | 0.009 | 3 | Pass | ok |
| status | Ready (bell-ring) vs page | 4.91 | #087840 / #F0F0F8 | 4.912 | 0.002 | 3 | Pass | ok |
| status | Ready (bell-ring) vs attention-bg | 4.85 | #087840 / #F8F0C8 | 4.850 | 0.000 | 3 | Pass | ok |
| status | Picked up (circle-check) vs white | 8.96 | #484858 / #FFFFFF | 8.961 | 0.001 | 4.5 | Pass | ok |
| status | Picked up (circle-check) vs surface | 8.96 | #484858 / #FFFFFF | 8.961 | 0.001 | 3 | Pass | ok |
| status | Picked up (circle-check) vs page | 7.90 | #484858 / #F0F0F8 | 7.905 | 0.005 | 3 | Pass | ok |
| status | Picked up (circle-check) vs attention-bg | 7.80 | #484858 / #F8F0C8 | 7.805 | 0.005 | 3 | Pass | ok |
| status | Canceled (circle-x) vs white | 6.68 | #B81028 / #FFFFFF | 6.682 | 0.002 | 4.5 | Pass | ok |
| status | Canceled (circle-x) vs surface | 6.68 | #B81028 / #FFFFFF | 6.682 | 0.002 | 3 | Pass | ok |
| status | Canceled (circle-x) vs page | 5.89 | #B81028 / #F0F0F8 | 5.894 | 0.004 | 3 | Pass | ok |
| status | Canceled (circle-x) vs attention-bg | 5.81 | #B81028 / #F8F0C8 | 5.819 | 0.009 | 3 | Pass | ok |

Rows the script could not resolve to two or more colours: none

## 2. Role audit from :root (86 pairs; 0 below need)

| foreground | fg hex | background | bg hex | use | exact | needs | result |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| text | #101018 | surface | #FFFFFF | body on card | 18.930 | 4.5 | ok |
| text | #101018 | bg-page | #F0F0F8 | body on page | 16.699 | 4.5 | ok |
| text | #101018 | surface-sunken | #E8E8F0 | body on sunken | 15.534 | 4.5 | ok |
| text | #101018 | selected-bg | #E0E8F8 | body on selected row | 15.385 | 4.5 | ok |
| text | #101018 | action-primary-subtle | #E0E8F8 | body on secondary hover | 15.385 | 4.5 | ok |
| text | #101018 | info-subtle | #E0E8F8 | body on info banner | 15.385 | 4.5 | ok |
| text | #101018 | success-subtle | #E0F8E8 | body on success banner | 16.912 | 4.5 | ok |
| text | #101018 | warning-subtle | #F8F0C8 | body on warning | 16.487 | 4.5 | ok |
| text | #101018 | error-subtle | #F8E0E8 | body on error banner | 15.161 | 4.5 | ok |
| text | #101018 | attention-bg | #F8F0C8 | body on attention card / check tag | 16.487 | 4.5 | ok |
| text | #101018 | neutral-subtle | #E8E8F0 | body on neutral | 15.534 | 4.5 | ok |
| text | #101018 | accent | #C8F038 | text on accent chip | 14.402 | 4.5 | ok |
| text-muted | #484858 | surface | #FFFFFF | muted on card | 8.961 | 4.5 | ok |
| text-muted | #484858 | bg-page | #F0F0F8 | muted on page | 7.905 | 4.5 | ok |
| text-muted | #484858 | surface-sunken | #E8E8F0 | muted on sunken (thumb icon) | 7.353 | 4.5 | ok |
| text-muted | #484858 | selected-bg | #E0E8F8 | muted on selected row | 7.283 | 4.5 | ok |
| text-muted | #484858 | attention-bg | #F8F0C8 | muted on attention card | 7.805 | 4.5 | ok |
| text-muted | #484858 | surface-disabled | #D8D8E0 | muted on blocked option | 6.323 | 4.5 | ok |
| text-muted | #484858 | neutral-subtle | #E8E8F0 | muted on neutral | 7.353 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary | #101018 | primary label | 18.930 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary-hover | #303048 | primary label hover | 12.789 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-primary-active | #484858 | primary label pressed | 8.961 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-destructive | #B81028 | destructive label | 6.682 | 4.5 | ok |
| text-on-fill | #FFFFFF | action-destructive-hover | #901020 | destructive label hover | 9.207 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-received | #1868C8 | status Received label | 5.450 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-being-made | #7830C8 | status Being made label | 6.873 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-ready | #087840 | status Ready label | 5.569 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-picked-up | #484858 | status Picked up label | 8.961 | 4.5 | ok |
| text-on-fill | #FFFFFF | status-cancelled | #B81028 | status Canceled label | 6.682 | 4.5 | ok |
| action-primary | #101018 | surface | #FFFFFF | secondary button label on card | 18.930 | 4.5 | ok |
| action-primary | #101018 | action-primary-subtle | #E0E8F8 | secondary label on hover tint | 15.385 | 4.5 | ok |
| text-link | #2840D8 | surface | #FFFFFF | link on card | 7.460 | 4.5 | ok |
| text-link | #2840D8 | bg-page | #F0F0F8 | link on page | 6.580 | 4.5 | ok |
| text-link | #2840D8 | selected-bg | #E0E8F8 | link on selected row | 6.063 | 4.5 | ok |
| text-link | #2840D8 | info-subtle | #E0E8F8 | link on info banner | 6.063 | 4.5 | ok |
| text-inverse | #FFFFFF | surface-inverse | #101018 | tablet top bar text | 18.930 | 4.5 | ok |
| info-text | #2840D8 | info-subtle | #E0E8F8 | info text | 6.063 | 4.5 | ok |
| success-text | #087840 | success-subtle | #E0F8E8 | success text | 4.975 | 4.5 | ok |
| warning-text | #804000 | warning-subtle | #F8F0C8 | warning text | 6.899 | 4.5 | ok |
| error-text | #B81028 | error-subtle | #F8E0E8 | error text | 5.351 | 4.5 | ok |
| neutral-text | #484858 | neutral-subtle | #E8E8F0 | neutral text | 7.353 | 4.5 | ok |
| item-unavailable-text | #B81028 | item-unavailable-bg | #F8E0E8 | Unavailable tag | 5.351 | 4.5 | ok |
| item-unavailable-text | #B81028 | surface | #FFFFFF | Unavailable text on card | 6.682 | 4.5 | ok |
| error-text | #B81028 | surface | #FFFFFF | error text on card | 6.682 | 4.5 | ok |
| success-text | #087840 | surface | #FFFFFF | success text on card | 5.569 | 4.5 | ok |
| warning-text | #804000 | attention-bg | #F8F0C8 | warning text on attention | 6.899 | 4.5 | ok |
| border-control | #707080 | surface | #FFFFFF | input edge on card | 4.863 | 3 | ok |
| border-control | #707080 | bg-page | #F0F0F8 | input edge on page | 4.290 | 3 | ok |
| border-control | #707080 | surface-sunken | #E8E8F0 | input edge on sunken | 3.990 | 3 | ok |
| focus | #2840D8 | surface | #FFFFFF | focus ring on card | 7.460 | 3 | ok |
| focus | #2840D8 | bg-page | #F0F0F8 | focus ring on page | 6.580 | 3 | ok |
| focus | #2840D8 | surface-sunken | #E8E8F0 | focus ring on sunken | 6.121 | 3 | ok |
| focus | #2840D8 | selected-bg | #E0E8F8 | focus ring on selected row | 6.063 | 3 | ok |
| focus | #2840D8 | attention-bg | #F8F0C8 | focus ring on attention card | 6.497 | 3 | ok |
| focus | #2840D8 | info-subtle | #E0E8F8 | focus ring on info banner | 6.063 | 3 | ok |
| focus | #2840D8 | success-subtle | #E0F8E8 | focus ring on success banner | 6.665 | 3 | ok |
| focus | #2840D8 | action-primary-subtle | #E0E8F8 | focus ring on tinted hover | 6.063 | 3 | ok |
| focus-inverse | #C8F038 | surface-inverse | #101018 | focus ring on dark bar | 14.402 | 3 | ok |
| action-primary | #101018 | bg-page | #F0F0F8 | primary fill vs page | 16.699 | 3 | ok |
| action-primary | #101018 | surface | #FFFFFF | primary fill vs card | 18.930 | 3 | ok |
| action-primary | #101018 | selected-bg | #E0E8F8 | primary fill vs selected | 15.385 | 3 | ok |
| selected-border | #101018 | surface | #FFFFFF | selected border vs card | 18.930 | 3 | ok |
| selected-border | #101018 | selected-bg | #E0E8F8 | selected border vs its fill | 15.385 | 3 | ok |
| attention-border | #985000 | attention-bg | #F8F0C8 | attention edge vs tint | 5.252 | 3 | ok |
| attention-border | #985000 | surface | #FFFFFF | attention edge vs card | 6.030 | 3 | ok |
| attention-border | #985000 | bg-page | #F0F0F8 | attention edge vs page | 5.319 | 3 | ok |
| status-received | #1868C8 | surface | #FFFFFF | status fill vs card | 5.450 | 3 | ok |
| status-being-made | #7830C8 | surface | #FFFFFF | status fill vs card | 6.873 | 3 | ok |
| status-ready | #087840 | surface | #FFFFFF | status fill vs card | 5.569 | 3 | ok |
| status-picked-up | #484858 | surface | #FFFFFF | status fill vs card | 8.961 | 3 | ok |
| status-cancelled | #B81028 | surface | #FFFFFF | status fill vs card | 6.682 | 3 | ok |
| status-received | #1868C8 | bg-page | #F0F0F8 | status fill vs page | 4.808 | 3 | ok |
| status-being-made | #7830C8 | bg-page | #F0F0F8 | status fill vs page | 6.063 | 3 | ok |
| status-ready | #087840 | bg-page | #F0F0F8 | status fill vs page | 4.912 | 3 | ok |
| status-picked-up | #484858 | bg-page | #F0F0F8 | status fill vs page | 7.905 | 3 | ok |
| status-cancelled | #B81028 | bg-page | #F0F0F8 | status fill vs page | 5.894 | 3 | ok |
| status-received | #1868C8 | attention-bg | #F8F0C8 | status fill vs attention card | 4.747 | 3 | ok |
| status-being-made | #7830C8 | attention-bg | #F8F0C8 | status fill vs attention card | 5.986 | 3 | ok |
| status-ready | #087840 | attention-bg | #F8F0C8 | status fill vs attention card | 4.850 | 3 | ok |
| status-picked-up | #484858 | attention-bg | #F8F0C8 | status fill vs attention card | 7.805 | 3 | ok |
| status-cancelled | #B81028 | attention-bg | #F8F0C8 | status fill vs attention card | 5.819 | 3 | ok |
| info-strong | #2840D8 | info-subtle | #E0E8F8 | info icon/edge | 6.063 | 3 | ok |
| success-strong | #087840 | success-subtle | #E0F8E8 | success icon/edge | 4.975 | 3 | ok |
| error-strong | #B81028 | error-subtle | #F8E0E8 | error icon/edge | 5.351 | 3 | ok |
| warning-strong | #985000 | warning-subtle | #F8F0C8 | warning icon/edge | 5.252 | 3 | ok |
| accent | #C8F038 | surface-inverse | #101018 | accent on dark (logo, icon) | 14.402 | 3 | ok |

## 3. Computed text colour vs effective background (493 text elements, 48 unique combinations; 0 below need)

Large text (>= 24 px, or >= 18.66 px and bold) needs 3, other text 4.5. Disabled controls, svg text (logos) and the grayscale duplicate are skipped.

| where | fg | bg | font px / weight | exact | needs | count | example | result |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| board chrome | #087840 | #E0F8E8 | 16 / 700 | 4.975 | 4.5 | 1 | "Success" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #B81028 | #F8E0E8 | 16 / 700 | 5.351 | 4.5 | 1 | "Error" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #B81028 | #F8E0E8 | 14 / 600 | 5.351 | 4.5 | 1 | "Unavailable" (article.card.item > div.stack > span.tag.tag-unavailable) | ok |
| mockup/sample | #FFFFFF | #1868C8 | 16 / 700 | 5.450 | 4.5 | 3 | "Received" (div.sw-group > div.device.device-phone.states > span.badge.st-received) | ok |
| board chrome | #FFFFFF | #1868C8 | 16 / 700 | 5.450 | 4.5 | 1 | "Received" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #087840 | 16 / 700 | 5.569 | 4.5 | 3 | "Ready" (div.sw-group > div.device.device-phone.states > span.badge.st-ready) | ok |
| board chrome | #FFFFFF | #087840 | 16 / 700 | 5.569 | 4.5 | 1 | "Ready" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #2840D8 | #E0E8F8 | 16 / 700 | 6.063 | 4.5 | 1 | "Info" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #1D4ED8 | #F4F4F5 | 15 / 400 | 6.097 | 4.5 | 2 | "LEVEL Brew brand directions" (div.page > p.crumbs > a) | ok |
| board chrome | #FFFFFF | #B81028 | 16 / 700 | 6.682 | 4.5 | 2 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #B81028 | 16 / 700 | 6.682 | 4.5 | 1 | "Canceled" (div.sw-group > div.device.device-phone.states > span.badge.st-cancelled) | ok |
| mockup/sample | #FFFFFF | #7830C8 | 16 / 700 | 6.873 | 4.5 | 2 | "Being made" (div.sw-group > div.device.device-phone.states > span.badge.st-being-made) | ok |
| board chrome | #FFFFFF | #7830C8 | 16 / 700 | 6.873 | 4.5 | 1 | "Being made" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #804000 | #F8F0C8 | 16 / 700 | 6.899 | 4.5 | 1 | "Warning" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #484858 | #E0E8F8 | 14 / 400 | 7.283 | 4.5 | 2 | "Selected option row (shows the selected " (div.main > div.selected > p.t-caption.muted) | ok |
| board chrome | #2840D8 | #FFFFFF | 16 / 700 | 7.460 | 4.5 | 1 | "Link" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #484858 | #F0F0F8 | 14 / 400 | 7.905 | 4.5 | 2 | "Caption: placed at 7:31 AM" (div.grid-2 > div.device.device-phone.card > p.t-caption.muted) | ok |
| mockup/sample | #484858 | #E0F8E8 | 14 / 400 | 8.006 | 4.5 | 1 | "Marked ready at 7:41 AM" (div.banner.banner-success > div.banner-body.stack > p.t-caption.muted) | ok |
| board chrome | #3F3F46 | #E4E4E7 | 13 / 400 | 8.231 | 4.5 | 1 | "LEVEL Brew" (figure.icon-fig > div.tab-strip > span) | ok |
| board chrome | #484858 | #FFFFFF | 16 / 700 | 8.961 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #FFFFFF | #484858 | 16 / 700 | 8.961 | 4.5 | 2 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #484858 | 16 / 700 | 8.961 | 4.5 | 2 | "Picked up" (div.sw-group > div.device.device-phone.states > span.badge.st-picked-up) | ok |
| mockup/sample | #484858 | #FFFFFF | 14 / 400 | 8.961 | 4.5 | 6 | "Double shot, steamed milk." (article.card.item > div > p.t-caption.muted) | ok |
| board chrome | #3F3F46 | #F4F4F5 | 13 / 700 | 9.501 | 4.5 | 4 | "Ready push, title" (div.voice > blockquote > b) | ok |
| board chrome | #3F3F46 | #FFFFFF | 15 / 700 | 10.444 | 4.5 | 66 | "Feature" (header.hdr > dl > dt) | ok |
| board chrome | #FFFFFF | #303048 | 16 / 700 | 12.789 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #FFFFFF | #303048 | 16 / 700 | 12.789 | 4.5 | 1 | "Hover" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary.is-hover) | ok |
| board chrome | #101018 | #D8D8E0 | 16 / 700 | 13.358 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #C8F038 | #101018 | 16 / 700 | 14.402 | 4.5 | 1 | "Focus" (ul.sw-list > li.sw > span.chip) | ok |
| board chrome | #101018 | #E0E8F8 | 16 / 700 | 15.385 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #101018 | #E0E8F8 | 16 / 700 | 15.385 | 4.5 | 2 | "Oat milk" (div.selected > p > b) | ok |
| board chrome | #101018 | #E8E8F0 | 16 / 700 | 15.534 | 4.5 | 1 | "Aa" (ul.sw-list > li.sw > span.chip) | ok |
| mockup/sample | #101018 | #E8E8F0 | 18 / 700 | 15.534 | 4.5 | 3 | "2" (section > h4.col-head.t-title > span.n) | ok |
| board chrome | #18181B | #F4F4F5 | 15 / 400 | 16.118 | 4.5 | 37 | "/ Direction B: Graphite" (body.chrome > div.page > p.crumbs) | ok |
| mockup/sample | #101018 | #F8F0C8 | 28 / 700 | 16.487 | 3 | 2 | "Order 43" (article.card.o-card.attention > div.top > span.t-display) | ok |
| mockup/sample | #101018 | #F8F0C8 | 16 / 600 | 16.487 | 4.5 | 1 | "Check this order" (article.card.o-card.attention > p > span.tag.tag-check) | ok |
| board chrome | #101018 | #F0F0F8 | 13 / 700 | 16.699 | 4.5 | 7 | "Full color" (div.lv-row > div.lv.full > span.lv-name) | ok |
| mockup/sample | #101018 | #F0F0F8 | 32 / 700 | 16.699 | 3 | 10 | "Order 42" (div.grid-2 > div.device.device-phone.card > p.t-display) | ok |
| mockup/sample | #101018 | #F0F0F8 | 20 / 600 | 16.699 | 4.5 | 3 | "Flat white, oat cortado" (div.grid-2 > div.device.device-phone.card > p.t-title) | ok |
| mockup/sample | #101018 | #E0F8E8 | 16 / 400 | 16.912 | 4.5 | 2 | "Pick it up at the counter." (div.banner.banner-success > div.banner-body.stack > p) | ok |
| board chrome | #18181B | #FFFFFF | 28 / 700 | 17.717 | 3 | 9 | "Direction B: Graphite" (main > header.hdr > h1) | ok |
| board chrome | #18181B | #FFFFFF | 16 / 400 | 17.717 | 4.5 | 251 | "Modern and clean. Cool neutrals, near-bl" (main > header.hdr > p) | ok |
| board chrome | #101018 | #FFFFFF | 13 / 700 | 18.930 | 4.5 | 4 | "One color" (div.lv-row > div.lv.one > span.lv-name) | ok |
| board chrome | #FFFFFF | #101018 | 13 / 700 | 18.930 | 4.5 | 5 | "Reversed" (div.lv-row > div.lv.rev > span.lv-name) | ok |
| mockup/sample | #FFFFFF | #101018 | 16 / 700 | 18.930 | 4.5 | 8 | "Default" (div.sw-group > div.device.device-phone.states > button.btn.btn-primary) | ok |
| mockup/sample | #101018 | #FFFFFF | 16 / 700 | 18.930 | 4.5 | 27 | "Secondary" (div.sw-group > div.device.device-phone.states > button.btn.btn-secondary) | ok |
| mockup/sample | #FFFFFF | #101018 | 24 / 600 | 18.930 | 3 | 1 | "7:42 AM" (div.device.device-tablet > header.t-bar > span.t-clock) | ok |
| mockup/sample | #101018 | #FFFFFF | 28 / 700 | 18.930 | 3 | 6 | "Order 42" (article.card.o-card > div.top > span.t-display) | ok |

## 4. Focus ring as drawn when tabbing (19 stops; 0 fail)

Ring colour vs the background of the element's parent (the ring sits outside the control). Needs 3 and a width of at least 2 px.

| element | ring | width / offset | parent bg | exact | result |
| --- | --- | --- | --- | ---: | --- |
| a "LEVEL Brew brand directi" | #1D4ED8 | 3 / 2 | #F4F4F5 | 6.097 | ok |
| button.btn.btn-primary "Default" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| button.btn.btn-primary.is-hover "Hover" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| button.btn.btn-primary.is-active "Pressed" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| button.btn.btn-primary.is-focus "Focus" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| button.btn.btn-secondary "Secondary" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| button.btn.btn-primary "Label: Pay and place ord" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| button.btn.btn-primary "Start making" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| div.scroll-x "Phone mockups, scroll si" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| button.icon-btn "Cart, 2 items" | #2840D8 | 3 / 2 | #FFFFFF | 7.460 | ok |
| button.btn.btn-secondary "Add" | #2840D8 | 3 / 2 | #FFFFFF | 7.460 | ok |
| button.btn.btn-primary.btn-block "Pay and place order" | #2840D8 | 3 / 2 | #FFFFFF | 7.460 | ok |
| button.btn.btn-secondary.btn-block "Back to menu" | #2840D8 | 3 / 2 | #F0F0F8 | 6.580 | ok |
| div.scroll-x "Tablet mockup, scrolls s" | #1D4ED8 | 3 / 2 | #FFFFFF | 6.702 | ok |
| button.btn.btn-primary.btn-block.act "Start making" | #2840D8 | 3 / 2 | #FFFFFF | 7.460 | ok |
| button.btn.btn-secondary.btn-block.act "Got it" | #2840D8 | 3 / 2 | #F8F0C8 | 6.497 | ok |
| button.btn.btn-primary.btn-block.act "Mark ready" | #2840D8 | 3 / 2 | #FFFFFF | 7.460 | ok |
| button.btn.btn-secondary.btn-block.act "Mark picked up" | #2840D8 | 3 / 2 | #FFFFFF | 7.460 | ok |
| a "Back to the overview and" | #1D4ED8 | 3 / 2 | #F4F4F5 | 6.097 | ok |

## 5. Icons (svg.ic) stroke colour vs the background behind them (17 icons; 0 below 3:1)

| icon in | stroke | behind | exact | result |
| --- | --- | --- | ---: | --- |
| span.badge.st-received "Received" | #FFFFFF | #1868C8 | 5.450 | ok |
| span.badge.st-being-made "Being made" | #FFFFFF | #7830C8 | 6.873 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #087840 | 5.569 | ok |
| span.badge.st-picked-up "Picked up" | #FFFFFF | #484858 | 8.961 | ok |
| span.badge.st-cancelled "Canceled" | #FFFFFF | #B81028 | 6.682 | ok |
| button.icon-btn "2" | #101018 | #FFFFFF | 18.930 | ok |
| div.thumb "" | #484858 | #E8E8F0 | 7.353 | ok |
| div.thumb "" | #484858 | #E8E8F0 | 7.353 | ok |
| span.tag.tag-unavailable "Unavailable" | #B81028 | #F8E0E8 | 5.351 | ok |
| div.banner.banner-success "ReadyYour order is r" | #087840 | #E0F8E8 | 4.975 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #087840 | 5.569 | ok |
| div.banner "Back online." | #2840D8 | #E0E8F8 | 6.063 | ok |
| span.badge.st-received "Received" | #FFFFFF | #1868C8 | 5.450 | ok |
| span.badge.st-received "Received" | #FFFFFF | #1868C8 | 5.450 | ok |
| span.tag.tag-check "Check this order" | #985000 | #F8F0C8 | 5.252 | ok |
| span.badge.st-being-made "Being made" | #FFFFFF | #7830C8 | 6.873 | ok |
| span.badge.st-ready "Ready" | #FFFFFF | #087840 | 5.569 | ok |

## 6. Logo tile backgrounds (informational)

```json
[
 {
  "i": 0,
  "bg": "rgb(240, 240, 248)",
  "ink": "#101018",
  "accent": "#C8F038",
  "cls": "lv full"
 },
 {
  "i": 1,
  "bg": "rgb(255, 255, 255)",
  "ink": "#101018",
  "accent": "#fff",
  "cls": "lv one"
 },
 {
  "i": 2,
  "bg": "rgb(16, 16, 24)",
  "ink": "#fff",
  "accent": "#C8F038",
  "cls": "lv rev"
 },
 {
  "i": 3,
  "bg": "rgb(240, 240, 248)",
  "ink": "#101018",
  "accent": "#C8F038",
  "cls": "lv full"
 },
 {
  "i": 4,
  "bg": "rgb(255, 255, 255)",
  "ink": "#101018",
  "accent": "#fff",
  "cls": "lv one"
 },
 {
  "i": 5,
  "bg": "rgb(16, 16, 24)",
  "ink": "#fff",
  "accent": "#C8F038",
  "cls": "lv rev"
 },
 {
  "i": 6,
  "bg": "rgb(240, 240, 248)",
  "ink": "#101018",
  "accent": "#C8F038",
  "cls": "lv full"
 },
 {
  "i": 7,
  "bg": "rgb(255, 255, 255)",
  "ink": "#101018",
  "accent": "#fff",
  "cls": "lv one"
 },
 {
  "i": 8,
  "bg": "rgb(16, 16, 24)",
  "ink": "#fff",
  "accent": "#C8F038",
  "cls": "lv rev"
 }
]
```
