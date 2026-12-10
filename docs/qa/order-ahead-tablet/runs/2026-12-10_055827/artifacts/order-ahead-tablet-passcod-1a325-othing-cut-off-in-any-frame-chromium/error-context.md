# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode-design.spec.ts >> Passcode step (design) >> no horizontal scroll inside the 390 px frames (also at 200% text) and nothing cut off in any frame
- Location: order-ahead-tablet/passcode-design.spec.ts:423:3

# Error details

```
Error: content wider than its frame (WCAG 1.4.10)

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 88

- Array []
+ Array [
+   "V-T0-4-390-200: the screen scrolls sideways (410 > 390)",
+   "V-T0-4-390-200: the scroll area scrolls sideways",
+   "V-T0-4-390-200: <div.pc__intro> \"Barista passcodeEnter the pass\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <h1.start__title> \"Barista passcode\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <p> \"Enter the passcode to use this\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <div.pc__group> \"Passcode
+           6 to 8 digi\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <label.pc__label> \"Passcode\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <p.pc__hint> \"6 to 8 digits. Ask the cafe ow\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <div.pc__row> \"Show passcode\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <input.pc__input> \"\" sticks out (24..410 of 390)",
+   "V-T0-4-390-200: <button.btn> \"Show orders\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: the screen scrolls sideways (410 > 390)",
+   "V-T0-5-390-200: the scroll area scrolls sideways",
+   "V-T0-5-390-200: <div.banner> \"You've been signed out.
+       \" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <div.banner__body> \"You've been signed out.
+       \" sticks out (80..394 of 390)",
+   "V-T0-5-390-200: <p> \"You've been signed out.\" sticks out (80..394 of 390)",
+   "V-T0-5-390-200: <p> \"This tablet needs the passcode\" sticks out (80..394 of 390)",
+   "V-T0-5-390-200: <p> \"Anything you tapped just befor\" sticks out (80..394 of 390)",
+   "V-T0-5-390-200: <p> \"If this tablet isn't back with\" sticks out (80..394 of 390)",
+   "V-T0-5-390-200: <div.pc__intro> \"Barista passcodeEnter the pass\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <h1.start__title> \"Barista passcode\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <p> \"Enter the passcode to use this\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <div.pc__group> \"Passcode
+           6 to 8 digi\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <label.pc__label> \"Passcode\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <p.pc__hint> \"6 to 8 digits. Ask the cafe ow\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <div.pc__row> \"Show passcode\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <input.pc__input> \"\" sticks out (24..410 of 390)",
+   "V-T0-5-390-200: <button.btn> \"Show orders\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: the screen scrolls sideways (410 > 390)",
+   "V-T0-11-390-200: the scroll area scrolls sideways",
+   "V-T0-11-390-200: <div.banner> \"Too many wrong tries. Wait 1 m\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <div.banner__body> \"Too many wrong tries. Wait 1 m\" sticks out (80..394 of 390)",
+   "V-T0-11-390-200: <p> \"Too many wrong tries. Wait 1 m\" sticks out (80..394 of 390)",
+   "V-T0-11-390-200: <p.num> \"Try again in 38 s.\" sticks out (80..394 of 390)",
+   "V-T0-11-390-200: <div.pc__intro> \"Barista passcodeEnter the pass\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <h1.start__title> \"Barista passcode\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <p> \"Enter the passcode to use this\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <div.pc__group> \"Passcode
+           6 to 8 digi\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <label.pc__label> \"Passcode\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <p.pc__hint> \"6 to 8 digits. Ask the cafe ow\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <div.pc__row> \"Show passcode\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <input.pc__input> \"\" sticks out (24..410 of 390)",
+   "V-T0-11-390-200: <button.btn> \"Show orders\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: the screen scrolls sideways (410 > 390)",
+   "V-T0-13-390-200: the scroll area scrolls sideways",
+   "V-T0-13-390-200: <div.pc__intro> \"Barista passcodeEnter the pass\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <h1.start__title> \"Barista passcode\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <p> \"Enter the passcode to use this\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <div.pc__group> \"Passcode
+           6 to 8 digi\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <label.pc__label> \"Passcode\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <p.pc__hint> \"6 to 8 digits. Ask the cafe ow\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <div.pc__row> \"Show passcode\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <input.pc__input> \"\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <div.pc__slot> \"Couldn't check the passcode. T\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <p.pc__msg> \"Couldn't check the passcode. T\" sticks out (24..410 of 390)",
+   "V-T0-13-390-200: <span> \"Couldn't check the passcode. T\" sticks out (56..410 of 390)",
+   "V-T0-13-390-200: <button.btn> \"Show orders\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: the screen scrolls sideways (410 > 390)",
+   "V-T0-17-390-200: the scroll area scrolls sideways",
+   "V-T0-17-390-200: <div.banner> \"You've been signed out.
+       \" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <div.banner__body> \"You've been signed out.
+       \" sticks out (80..394 of 390)",
+   "V-T0-17-390-200: <p> \"You've been signed out.\" sticks out (80..394 of 390)",
+   "V-T0-17-390-200: <p> \"This tablet needs the passcode\" sticks out (80..394 of 390)",
+   "V-T0-17-390-200: <p> \"Anything you tapped just befor\" sticks out (80..394 of 390)",
+   "V-T0-17-390-200: <p> \"If this tablet isn't back with\" sticks out (80..394 of 390)",
+   "V-T0-17-390-200: <div.pc__intro> \"Barista passcodeEnter the pass\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <h1.start__title> \"Barista passcode\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <p> \"Enter the passcode to use this\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <div.pc__group> \"Passcode
+           6 to 8 digi\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <label.pc__label> \"Passcode\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <p.pc__hint> \"6 to 8 digits. Ask the cafe ow\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <div.pc__row> \"Show passcode\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <input.pc__input> \"\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <p.pc__msg> \"Too many wrong tries. Wait 1 m\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <span> \"Too many wrong tries. Wait 1 m\" sticks out (56..410 of 390)",
+   "V-T0-17-390-200: <p.pc__count> \"Try again in 57 s.\" sticks out (24..410 of 390)",
+   "V-T0-17-390-200: <button.btn> \"Show orders\" sticks out (24..410 of 390)",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - paragraph [ref=e4]: T0 Barista passcode step
    - generic [ref=e5]:
      - term [ref=e6]: Feature
      - definition [ref=e7]:
        - text: order-ahead-tablet (counter tablet, landscape, browser full screen).
        - link "All screens" [ref=e8] [cursor=pointer]:
          - /url: index.html
        - text: ". Start screen:"
        - link "start.html" [ref=e9] [cursor=pointer]:
          - /url: start.html
        - text: .
      - term [ref=e10]: Built from
      - definition [ref=e11]:
        - code [ref=e12]: docs/ux/order-ahead-tablet/passcode.md
        - text: and
        - code [ref=e13]: flow.md
        - text: ", revision 2026-12-10d (states T0-2 to T0-14 and T0-17; copy section 4.1 word for word; announcement modes, focus targets and accessibility notes)."
      - term [ref=e14]: Design system
      - definition [ref=e15]:
        - text: 0.7.0 (2026-12-10). Spec
        - code [ref=e16]: docs/design-system/features/order-ahead-tablet-passcode.md
        - text: ; patterns.md §20 "Passcode step (tablet)"; components.md §1, §2 (secret entry, "message, entry not at fault"), §9, §13 ("Seconds, wait"), §14;
        - code [ref=e17]: data-device="tablet"
        - text: .
        - code [ref=e18]: tokens.css
        - text: and
        - code [ref=e19]: preview.css
        - text: are the existing copies in this folder (no value changes in 0.7.0).
      - term [ref=e20]: Preview size
      - definition [ref=e21]: 1194 × 834 px landscape (the page grows taller where the content needs it, so nothing is clipped). Variants at 390 px, at 390 px with 200% text, and with the on-screen keyboard.
      - term [ref=e22]: States
      - definition [ref=e23]: T0-2, T0-3, T0-4, T0-5, T0-6, T0-7, T0-8, T0-9, T0-10, T0-11, T0-12, T0-13, T0-14, T0-17. T0-15 and T0-16 are T1's states (see "Reused T1 states" at the end).
      - term [ref=e24]: Proposed additions
      - definition [ref=e25]: None. Every part is in design system 0.7.0.
      - term [ref=e26]: Assumptions
      - definition [ref=e27]:
        - list [ref=e28]:
          - listitem [ref=e29]: Sample digits are invented ("482915"). The countdown values (57 s, 38 s) are samples between 60 and 0.
          - listitem [ref=e30]:
            - text: "\"200% text\" frames multiply the token type sizes by 2 in preview CSS ("
            - code [ref=e31]: "--ts"
            - text: ); button height, icons and spacing keep their token values, as with real browser text zoom. Browser zoom would give the same wrapping.
          - listitem [ref=e32]:
            - text: Every frame shows its own message slot (
            - code [ref=e33]: role="alert"
            - text: ) and status slot (
            - code [ref=e34]: role="status"
            - text: ) so Build sees them; on a static page a screen reader may read them at load. Real announcements follow the "Announces" notes.
          - listitem [ref=e35]:
            - text: The focus ring is drawn with the class
            - code [ref=e36]: is-focus
            - text: where UX says focus goes (same ring as
            - code [ref=e37]: :focus-visible
            - text: ). T0-2 and T0-3 set no focus.
          - listitem [ref=e38]: T0-5 line 4 ("If this tablet isn't back within 2 minutes…") is shown because UX keeps it until Build confirms question 5; drop it if Build says no.
      - term [ref=e39]: Not shown by a static page
      - definition [ref=e40]: The countdown ticking once a second from the server's time; the 300 ms delay before T0-2 and before the busy field turns gray; focus moves and title changes; the same-text-twice rule (clear the slot, set it again next frame). Notes on each frame say which apply.
    - navigation "States in this file" [ref=e41]:
      - link "T0-2" [ref=e42] [cursor=pointer]:
        - /url: "#T0-2"
      - link "T0-3" [ref=e43] [cursor=pointer]:
        - /url: "#T0-3"
      - link "T0-4" [ref=e44] [cursor=pointer]:
        - /url: "#T0-4"
      - link "T0-5" [ref=e45] [cursor=pointer]:
        - /url: "#T0-5"
      - link "T0-6" [ref=e46] [cursor=pointer]:
        - /url: "#T0-6"
      - link "T0-7" [ref=e47] [cursor=pointer]:
        - /url: "#T0-7"
      - link "T0-8" [ref=e48] [cursor=pointer]:
        - /url: "#T0-8"
      - link "T0-9" [ref=e49] [cursor=pointer]:
        - /url: "#T0-9"
      - link "T0-10" [ref=e50] [cursor=pointer]:
        - /url: "#T0-10"
      - link "T0-11" [ref=e51] [cursor=pointer]:
        - /url: "#T0-11"
      - link "T0-12" [ref=e52] [cursor=pointer]:
        - /url: "#T0-12"
      - link "T0-13" [ref=e53] [cursor=pointer]:
        - /url: "#T0-13"
      - link "T0-14" [ref=e54] [cursor=pointer]:
        - /url: "#T0-14"
      - link "T0-17" [ref=e55] [cursor=pointer]:
        - /url: "#T0-17"
      - link "Variants" [ref=e56] [cursor=pointer]:
        - /url: "#variants"
      - link "T0-15, T0-16" [ref=e57] [cursor=pointer]:
        - /url: "#reused"
  - generic [ref=e58]:
    - 'figure "T0-2 T0 Passcode: Getting ready Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after --loading-show-delay; before that the page is empty. Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner aria-hidden). Focus: none set. Title: \"Orders · Kirk''s Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11." [ref=e59]':
      - generic [ref=e60]:
        - paragraph [ref=e61]:
          - generic [ref=e62]: T0-2
          - text: "T0 Passcode: Getting ready"
        - generic [ref=e63]:
          - paragraph [ref=e64]:
            - text: "Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after"
            - code [ref=e65]: "--loading-show-delay"
            - text: ; before that the page is empty.
          - paragraph [ref=e66]:
            - text: "Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner"
            - code [ref=e67]: aria-hidden
            - text: "). Focus: none set. Title: \"Orders · Kirk's Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11."
      - main [ref=e70]:
        - generic [ref=e72]:
          - heading "Orders" [level=1] [ref=e73]
          - paragraph [ref=e76]: Getting ready…
    - 'figure "T0-3 T0 Passcode: Can''t reach the server Trigger: T0-2 and the server can''t be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2''s block; the tablet retries automatically. Parts: Banner Offline with --border-width --color-border-subtle edges (it sits on the page color). Announces: polite, role=\"status\", as T1-2. Focus: none set. Title: \"Orders · Kirk''s Cafe counter\"." [ref=e77]':
      - generic [ref=e78]:
        - paragraph [ref=e79]:
          - generic [ref=e80]: T0-3
          - text: "T0 Passcode: Can't reach the server"
        - generic [ref=e81]:
          - paragraph [ref=e82]: "Trigger: T0-2 and the server can't be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2's block; the tablet retries automatically."
          - paragraph [ref=e83]:
            - text: "Parts: Banner Offline with"
            - code [ref=e84]: "--border-width"
            - code [ref=e85]: "--color-border-subtle"
            - text: "edges (it sits on the page color). Announces: polite,"
            - code [ref=e86]: role="status"
            - text: ", as T1-2. Focus: none set. Title: \"Orders · Kirk's Cafe counter\"."
      - main [ref=e89]:
        - generic [ref=e91]:
          - heading "Orders" [level=1] [ref=e92]
          - status [ref=e93]:
            - generic [ref=e96]:
              - paragraph [ref=e97]:
                - strong [ref=e98]: Can't load orders. The tablet is offline.
              - paragraph [ref=e99]:
                - generic [ref=e101]: Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.
    - 'figure "T0-4 T0 Passcode: First use, idle Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty. Parts: start block, text input (secret entry), secondary button, primary button. Field: type=\"password\", inputmode=\"numeric\", pattern=\"[0-9]*\", enterkeyhint=\"go\", autocapitalize=\"off\", spellcheck=\"false\", autocomplete=\"current-password\", no maxlength, no paste blocking; hint linked with aria-describedby. Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk''s Cafe counter\"." [ref=e102]':
      - generic [ref=e103]:
        - paragraph [ref=e104]:
          - generic [ref=e105]: T0-4
          - text: "T0 Passcode: First use, idle"
        - generic [ref=e106]:
          - paragraph [ref=e107]: "Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty."
          - paragraph [ref=e108]:
            - text: "Parts: start block, text input (secret entry), secondary button, primary button. Field:"
            - code [ref=e109]: type="password"
            - text: ","
            - code [ref=e110]: inputmode="numeric"
            - text: ","
            - code [ref=e111]: pattern="[0-9]*"
            - text: ","
            - code [ref=e112]: enterkeyhint="go"
            - text: ","
            - code [ref=e113]: autocapitalize="off"
            - text: ","
            - code [ref=e114]: spellcheck="false"
            - text: ","
            - code [ref=e115]: autocomplete="current-password"
            - text: ", no"
            - code [ref=e116]: maxlength
            - text: ", no paste blocking; hint linked with"
            - code [ref=e117]: aria-describedby
            - text: ". Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk's Cafe counter\"."
      - main [ref=e120]:
        - form "Barista passcode" [ref=e122]:
          - generic [ref=e123]:
            - heading "Barista passcode" [level=1] [ref=e124]
            - paragraph [ref=e125]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e126]:
            - generic [ref=e127]: Passcode
            - paragraph [ref=e128]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e129]:
              - textbox "Passcode" [ref=e130]
              - button "Show passcode" [ref=e131] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [ref=e132] [cursor=pointer]
    - 'figure "T0-5 T0 Passcode: Signed out Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4. Parts: Banner Warning (triangle-alert icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container, tabindex=\"-1\", no role, no name; the icon is aria-hidden. Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk''s Cafe counter\", set in the same step as focus." [ref=e133]':
      - generic [ref=e134]:
        - paragraph [ref=e135]:
          - generic [ref=e136]: T0-5
          - text: "T0 Passcode: Signed out"
        - generic [ref=e137]:
          - paragraph [ref=e138]: "Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4."
          - paragraph [ref=e139]:
            - text: "Parts: Banner Warning ("
            - code [ref=e140]: triangle-alert
            - text: "icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container,"
            - code [ref=e141]: tabindex="-1"
            - text: ", no"
            - code [ref=e142]: role
            - text: ", no name; the icon is"
            - code [ref=e143]: aria-hidden
            - text: ". Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk's Cafe counter\", set in the same step as focus."
      - main [ref=e146]:
        - form "Barista passcode" [ref=e148]:
          - generic [ref=e152]:
            - paragraph [ref=e153]:
              - strong [ref=e154]: You've been signed out.
            - paragraph [ref=e155]: This tablet needs the passcode again. Enter it to continue.
            - paragraph [ref=e156]: Anything you tapped just before this may not have gone through. Check the list once you're back in.
            - paragraph [ref=e157]: If this tablet isn't back within 2 minutes, customers can't order ahead.
          - generic [ref=e158]:
            - heading "Barista passcode" [level=1] [ref=e159]
            - paragraph [ref=e160]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e161]:
            - generic [ref=e162]: Passcode
            - paragraph [ref=e163]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e164]:
              - textbox "Passcode" [ref=e165]
              - button "Show passcode" [ref=e166] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [ref=e167] [cursor=pointer]
    - 'figure "T0-6 T0 Passcode: Entering (masked, then shown) Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12''s banner and the field''s aria-invalid; any message in the slot stays. Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches type between password and text. No aria-pressed. Announces: nothing. Title: unchanged. Masked is the default every time the step appears." [ref=e168]':
      - generic [ref=e169]:
        - paragraph [ref=e170]:
          - generic [ref=e171]: T0-6
          - text: "T0 Passcode: Entering (masked, then shown)"
        - generic [ref=e172]:
          - paragraph [ref=e173]:
            - text: "Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12's banner and the field's"
            - code [ref=e174]: aria-invalid
            - text: ; any message in the slot stays.
          - paragraph [ref=e175]:
            - text: "Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches"
            - code [ref=e176]: type
            - text: between
            - code [ref=e177]: password
            - text: and
            - code [ref=e178]: text
            - text: . No
            - code [ref=e179]: aria-pressed
            - text: ". Announces: nothing. Title: unchanged. Masked is the default every time the step appears."
      - paragraph [ref=e180]: "T0-6a: digits masked, focus in the field"
      - main [ref=e183]:
        - form "Barista passcode" [ref=e185]:
          - generic [ref=e186]:
            - heading "Barista passcode" [level=1] [ref=e187]
            - paragraph [ref=e188]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e189]:
            - generic [ref=e190]: Passcode
            - paragraph [ref=e191]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e192]:
              - textbox "Passcode" [ref=e193]: "482915"
              - button "Show passcode" [ref=e194] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [ref=e195] [cursor=pointer]
      - paragraph [ref=e196]: "T0-6b: digits shown after tapping the toggle; focus stays on the toggle, now \"Hide passcode\""
      - main [ref=e199]:
        - form "Barista passcode" [ref=e201]:
          - generic [ref=e202]:
            - heading "Barista passcode" [level=1] [ref=e203]
            - paragraph [ref=e204]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e205]:
            - generic [ref=e206]: Passcode
            - paragraph [ref=e207]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e208]:
              - textbox "Passcode" [ref=e209]: "482915"
              - button "Hide passcode" [ref=e210] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [ref=e211] [cursor=pointer]
    - 'figure "T0-7 T0 Passcode: Not a valid entry Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn''t a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge, aria-invalid=\"true\". Parts: text input error state, message with circle-x (--color-error-text, icon --color-error-strong, --type-caption-size). Announces: urgent live (role=\"alert\" slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged." [ref=e212]':
      - generic [ref=e213]:
        - paragraph [ref=e214]:
          - generic [ref=e215]: T0-7
          - text: "T0 Passcode: Not a valid entry"
        - generic [ref=e216]:
          - paragraph [ref=e217]:
            - text: "Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn't a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge,"
            - code [ref=e218]: aria-invalid="true"
            - text: .
          - paragraph [ref=e219]:
            - text: "Parts: text input error state, message with"
            - code [ref=e220]: circle-x
            - text: (
            - code [ref=e221]: "--color-error-text"
            - text: ", icon"
            - code [ref=e222]: "--color-error-strong"
            - text: ","
            - code [ref=e223]: "--type-caption-size"
            - text: "). Announces: urgent live ("
            - code [ref=e224]: role="alert"
            - text: "slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged."
      - main [ref=e227]:
        - form "Barista passcode" [ref=e229]:
          - generic [ref=e230]:
            - heading "Barista passcode" [level=1] [ref=e231]
            - paragraph [ref=e232]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e233]:
            - generic [ref=e234]: Passcode
            - paragraph [ref=e235]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e236]:
              - textbox "Passcode" [invalid] [ref=e237]: "48291"
              - button "Show passcode" [ref=e238] [cursor=pointer]
            - alert [ref=e239]:
              - paragraph [ref=e240]:
                - generic [ref=e243]: Enter 6 to 8 digits, numbers only.
            - status
          - button "Show orders" [ref=e244] [cursor=pointer]
    - 'figure "T0-8 T0 Passcode: Checking Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width, aria-disabled=\"true\", aria-busy=\"true\", repeat taps ignored; hidden text \"Checking…\"). The field is readonly, digits stay, and it keeps its default look (it turns gray only after --loading-show-delay; patterns.md §15). Any messages already showing stay until the answer. \"Show passcode\" stays usable. Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged." [ref=e245]':
      - generic [ref=e246]:
        - paragraph [ref=e247]:
          - generic [ref=e248]: T0-8
          - text: "T0 Passcode: Checking"
        - generic [ref=e249]:
          - paragraph [ref=e250]:
            - text: "Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width,"
            - code [ref=e251]: aria-disabled="true"
            - text: ","
            - code [ref=e252]: aria-busy="true"
            - text: ", repeat taps ignored; hidden text \"Checking…\"). The field is"
            - code [ref=e253]: readonly
            - text: ", digits stay, and it keeps its default look (it turns gray only after"
            - code [ref=e254]: "--loading-show-delay"
            - text: ; patterns.md §15). Any messages already showing stay until the answer. "Show passcode" stays usable.
          - paragraph [ref=e255]: "Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged."
      - main [ref=e258]:
        - form "Barista passcode" [ref=e260]:
          - generic [ref=e261]:
            - heading "Barista passcode" [level=1] [ref=e262]
            - paragraph [ref=e263]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e264]:
            - generic [ref=e265]: Passcode
            - paragraph [ref=e266]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e267]:
              - textbox "Passcode" [ref=e268]: "482915"
              - button "Show passcode" [ref=e269] [cursor=pointer]
            - alert
            - status
          - button "Show orders Checking…" [disabled] [ref=e270]:
            - text: Show orders
            - generic [ref=e272]: Checking…
    - 'figure "T0-9 T0 Passcode: Wrong passcode (tries left, then last try) Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge, aria-invalid=\"true\", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn''t right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result. Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged." [ref=e273]':
      - generic [ref=e274]:
        - paragraph [ref=e275]:
          - generic [ref=e276]: T0-9
          - text: "T0 Passcode: Wrong passcode (tries left, then last try)"
        - generic [ref=e277]:
          - paragraph [ref=e278]:
            - text: "Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge,"
            - code [ref=e279]: aria-invalid="true"
            - text: ", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn't right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result."
          - paragraph [ref=e280]: "Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged."
      - paragraph [ref=e281]: "T0-9a: 3 tries left"
      - main [ref=e284]:
        - form "Barista passcode" [ref=e286]:
          - generic [ref=e287]:
            - heading "Barista passcode" [level=1] [ref=e288]
            - paragraph [ref=e289]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e290]:
            - generic [ref=e291]: Passcode
            - paragraph [ref=e292]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e293]:
              - textbox "Passcode" [invalid] [ref=e294]
              - button "Show passcode" [ref=e295] [cursor=pointer]
            - alert [ref=e296]:
              - paragraph [ref=e297]:
                - generic [ref=e300]: That passcode isn't right. 3 tries left.
            - status
          - button "Show orders" [ref=e301] [cursor=pointer]
      - paragraph [ref=e302]: "T0-9b: 1 try left"
      - main [ref=e305]:
        - form "Barista passcode" [ref=e307]:
          - generic [ref=e308]:
            - heading "Barista passcode" [level=1] [ref=e309]
            - paragraph [ref=e310]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e311]:
            - generic [ref=e312]: Passcode
            - paragraph [ref=e313]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e314]:
              - textbox "Passcode" [invalid] [ref=e315]
              - button "Show passcode" [ref=e316] [cursor=pointer]
            - alert [ref=e317]:
              - paragraph [ref=e318]:
                - generic [ref=e321]: That passcode isn't right. 1 try left before a 1-minute wait.
            - status
          - button "Show orders" [ref=e322] [cursor=pointer]
    - 'figure "T0-10 T0 Passcode: Locked out (started now) Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked (aria-disabled=\"true\" plus readonly, gray fill, still focusable); \"Show orders\" is blocked (aria-disabled=\"true\"). Both are described by the passcode.locked element (own id); the field also keeps the hint. \"Show passcode\" stays usable. The edge is not red and there is no aria-invalid. Parts: text input \"can''t be used\", error message, countdown \"Seconds, wait\" (role=\"timer\", --type-caption-size, --font-numeric, --color-text) as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn''t clear it. Title: unchanged." [ref=e323]':
      - generic [ref=e324]:
        - paragraph [ref=e325]:
          - generic [ref=e326]: T0-10
          - text: "T0 Passcode: Locked out (started now)"
        - generic [ref=e327]:
          - paragraph [ref=e328]:
            - text: "Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked ("
            - code [ref=e329]: aria-disabled="true"
            - text: plus
            - code [ref=e330]: readonly
            - text: ", gray fill, still focusable); \"Show orders\" is blocked ("
            - code [ref=e331]: aria-disabled="true"
            - text: ). Both are described by the
            - code [ref=e332]: passcode.locked
            - text: element (own id); the field also keeps the hint. "Show passcode" stays usable. The edge is not red and there is no
            - code [ref=e333]: aria-invalid
            - text: .
          - paragraph [ref=e334]:
            - text: "Parts: text input \"can't be used\", error message, countdown \"Seconds, wait\" ("
            - code [ref=e335]: role="timer"
            - text: ","
            - code [ref=e336]: "--type-caption-size"
            - text: ","
            - code [ref=e337]: "--font-numeric"
            - text: ","
            - code [ref=e338]: "--color-text"
            - text: ") as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn't clear it. Title: unchanged."
      - main [ref=e341]:
        - form "Barista passcode" [ref=e343]:
          - generic [ref=e344]:
            - heading "Barista passcode" [level=1] [ref=e345]
            - paragraph [ref=e346]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e347]:
            - generic [ref=e348]: Passcode
            - paragraph [ref=e349]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e350]:
              - textbox "Passcode" [disabled] [ref=e351]
              - button "Show passcode" [ref=e352] [cursor=pointer]
            - alert [ref=e353]:
              - paragraph [ref=e354]:
                - generic [ref=e357]: Too many wrong tries. Wait 1 minute, then try again.
            - paragraph [ref=e358]:
              - timer [ref=e359]: Try again in 57 s.
            - status
          - button "Show orders" [disabled] [ref=e360]
    - 'figure "T0-11 T0 Passcode: Locked out on arrival Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty. Parts: Banner Error (circle-x), inline, no actions. Mode: Focused: tabindex=\"-1\", no role, no name; the countdown is a role=\"timer\" line inside it. The passcode.locked text has its own element and id, which the field and button list in aria-describedby; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk''s Cafe counter\"." [ref=e361]':
      - generic [ref=e362]:
        - paragraph [ref=e363]:
          - generic [ref=e364]: T0-11
          - text: "T0 Passcode: Locked out on arrival"
        - generic [ref=e365]:
          - paragraph [ref=e366]: "Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty."
          - paragraph [ref=e367]:
            - text: "Parts: Banner Error ("
            - code [ref=e368]: circle-x
            - text: "), inline, no actions. Mode: Focused:"
            - code [ref=e369]: tabindex="-1"
            - text: ", no"
            - code [ref=e370]: role
            - text: ", no name; the countdown is a"
            - code [ref=e371]: role="timer"
            - text: line inside it. The
            - code [ref=e372]: passcode.locked
            - text: text has its own element and id, which the field and button list in
            - code [ref=e373]: aria-describedby
            - text: "; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk's Cafe counter\"."
      - main [ref=e376]:
        - form "Barista passcode" [ref=e378]:
          - generic [ref=e382]:
            - paragraph [ref=e383]: Too many wrong tries. Wait 1 minute, then try again.
            - paragraph [ref=e384]:
              - timer [ref=e385]: Try again in 38 s.
          - generic [ref=e386]:
            - heading "Barista passcode" [level=1] [ref=e387]
            - paragraph [ref=e388]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e389]:
            - generic [ref=e390]: Passcode
            - paragraph [ref=e391]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e392]:
              - textbox "Passcode" [disabled] [ref=e393]
              - button "Show passcode" [ref=e394] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [disabled] [ref=e395]
    - 'figure "T0-12 T0 Passcode: Lockout ended Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no aria-disabled, no readonly); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above). Parts: Banner Info (info), one line, no Close, no auto-clear. Announces: polite live, once (role=\"status\" slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner''s focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged." [ref=e396]':
      - generic [ref=e397]:
        - paragraph [ref=e398]:
          - generic [ref=e399]: T0-12
          - text: "T0 Passcode: Lockout ended"
        - generic [ref=e400]:
          - paragraph [ref=e401]:
            - text: "Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no"
            - code [ref=e402]: aria-disabled
            - text: ", no"
            - code [ref=e403]: readonly
            - text: ); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above).
          - paragraph [ref=e404]:
            - text: "Parts: Banner Info ("
            - code [ref=e405]: info
            - text: "), one line, no Close, no auto-clear. Announces: polite live, once ("
            - code [ref=e406]: role="status"
            - text: "slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner's focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged."
      - main [ref=e409]:
        - form "Barista passcode" [ref=e411]:
          - generic [ref=e412]:
            - heading "Barista passcode" [level=1] [ref=e413]
            - paragraph [ref=e414]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e415]:
            - generic [ref=e416]: Passcode
            - paragraph [ref=e417]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e418]:
              - textbox "Passcode" [ref=e419]
              - button "Show passcode" [ref=e420] [cursor=pointer]
            - alert
            - status [ref=e421]:
              - paragraph [ref=e426]: You can try again now.
          - button "Show orders" [ref=e427] [cursor=pointer]
    - 'figure "T0-13 T0 Passcode: Connection lost during the check Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the edge stays default and there is no aria-invalid (the entry isn''t wrong). The entry is kept; \"Show orders\" is usable again. This is the longest line on the step. Parts: text input \"message, entry not at fault\" (circle-x, --color-error-text). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged." [ref=e428]':
      - generic [ref=e429]:
        - paragraph [ref=e430]:
          - generic [ref=e431]: T0-13
          - text: "T0 Passcode: Connection lost during the check"
        - generic [ref=e432]:
          - paragraph [ref=e433]:
            - text: "Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the"
            - generic [ref=e434]:
              - text: edge stays default and there is no
              - code [ref=e435]: aria-invalid
            - text: (the entry isn't wrong). The entry is kept; "Show orders" is usable again. This is the longest line on the step.
          - paragraph [ref=e436]:
            - text: "Parts: text input \"message, entry not at fault\" ("
            - code [ref=e437]: circle-x
            - text: ","
            - code [ref=e438]: "--color-error-text"
            - text: "). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
      - main [ref=e441]:
        - form "Barista passcode" [ref=e443]:
          - generic [ref=e444]:
            - heading "Barista passcode" [level=1] [ref=e445]
            - paragraph [ref=e446]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e447]:
            - generic [ref=e448]: Passcode
            - paragraph [ref=e449]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e450]:
              - textbox "Passcode" [ref=e451]: "482915"
              - button "Show passcode" [ref=e452] [cursor=pointer]
            - alert [ref=e453]:
              - paragraph [ref=e454]:
                - generic [ref=e457]: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
            - status
          - button "Show orders" [ref=e458] [cursor=pointer]
    - 'figure "T0-14 T0 Passcode: Server failure during the check Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no aria-invalid, entry kept, \"Show orders\" usable. Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged." [ref=e459]':
      - generic [ref=e460]:
        - paragraph [ref=e461]:
          - generic [ref=e462]: T0-14
          - text: "T0 Passcode: Server failure during the check"
        - generic [ref=e463]:
          - paragraph [ref=e464]:
            - text: "Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no"
            - code [ref=e465]: aria-invalid
            - text: ", entry kept, \"Show orders\" usable."
          - paragraph [ref=e466]: "Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
      - main [ref=e469]:
        - form "Barista passcode" [ref=e471]:
          - generic [ref=e472]:
            - heading "Barista passcode" [level=1] [ref=e473]
            - paragraph [ref=e474]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e475]:
            - generic [ref=e476]: Passcode
            - paragraph [ref=e477]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e478]:
              - textbox "Passcode" [ref=e479]: "482915"
              - button "Show passcode" [ref=e480] [cursor=pointer]
            - alert [ref=e481]:
              - paragraph [ref=e482]:
                - generic [ref=e485]: Couldn't check the passcode. Tap Show orders to try again.
            - status
          - button "Show orders" [ref=e486] [cursor=pointer]
    - figure [ref=e487]:
      - generic [ref=e488]:
        - paragraph [ref=e489]:
          - generic [ref=e490]: T0-17
          - text: "T0 Passcode: Signed out and locked out together"
        - generic [ref=e491]:
          - paragraph [ref=e492]: "Trigger: a stored token was rejected (T0-5) and a lockout applies: the fifth wrong try while T0-5 shows, or the step opens signed out while the cafe is locked out. Shows: T0-5's banner at the top, the T0-10 inline message and countdown under the field, field and \"Show orders\" blocked, \"Show passcode\" usable. There is no Error banner: only one focused banner on the step. \"Arrived locked\" and \"lockout starts now\" are the same picture."
          - paragraph [ref=e493]:
            - text: "Mode: T0-5 Focused. Opened already locked (drawn here): the locked text is static page content in its own element with an id (the"
            - code [ref=e494]: role="alert"
            - text: "slot stays empty), described to the field and button; not announced live. Lockout starts on screen (fifth wrong try): the same text goes into the alert slot once, urgent live, focus in the field. Focus on arrival: the T0-5 banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the lockout text and countdown go, T0-12 appears in the status slot, focus does not move; T0-5 stays until a correct passcode. Title: \"Barista passcode · Kirk's Cafe counter\"."
      - main [ref=e497]:
        - form "Barista passcode" [ref=e499]:
          - generic [ref=e503]:
            - paragraph [ref=e504]:
              - strong [ref=e505]: You've been signed out.
            - paragraph [ref=e506]: This tablet needs the passcode again. Enter it to continue.
            - paragraph [ref=e507]: Anything you tapped just before this may not have gone through. Check the list once you're back in.
            - paragraph [ref=e508]: If this tablet isn't back within 2 minutes, customers can't order ahead.
          - generic [ref=e509]:
            - heading "Barista passcode" [level=1] [ref=e510]
            - paragraph [ref=e511]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e512]:
            - generic [ref=e513]: Passcode
            - paragraph [ref=e514]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e515]:
              - textbox "Passcode" [disabled] [ref=e516]
              - button "Show passcode" [ref=e517] [cursor=pointer]
            - alert
            - paragraph [ref=e518]:
              - generic [ref=e521]: Too many wrong tries. Wait 1 minute, then try again.
            - paragraph [ref=e522]:
              - timer [ref=e523]: Try again in 57 s.
            - status
          - button "Show orders" [disabled] [ref=e524]
  - 'heading "Variants: 390 px wide, 200% text, on-screen keyboard" [level=2] [ref=e525]'
  - paragraph [ref=e526]:
    - text: Same states, same copy. At 390 px the block takes the width between the page margins (patterns.md §20). "200% text" frames multiply the token type sizes by 2 (see assumptions). Heading, body, hint, field, toggle, button and every message wrap between words and stay whole; the toggle drops under the field at the inline start before its label breaks; the longest lines (T0-5 line 3, T0-13) fit. Targets stay at least
    - code [ref=e527]: "--target-min"
    - text: .
  - generic [ref=e528]:
    - figure "T0-5 Signed out, 390 px 100% text. The field and \"Show passcode\" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start." [ref=e529]:
      - generic [ref=e530]:
        - paragraph [ref=e531]:
          - generic [ref=e532]: T0-5
          - text: Signed out, 390 px
        - paragraph [ref=e534]: 100% text. The field and "Show passcode" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start.
      - main [ref=e537]:
        - form "Barista passcode" [ref=e539]:
          - generic [ref=e543]:
            - paragraph [ref=e544]:
              - strong [ref=e545]: You've been signed out.
            - paragraph [ref=e546]: This tablet needs the passcode again. Enter it to continue.
            - paragraph [ref=e547]: Anything you tapped just before this may not have gone through. Check the list once you're back in.
            - paragraph [ref=e548]: If this tablet isn't back within 2 minutes, customers can't order ahead.
          - generic [ref=e549]:
            - heading "Barista passcode" [level=1] [ref=e550]
            - paragraph [ref=e551]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e552]:
            - generic [ref=e553]: Passcode
            - paragraph [ref=e554]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e555]:
              - textbox "Passcode" [ref=e556]
              - button "Show passcode" [ref=e557] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [ref=e558] [cursor=pointer]
    - figure "T0-9 Wrong passcode (last try), 390 px 100% text. Focus in the empty field." [ref=e559]:
      - generic [ref=e560]:
        - paragraph [ref=e561]:
          - generic [ref=e562]: T0-9
          - text: Wrong passcode (last try), 390 px
        - paragraph [ref=e564]: 100% text. Focus in the empty field.
      - main [ref=e567]:
        - form "Barista passcode" [ref=e569]:
          - generic [ref=e570]:
            - heading "Barista passcode" [level=1] [ref=e571]
            - paragraph [ref=e572]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e573]:
            - generic [ref=e574]: Passcode
            - paragraph [ref=e575]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e576]:
              - textbox "Passcode" [invalid] [ref=e577]
              - button "Show passcode" [ref=e578] [cursor=pointer]
            - alert [ref=e579]:
              - paragraph [ref=e580]:
                - generic [ref=e583]: That passcode isn't right. 1 try left before a 1-minute wait.
            - status
          - button "Show orders" [ref=e584] [cursor=pointer]
    - figure "T0-4 First use, 390 px, 200% text The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and \"Show orders\" stay at least --target-min tall." [ref=e585]:
      - generic [ref=e586]:
        - paragraph [ref=e587]:
          - generic [ref=e588]: T0-4
          - text: First use, 390 px, 200% text
        - paragraph [ref=e590]:
          - text: The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and "Show orders" stay at least
          - code [ref=e591]: "--target-min"
          - text: tall.
      - main [ref=e594]:
        - form "Barista passcode" [ref=e596]:
          - generic [ref=e597]:
            - heading "Barista passcode" [level=1] [ref=e598]
            - paragraph [ref=e599]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e600]:
            - generic [ref=e601]: Passcode
            - paragraph [ref=e602]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e603]:
              - textbox "Passcode" [ref=e604]
              - button "Show passcode" [ref=e605] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [ref=e606] [cursor=pointer]
    - figure "T0-5 Signed out, 390 px, 200% text All four lines of the banner, including the longest (line 3), wrap and stay whole." [ref=e607]:
      - generic [ref=e608]:
        - paragraph [ref=e609]:
          - generic [ref=e610]: T0-5
          - text: Signed out, 390 px, 200% text
        - paragraph [ref=e612]: All four lines of the banner, including the longest (line 3), wrap and stay whole.
      - main [ref=e615]:
        - form "Barista passcode" [ref=e617]:
          - generic [ref=e621]:
            - paragraph [ref=e622]:
              - strong [ref=e623]: You've been signed out.
            - paragraph [ref=e624]: This tablet needs the passcode again. Enter it to continue.
            - paragraph [ref=e625]: Anything you tapped just before this may not have gone through. Check the list once you're back in.
            - paragraph [ref=e626]: If this tablet isn't back within 2 minutes, customers can't order ahead.
          - generic [ref=e627]:
            - heading "Barista passcode" [level=1] [ref=e628]
            - paragraph [ref=e629]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e630]:
            - generic [ref=e631]: Passcode
            - paragraph [ref=e632]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e633]:
              - textbox "Passcode" [ref=e634]
              - button "Show passcode" [ref=e635] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [ref=e636] [cursor=pointer]
    - figure "T0-11 Locked out on arrival, 390 px, 200% text Error banner with the locked message and the countdown line." [ref=e637]:
      - generic [ref=e638]:
        - paragraph [ref=e639]:
          - generic [ref=e640]: T0-11
          - text: Locked out on arrival, 390 px, 200% text
        - paragraph [ref=e642]: Error banner with the locked message and the countdown line.
      - main [ref=e645]:
        - form "Barista passcode" [ref=e647]:
          - generic [ref=e651]:
            - paragraph [ref=e652]: Too many wrong tries. Wait 1 minute, then try again.
            - paragraph [ref=e653]:
              - timer [ref=e654]: Try again in 38 s.
          - generic [ref=e655]:
            - heading "Barista passcode" [level=1] [ref=e656]
            - paragraph [ref=e657]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e658]:
            - generic [ref=e659]: Passcode
            - paragraph [ref=e660]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e661]:
              - textbox "Passcode" [disabled] [ref=e662]
              - button "Show passcode" [ref=e663] [cursor=pointer]
            - alert
            - status
          - button "Show orders" [disabled] [ref=e664]
    - figure "T0-13 Connection lost, 390 px, 200% text The longest message on the step wraps between words and stays whole; the entry is kept." [ref=e665]:
      - generic [ref=e666]:
        - paragraph [ref=e667]:
          - generic [ref=e668]: T0-13
          - text: Connection lost, 390 px, 200% text
        - paragraph [ref=e670]: The longest message on the step wraps between words and stays whole; the entry is kept.
      - main [ref=e673]:
        - form "Barista passcode" [ref=e675]:
          - generic [ref=e676]:
            - heading "Barista passcode" [level=1] [ref=e677]
            - paragraph [ref=e678]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e679]:
            - generic [ref=e680]: Passcode
            - paragraph [ref=e681]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e682]:
              - textbox "Passcode" [ref=e683]: "482915"
              - button "Show passcode" [ref=e684] [cursor=pointer]
            - alert [ref=e685]:
              - paragraph [ref=e686]:
                - generic [ref=e689]: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
            - status
          - button "Show orders" [ref=e690] [cursor=pointer]
    - 'figure "T0-17 Signed out and locked out, 390 px, 200% text Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off." [ref=e691]':
      - generic [ref=e692]:
        - paragraph [ref=e693]:
          - generic [ref=e694]: T0-17
          - text: Signed out and locked out, 390 px, 200% text
        - paragraph [ref=e696]: "Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off."
      - main [ref=e699]:
        - form "Barista passcode" [ref=e701]:
          - generic [ref=e705]:
            - paragraph [ref=e706]:
              - strong [ref=e707]: You've been signed out.
            - paragraph [ref=e708]: This tablet needs the passcode again. Enter it to continue.
            - paragraph [ref=e709]: Anything you tapped just before this may not have gone through. Check the list once you're back in.
            - paragraph [ref=e710]: If this tablet isn't back within 2 minutes, customers can't order ahead.
          - generic [ref=e711]:
            - heading "Barista passcode" [level=1] [ref=e712]
            - paragraph [ref=e713]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
          - generic [ref=e714]:
            - generic [ref=e715]: Passcode
            - paragraph [ref=e716]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
            - generic [ref=e717]:
              - textbox "Passcode" [disabled] [ref=e718]
              - button "Show passcode" [ref=e719] [cursor=pointer]
            - alert
            - paragraph [ref=e720]:
              - generic [ref=e723]: Too many wrong tries. Wait 1 minute, then try again.
            - paragraph [ref=e724]:
              - timer [ref=e725]: Try again in 57 s.
            - status
          - button "Show orders" [disabled] [ref=e726]
  - heading "With the on-screen keyboard (tablet landscape, 1194 × 834)" [level=2] [ref=e727]
  - paragraph [ref=e728]: "The keyboard takes the lower half (417 px; a numeric pad is drawn as an illustration, not part of the design). Focusing the field has scrolled the page so the whole field group down to \"Show orders\" is visible together: label, hint, field with its toggle, message and button. The heading and body have scrolled out above, as patterns.md §20 allows. Check on the real tablet and keyboard (UX a11y note 13)."
  - generic [ref=e729]:
    - figure "T0-9 Wrong passcode, keyboard up Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half." [ref=e730]:
      - generic [ref=e731]:
        - paragraph [ref=e732]:
          - generic [ref=e733]: T0-9
          - text: Wrong passcode, keyboard up
        - paragraph [ref=e735]: Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half.
      - generic [ref=e736]:
        - main [ref=e738]:
          - form "Barista passcode" [ref=e740]:
            - generic [ref=e741]:
              - heading "Barista passcode" [level=1] [ref=e742]
              - paragraph [ref=e743]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
            - generic [ref=e744]:
              - generic [ref=e745]: Passcode
              - paragraph [ref=e746]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
              - generic [ref=e747]:
                - textbox "Passcode" [ref=e748]: "482"
                - button "Show passcode" [ref=e749] [cursor=pointer]
              - alert [ref=e750]:
                - paragraph [ref=e751]:
                  - generic [ref=e754]: That passcode isn't right. 3 tries left.
              - status
            - button "Show orders" [ref=e755] [cursor=pointer]
        - img "On-screen numeric keyboard (illustration)" [ref=e756]:
          - generic [aria-hidden] [ref=e757]:
            - generic [ref=e758]: "1"
            - generic [ref=e759]: "2"
            - generic [ref=e760]: "3"
            - generic [ref=e761]: "4"
            - generic [ref=e762]: "5"
            - generic [ref=e763]: "6"
            - generic [ref=e764]: "7"
            - generic [ref=e765]: "8"
            - generic [ref=e766]: "9"
            - generic [ref=e767]: Go
            - generic [ref=e768]: "0"
            - generic [ref=e769]: ⌫
    - 'figure "T0-13 Connection lost, keyboard up Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible." [ref=e770]':
      - generic [ref=e771]:
        - paragraph [ref=e772]:
          - generic [ref=e773]: T0-13
          - text: Connection lost, keyboard up
        - paragraph [ref=e775]: "Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible."
      - generic [ref=e776]:
        - main [ref=e778]:
          - form "Barista passcode" [ref=e780]:
            - generic [ref=e781]:
              - heading "Barista passcode" [level=1] [ref=e782]
              - paragraph [ref=e783]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
            - generic [ref=e784]:
              - generic [ref=e785]: Passcode
              - paragraph [ref=e786]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
              - generic [ref=e787]:
                - textbox "Passcode" [ref=e788]: "482915"
                - button "Show passcode" [ref=e789] [cursor=pointer]
              - alert [ref=e790]:
                - paragraph [ref=e791]:
                  - generic [ref=e794]: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
              - status
            - button "Show orders" [ref=e795] [cursor=pointer]
        - img "On-screen numeric keyboard (illustration)" [ref=e796]:
          - generic [aria-hidden] [ref=e797]:
            - generic [ref=e798]: "1"
            - generic [ref=e799]: "2"
            - generic [ref=e800]: "3"
            - generic [ref=e801]: "4"
            - generic [ref=e802]: "5"
            - generic [ref=e803]: "6"
            - generic [ref=e804]: "7"
            - generic [ref=e805]: "8"
            - generic [ref=e806]: "9"
            - generic [ref=e807]: Go
            - generic [ref=e808]: "0"
            - generic [ref=e809]: ⌫
  - 'heading "Reused T1 states: T0-15 and T0-16 (no new frames)" [level=2] [ref=e810]'
  - generic [ref=e811]:
    - paragraph [ref=e812]:
      - text: "T0-15, Success. No part of the passcode step is kept and there is no success message. T1's loading state shows:"
      - link "T1-1, \"Loading orders…\"" [ref=e813] [cursor=pointer]:
        - /url: order-list.html#T1-1
      - text: . Focus follows the existing T0 to T1 rule (patterns.md §17); title "Orders · Kirk's Cafe counter". The tap on "Show orders" is the sound-unlock gesture;
      - link "T1-8" [ref=e814] [cursor=pointer]:
        - /url: order-list.html#T1-8
      - text: is the fallback.
    - paragraph [ref=e815]:
      - text: "T0-16, Sign-in after a mid-session sign-out. Handled as a reconnect:"
      - link "T1-6" [ref=e816] [cursor=pointer]:
        - /url: order-list.html#T1-6
      - text: (refreshing after reconnect), then
      - link "T1d-5" [ref=e817] [cursor=pointer]:
        - /url: order-list-connection.html#T1d-5
      - text: ("Back online.") or
      - link "T1d-4" [ref=e818] [cursor=pointer]:
        - /url: order-list-connection.html#T1d-4
      - text: ("Back online. Customers can order again."), as in flow 2.14 step 5.
```

# Test source

```ts
  350 |   });
  351 | 
  352 |   test('axe (WCAG 2.2 AA) on every frame', async ({ page }, testInfo) => {
  353 |     await page.setViewportSize({ width: 1194, height: 834 });
  354 |     await page.goto(URL);
  355 |     for (const id of ALL_FRAMES) {
  356 |       await expectNoAxeViolations(page, testInfo, { include: `#${id} .screen` });
  357 |     }
  358 |   });
  359 | 
  360 |   test('targets are at least 24 px (WCAG 2.5.8) and 44 px (design system) in every frame', async ({ page }) => {
  361 |     await page.setViewportSize({ width: 1194, height: 834 });
  362 |     await page.goto(URL);
  363 |     const small = await page.evaluate(() => {
  364 |       const out: { id: string; el: string; w: number; h: number }[] = [];
  365 |       for (const fig of document.querySelectorAll('figure.frame')) {
  366 |         for (const el of fig.querySelectorAll('.screen button, .screen input:not([type=hidden]), .screen a[href], .screen select, .screen textarea, .screen [role=button]')) {
  367 |           const r = el.getBoundingClientRect();
  368 |           const s = getComputedStyle(el);
  369 |           if (!r.width || !r.height || s.visibility === 'hidden') continue;
  370 |           if (r.width < 44 || r.height < 44)
  371 |             out.push({ id: fig.id, el: `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${(el.textContent ?? '').trim().slice(0, 30)}"`, w: Math.round(r.width), h: Math.round(r.height) });
  372 |         }
  373 |       }
  374 |       return out;
  375 |     });
  376 |     expect.soft(small.filter((s) => s.w < 24 || s.h < 24), 'targets under 24x24 (WCAG 2.5.8)').toEqual([]);
  377 |     expect.soft(small, 'targets under 44x44 (design system)').toEqual([]);
  378 |   });
  379 | 
  380 |   test('focus is visible: every control shows a ring on keyboard focus, and the drawn focus frames match UX', async ({ page }) => {
  381 |     await page.setViewportSize({ width: 1194, height: 834 });
  382 |     await page.goto(URL);
  383 |     // Keyboard modality, then focus each control in each frame and read its computed outline.
  384 |     await page.keyboard.press('Shift');
  385 |     const problems: string[] = [];
  386 |     for (const id of ALL_FRAMES) {
  387 |       const controls = screens(page, id).locator('button, input.pc__input');
  388 |       const n = await controls.count();
  389 |       for (let k = 0; k < n; k++) {
  390 |         const c = controls.nth(k);
  391 |         await c.focus();
  392 |         const ring = await c.evaluate((el) => {
  393 |           const s = getComputedStyle(el);
  394 |           return { ok: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0, label: `${el.tagName.toLowerCase()} "${(el.textContent || (el as HTMLInputElement).id).trim().slice(0, 24)}"` };
  395 |         });
  396 |         if (!ring.ok) problems.push(`${id}: ${ring.label} has no visible focus ring`);
  397 |       }
  398 |     }
  399 |     expect.soft(problems, 'focus not visible (WCAG 2.4.7)').toEqual([]);
  400 | 
  401 |     // The ring drawn by `is-focus` in each frame is where UX says focus goes.
  402 |     for (const [id, where] of Object.entries(FOCUS_CLASS_IN)) {
  403 |       const drawn = await screens(page, id).first().evaluate((root) => {
  404 |         const out: string[] = [];
  405 |         for (const el of root.querySelectorAll('.is-focus')) {
  406 |           const s = getComputedStyle(el);
  407 |           const ring = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  408 |           const kind = el.classList.contains('banner') ? 'banner' : el.matches('input') ? 'input' : el.matches('button') ? 'toggle' : 'other';
  409 |           out.push(`${kind}${ring ? '' : ' (no ring)'}`);
  410 |         }
  411 |         return out;
  412 |       });
  413 |       const expected = where === 'input and toggle' ? ['input'] : [where];
  414 |       expect.soft(drawn, `${id}: focus is drawn on ${where}`).toEqual(expected);
  415 |     }
  416 |     const t6b = await screens(page, 'T0-6').nth(1).evaluate((root) => !!root.querySelector('button.is-focus'));
  417 |     expect.soft(t6b, 'T0-6b: focus stays on the toggle').toBe(true);
  418 |     for (const id of ['T0-2', 'T0-3']) {
  419 |       expect.soft(await screens(page, id).first().locator('.is-focus').count(), `${id}: no focus set`).toBe(0);
  420 |     }
  421 |   });
  422 | 
  423 |   test('no horizontal scroll inside the 390 px frames (also at 200% text) and nothing cut off in any frame', async ({ page }) => {
  424 |     await page.setViewportSize({ width: 1194, height: 834 });
  425 |     await page.goto(URL);
  426 |     const problems = await page.evaluate((ids) => {
  427 |       const out: string[] = [];
  428 |       for (const id of ids) {
  429 |         for (const screen of document.querySelectorAll(`#${id} .screen`)) {
  430 |           const sr = screen.getBoundingClientRect();
  431 |           const scroller = screen.querySelector('.screen__scroll') as HTMLElement | null;
  432 |           if (screen.scrollWidth > screen.clientWidth + 1) out.push(`${id}: the screen scrolls sideways (${screen.scrollWidth} > ${screen.clientWidth})`);
  433 |           if (scroller && scroller.scrollWidth > scroller.clientWidth + 1) out.push(`${id}: the scroll area scrolls sideways`);
  434 |           for (const el of screen.querySelectorAll('*')) {
  435 |             const r = el.getBoundingClientRect();
  436 |             if (!r.width || !r.height) continue;
  437 |             if (el.closest('.kb')) continue;
  438 |             if (el.classList.contains('sr-only') || r.width <= 2) continue;
  439 |             if (r.right > sr.right + 1 || r.left < sr.left - 1)
  440 |               out.push(`${id}: <${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}> "${(el.textContent ?? '').trim().slice(0, 30)}" sticks out (${Math.round(r.left - sr.left)}..${Math.round(r.right - sr.left)} of ${Math.round(sr.width)})`);
  441 |             // text must not be clipped by its own box
  442 |             const s = getComputedStyle(el);
  443 |             if ((s.overflow === 'hidden' || s.overflowX === 'hidden') && el.scrollWidth > el.clientWidth + 1 && !el.closest('.kb-view'))
  444 |               out.push(`${id}: <${el.tagName.toLowerCase()}> clips its content`);
  445 |           }
  446 |         }
  447 |       }
  448 |       return out;
  449 |     }, ALL_FRAMES);
> 450 |     expect.soft(problems, 'content wider than its frame (WCAG 1.4.10)').toEqual([]);
      |                                                                         ^ Error: content wider than its frame (WCAG 1.4.10)
  451 |     // The phone frames really are 390 wide, and the 200% frames really scale text.
  452 |     for (const id of VARIANTS) {
  453 |       const w = await screens(page, id).first().evaluate((el) => Math.round(el.getBoundingClientRect().width));
  454 |       expect.soft(w, `${id} is 390 px wide`).toBe(390);
  455 |     }
  456 |     const sizes = await page.evaluate(() => {
  457 |       const px = (sel: string) => parseFloat(getComputedStyle(document.querySelector(sel)!).fontSize);
  458 |       return { normal: px('#V-T0-5-390 .pc__hint'), double: px('#V-T0-5-390-200 .pc__hint') };
  459 |     });
  460 |     expect.soft(sizes.double / sizes.normal, '200% frames double the text size').toBeCloseTo(2, 1);
  461 |   });
  462 | 
  463 |   test('the tries-left and keyboard frames keep field, message and button visible together', async ({ page }) => {
  464 |     await page.setViewportSize({ width: 1194, height: 834 });
  465 |     await page.goto(URL);
  466 |     for (const id of KEYBOARD) {
  467 |       const geo = await screens(page, id).first().evaluate((root) => {
  468 |         const kb = root.querySelector('.kb')!.getBoundingClientRect();
  469 |         const rect = (sel: string) => root.querySelector(sel)!.getBoundingClientRect();
  470 |         const kv = root.querySelector('.kb-view')!.getBoundingClientRect();
  471 |         const parts = { field: rect('input.pc__input'), message: rect('.pc__slot'), button: rect('button[type=submit]') };
  472 |         return Object.fromEntries(Object.entries(parts).map(([k, r]) => [k, r.top >= kv.top - 1 && r.bottom <= kb.top + 1]));
  473 |       });
  474 |       expect.soft(geo, `${id}: field, message and Show orders are above the keyboard`).toEqual({ field: true, message: true, button: true });
  475 |     }
  476 |   });
  477 | });
  478 | 
```