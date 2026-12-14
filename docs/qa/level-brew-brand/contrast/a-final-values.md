# Direction A final values: every pair recomputed by script

Run by tests/qa/level-brew-brand/final-values.spec.ts. Formula: helpers.ts (WCAG 2.x relative luminance). Pairs: 121. Max |UI - exact|: 0.0099. Thinnest margin over threshold: 0.3039 (T42).

## Mismatches over 0.01 (0)
None.

## Failing pairs (exact < need) (0)
None.

## Pairs where UI's number is not the round-down (floor, 2 dp) of the exact ratio (6)
- T9 printed 12.07, floor(exact) 12.06 (exact 12.0696)
- T22 printed 7.27, floor(exact) 7.26 (exact 7.2697)
- T29 printed 7.27, floor(exact) 7.26 (exact 7.2697)
- T32 printed 5.98, floor(exact) 5.97 (exact 5.9798)
- T34c printed 6.54, floor(exact) 6.53 (exact 6.5399)
- U10c printed 5.98, floor(exact) 5.97 (exact 5.9798)

## Exempt, not relied on, link vs body
- exempt T57 #887058 on #E0D8C8: printed 3.29, exact 3.2907
- not relied #E8A838 on #FFF8F0: printed 1.97, exact 1.9761
- not relied #E8A838 on #F8F0E0: printed 1.83, exact 1.8368
- not relied #E8D8C0 on #FFF8F0: printed 1.32, exact 1.3278
- link vs body #086090 / #281810: printed 2.51, exact 2.5125 (needs 3 or underline)

## Role matrix: combinations below threshold (informational; UI lists only the pairs it uses)
| Kind | Foreground | Background | Ratio | In UI list? |
| --- | --- | --- | --- | --- |
| text | --color-success-text #307028 | --color-selected-bg #F0D8B8 | 4.38 | not listed |
| text | --color-success-text #307028 | --color-action-primary-subtle #F0D8B8 | 4.38 | not listed |
| text | --color-success-text #307028 | --color-surface-disabled #E0D8C8 | 4.27 | not listed |

## All pairs
| Id | Foreground | Background | Need | UI | Exact | Diff | Result | Use |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | #281810 | #FFF8F0 | 4.5 | 16.23 | 16.2308 | 0.0008 | pass | text on surface |
| T2 | #281810 | #F8F0E0 | 4.5 | 15.08 | 15.0865 | 0.0065 | pass | text on page |
| T3 | #281810 | #F0E8D8 | 4.5 | 14.03 | 14.0344 | 0.0044 | pass | text on sunken, neutral-subtle, refunded-bg |
| T4 | #281810 | #F0D8B8 | 4.5 | 12.39 | 12.3901 | 0.0001 | pass | text on selected-bg, primary-subtle |
| T5 | #281810 | #E0E8F0 | 4.5 | 13.81 | 13.8155 | 0.0055 | pass | text on info-subtle, swapped-bg |
| T6 | #281810 | #E8F0E0 | 4.5 | 14.63 | 14.6305 | 0.0005 | pass | text on success-subtle |
| T7 | #281810 | #F8E8B8 | 4.5 | 14.02 | 14.0236 | 0.0036 | pass | text on warning-subtle, attention-bg, flag-bg |
| T8 | #281810 | #F8E0D8 | 4.5 | 13.55 | 13.5507 | 0.0007 | pass | text on error-subtle, unavailable-bg |
| T9 | #281810 | #E0D8C8 | 4.5 | 12.07 | 12.0696 | 0.0004 | pass | text on surface-disabled |
| T10 | #685848 | #FFF8F0 | 4.5 | 6.47 | 6.4772 | 0.0072 | pass | muted on surface |
| T11 | #685848 | #F8F0E0 | 4.5 | 6.02 | 6.0205 | 0.0005 | pass | muted on page |
| T12 | #685848 | #F0E8D8 | 4.5 | 5.60 | 5.6007 | 0.0007 | pass | muted on sunken |
| T13 | #685848 | #F0D8B8 | 4.5 | 4.94 | 4.9445 | 0.0045 | pass | muted on selected-bg |
| T14 | #685848 | #F8E8B8 | 4.5 | 5.59 | 5.5964 | 0.0064 | pass | muted on attention-bg |
| T15 | #685848 | #E0D8C8 | 4.5 | 4.81 | 4.8166 | 0.0066 | pass | muted on surface-disabled |
| T16 | #685848 | #E0E8F0 | 4.5 | 5.51 | 5.5133 | 0.0033 | pass | muted on info-subtle |
| T17 | #685848 | #E8F0E0 | 4.5 | 5.83 | 5.8386 | 0.0086 | pass | muted on success-subtle |
| T18 | #685848 | #F8E0D8 | 4.5 | 5.40 | 5.4076 | 0.0076 | pass | muted on error-subtle |
| T19 | #FFFFFF | #784018 | 4.5 | 8.25 | 8.2509 | 0.0009 | pass | primary label |
| T20 | #FFFFFF | #603010 | 4.5 | 10.89 | 10.8943 | 0.0043 | pass | primary hover label |
| T21 | #FFFFFF | #482008 | 4.5 | 14.13 | 14.1352 | 0.0052 | pass | primary pressed label |
| T22 | #FFFFFF | #B00030 | 4.5 | 7.27 | 7.2697 | 0.0003 | pass | destructive label |
| T23 | #FFFFFF | #880028 | 4.5 | 10.10 | 10.1084 | 0.0084 | pass | destructive hover label |
| T24 | #FFFFFF | #680020 | 4.5 | 13.04 | 13.0478 | 0.0078 | pass | destructive pressed label |
| T25 | #FFFFFF | #305890 | 4.5 | 7.18 | 7.1812 | 0.0012 | pass | status received |
| T26 | #FFFFFF | #883878 | 4.5 | 7.28 | 7.2822 | 0.0022 | pass | status being made |
| T27 | #FFFFFF | #307028 | 4.5 | 6.04 | 6.0449 | 0.0049 | pass | status ready |
| T28 | #FFFFFF | #685848 | 4.5 | 6.82 | 6.8224 | 0.0024 | pass | status picked up |
| T29 | #FFFFFF | #B00030 | 4.5 | 7.27 | 7.2697 | 0.0003 | pass | status canceled |
| T30 | #784018 | #FFF8F0 | 4.5 | 7.83 | 7.8334 | 0.0034 | pass | secondary label on surface |
| T31 | #784018 | #F8F0E0 | 4.5 | 7.28 | 7.2811 | 0.0011 | pass | secondary label on page |
| T32 | #784018 | #F0D8B8 | 4.5 | 5.98 | 5.9798 | 0.0002 | pass | secondary hover |
| T33 | #784018 | #F0E8D8 | 4.5 | 6.77 | 6.7733 | 0.0033 | pass | secondary on sunken |
| T34a | #784018 | #E0E8F0 | 4.5 | 6.66 | 6.6677 | 0.0077 | pass | secondary on info banner |
| T34b | #784018 | #E8F0E0 | 4.5 | 7.06 | 7.0611 | 0.0011 | pass | secondary on success banner |
| T34c | #784018 | #F8E0D8 | 4.5 | 6.54 | 6.5399 | 0.0001 | pass | secondary on error banner |
| T35 | #784018 | #F8E8B8 | 4.5 | 6.76 | 6.7682 | 0.0082 | pass | secondary on attention card |
| T36 | #086090 | #FFF8F0 | 4.5 | 6.46 | 6.4601 | 0.0001 | pass | link on surface |
| T37 | #086090 | #F8F0E0 | 4.5 | 6.00 | 6.0047 | 0.0047 | pass | link on page |
| T38 | #086090 | #F0E8D8 | 4.5 | 5.58 | 5.5859 | 0.0059 | pass | link on sunken |
| T39 | #086090 | #F0D8B8 | 4.5 | 4.93 | 4.9315 | 0.0015 | pass | link on selected-bg (issue 6) |
| T40a | #086090 | #E0E8F0 | 4.5 | 5.49 | 5.4988 | 0.0088 | pass | link on info-subtle |
| T40b | #086090 | #E8F0E0 | 4.5 | 5.82 | 5.8232 | 0.0032 | pass | link on success-subtle |
| T40c | #086090 | #F8E0D8 | 4.5 | 5.39 | 5.3934 | 0.0034 | pass | link on error-subtle |
| T41 | #086090 | #F8E8B8 | 4.5 | 5.58 | 5.5817 | 0.0017 | pass | link on attention card |
| T42 | #086090 | #E0D8C8 | 4.5 | 4.80 | 4.8039 | 0.0039 | pass | link on surface-disabled |
| T43 | #F8F0E0 | #281810 | 4.5 | 15.08 | 15.0865 | 0.0065 | pass | text-inverse on surface-inverse |
| T44 | #305890 | #E0E8F0 | 4.5 | 5.80 | 5.8032 | 0.0032 | pass | info text on info-subtle |
| T45a | #305890 | #FFF8F0 | 4.5 | 6.81 | 6.8178 | 0.0078 | pass | info text on surface |
| T45b | #305890 | #F8F0E0 | 4.5 | 6.33 | 6.3372 | 0.0072 | pass | info text on page |
| T45c | #305890 | #F0E8D8 | 4.5 | 5.89 | 5.8952 | 0.0052 | pass | info text on sunken |
| T46 | #307028 | #E8F0E0 | 4.5 | 5.17 | 5.1732 | 0.0032 | pass | success text on success-subtle |
| T47a | #307028 | #FFF8F0 | 4.5 | 5.73 | 5.7390 | 0.0090 | pass | success text on surface |
| T47b | #307028 | #F8F0E0 | 4.5 | 5.33 | 5.3344 | 0.0044 | pass | success text on page |
| T47c | #307028 | #F0E8D8 | 4.5 | 4.96 | 4.9624 | 0.0024 | pass | success text on sunken |
| T48 | #804000 | #F8E8B8 | 4.5 | 6.49 | 6.4975 | 0.0075 | pass | warning text on warning-subtle |
| T49a | #804000 | #FFF8F0 | 4.5 | 7.52 | 7.5201 | 0.0001 | pass | warning text on surface |
| T49b | #804000 | #F8F0E0 | 4.5 | 6.98 | 6.9899 | 0.0099 | pass | warning text on page |
| T49c | #804000 | #F0E8D8 | 4.5 | 6.50 | 6.5024 | 0.0024 | pass | warning text on sunken |
| T50 | #B00030 | #F8E0D8 | 4.5 | 5.76 | 5.7621 | 0.0021 | pass | error text on error-subtle |
| T51a | #B00030 | #FFF8F0 | 4.5 | 6.90 | 6.9018 | 0.0018 | pass | error text on surface |
| T51b | #B00030 | #F8F0E0 | 4.5 | 6.41 | 6.4152 | 0.0052 | pass | error text on page |
| T51c | #B00030 | #F0E8D8 | 4.5 | 5.96 | 5.9678 | 0.0078 | pass | error text on sunken |
| T52 | #685848 | #F0E8D8 | 4.5 | 5.60 | 5.6007 | 0.0007 | pass | neutral text on neutral-subtle |
| T53 | #305890 | #E0E8F0 | 4.5 | 5.80 | 5.8032 | 0.0032 | pass | item swapped tag |
| T54 | #685848 | #F0E8D8 | 4.5 | 5.60 | 5.6007 | 0.0007 | pass | item refunded tag |
| T55 | #B00030 | #F8E0D8 | 4.5 | 5.76 | 5.7621 | 0.0021 | pass | item unavailable tag |
| T56 | #281810 | #E8A838 | 4.5 | 8.21 | 8.2137 | 0.0037 | pass | text on brand-accent chip |
| U1 | #887058 | #FFF8F0 | 3 | 4.42 | 4.4252 | 0.0052 | pass | control border on surface |
| U2 | #887058 | #F8F0E0 | 3 | 4.11 | 4.1132 | 0.0032 | pass | control border on page |
| U3 | #887058 | #F0E8D8 | 3 | 3.82 | 3.8263 | 0.0063 | pass | control border on sunken |
| U4a | #887058 | #F0D8B8 | 3 | 3.37 | 3.3780 | 0.0080 | pass | control border on selected-bg |
| U4b | #887058 | #F8E8B8 | 3 | 3.82 | 3.8234 | 0.0034 | pass | control border on warning-subtle |
| U4c | #887058 | #E0E8F0 | 3 | 3.76 | 3.7666 | 0.0066 | pass | control border on info-subtle |
| U5a | #086090 | #FFF8F0 | 3 | 6.46 | 6.4601 | 0.0001 | pass | focus ring on surface |
| U5b | #086090 | #F8F0E0 | 3 | 6.00 | 6.0047 | 0.0047 | pass | focus ring on page |
| U5c | #086090 | #F0E8D8 | 3 | 5.58 | 5.5859 | 0.0059 | pass | focus ring on sunken |
| U6 | #086090 | #F0D8B8 | 3 | 4.93 | 4.9315 | 0.0015 | pass | focus ring on selected-bg |
| U7a | #086090 | #F8E8B8 | 3 | 5.58 | 5.5817 | 0.0017 | pass | focus ring on warning-subtle |
| U7b | #086090 | #E0E8F0 | 3 | 5.49 | 5.4988 | 0.0088 | pass | focus ring on info-subtle |
| U7c | #086090 | #E8F0E0 | 3 | 5.82 | 5.8232 | 0.0032 | pass | focus ring on success-subtle |
| U7d | #086090 | #F8E0D8 | 3 | 5.39 | 5.3934 | 0.0034 | pass | focus ring on error-subtle |
| U8 | #086090 | #E0D8C8 | 3 | 4.80 | 4.8039 | 0.0039 | pass | focus ring on surface-disabled |
| U9 | #88C8E8 | #281810 | 3 | 9.34 | 9.3408 | 0.0008 | pass | focus-inverse on surface-inverse |
| U10a | #784018 | #F8F0E0 | 3 | 7.28 | 7.2811 | 0.0011 | pass | primary fill on page |
| U10b | #784018 | #FFF8F0 | 3 | 7.83 | 7.8334 | 0.0034 | pass | primary fill on surface |
| U10c | #784018 | #F0D8B8 | 3 | 5.98 | 5.9798 | 0.0002 | pass | primary fill, selected border on selected-bg |
| U11a | #784018 | #F0E8D8 | 3 | 6.77 | 6.7733 | 0.0033 | pass | primary fill on sunken |
| U11b | #784018 | #F8E8B8 | 3 | 6.76 | 6.7682 | 0.0082 | pass | primary fill on attention card |
| U13 | #985000 | #F8E8B8 | 3 | 4.94 | 4.9464 | 0.0064 | pass | attention edge, flag icon on warning-subtle |
| U14a | #985000 | #FFF8F0 | 3 | 5.72 | 5.7249 | 0.0049 | pass | amber edge on surface |
| U14b | #985000 | #F8F0E0 | 3 | 5.32 | 5.3213 | 0.0013 | pass | amber edge on page |
| U14c | #985000 | #F0E8D8 | 3 | 4.95 | 4.9502 | 0.0002 | pass | amber edge on sunken |
| U15 | #305890 | #E0E8F0 | 3 | 5.80 | 5.8032 | 0.0032 | pass | info icon, edge |
| U16 | #307028 | #E8F0E0 | 3 | 5.17 | 5.1732 | 0.0032 | pass | success icon, edge |
| U17 | #B00030 | #F8E0D8 | 3 | 5.76 | 5.7621 | 0.0021 | pass | error icon, edge |
| U18 | #685848 | #F0E8D8 | 3 | 5.60 | 5.6007 | 0.0007 | pass | neutral edge |
| U19a | #305890 | #FFF8F0 | 3 | 6.81 | 6.8178 | 0.0078 | pass | status received fill vs surface |
| U19b | #305890 | #F8F0E0 | 3 | 6.33 | 6.3372 | 0.0072 | pass | status received fill vs page |
| U19c | #305890 | #F8E8B8 | 3 | 5.89 | 5.8907 | 0.0007 | pass | status received fill vs attention-bg |
| U19d | #305890 | #F0E8D8 | 3 | 5.89 | 5.8952 | 0.0052 | pass | status received fill vs sunken |
| U20a | #883878 | #FFF8F0 | 3 | 6.91 | 6.9137 | 0.0037 | pass | status being made fill vs surface |
| U20b | #883878 | #F8F0E0 | 3 | 6.42 | 6.4263 | 0.0063 | pass | status being made fill vs page |
| U20c | #883878 | #F8E8B8 | 3 | 5.97 | 5.9735 | 0.0035 | pass | status being made fill vs attention-bg |
| U20d | #883878 | #F0E8D8 | 3 | 5.97 | 5.9781 | 0.0081 | pass | status being made fill vs sunken |
| U21a | #307028 | #FFF8F0 | 3 | 5.73 | 5.7390 | 0.0090 | pass | status ready fill vs surface |
| U21b | #307028 | #F8F0E0 | 3 | 5.33 | 5.3344 | 0.0044 | pass | status ready fill vs page |
| U21c | #307028 | #F8E8B8 | 3 | 4.95 | 4.9586 | 0.0086 | pass | status ready fill vs attention-bg |
| U21d | #307028 | #F0E8D8 | 3 | 4.96 | 4.9624 | 0.0024 | pass | status ready fill vs sunken |
| U22 | #307028 | #E8F0E0 | 3 | 5.17 | 5.1732 | 0.0032 | pass | status ready fill vs success-subtle |
| U23a | #685848 | #FFF8F0 | 3 | 6.47 | 6.4772 | 0.0072 | pass | status picked up fill vs surface |
| U23b | #685848 | #F8F0E0 | 3 | 6.02 | 6.0205 | 0.0005 | pass | status picked up fill vs page |
| U23c | #685848 | #F8E8B8 | 3 | 5.59 | 5.5964 | 0.0064 | pass | status picked up fill vs attention-bg |
| U23d | #685848 | #F0E8D8 | 3 | 5.60 | 5.6007 | 0.0007 | pass | status picked up fill vs sunken |
| U24a | #B00030 | #FFF8F0 | 3 | 6.90 | 6.9018 | 0.0018 | pass | status canceled fill vs surface |
| U24b | #B00030 | #F8F0E0 | 3 | 6.41 | 6.4152 | 0.0052 | pass | status canceled fill vs page |
| U24c | #B00030 | #F8E8B8 | 3 | 5.96 | 5.9633 | 0.0033 | pass | status canceled fill vs attention-bg |
| U24d | #B00030 | #F0E8D8 | 3 | 5.96 | 5.9678 | 0.0078 | pass | status canceled fill vs sunken |
| U25 | #784018 | #E8D8C0 | 3 | 5.89 | 5.8993 | 0.0093 | pass | countdown fill vs track (decorative) |
| U26 | #985000 | #E8D8C0 | 3 | 4.31 | 4.3114 | 0.0014 | pass | countdown fill-low vs track (decorative) |
| U27 | #E8A838 | #281810 | 3 | 8.21 | 8.2137 | 0.0037 | pass | brand accent on Espresso (icon, logo) |
