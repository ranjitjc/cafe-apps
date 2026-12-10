# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode-design.spec.ts >> Passcode step (design) >> copy deck text is shown word for word in each frame (passcode.md 4.1)
- Location: order-ahead-tablet/passcode-design.spec.ts:179:3

# Error details

```
Error: T0-6: "Hide passcode"

expect(locator).toBeAttached() failed

Locator: locator('#T0-6 .screen').first().getByText('Hide passcode', { exact: true }).first()
Expected: attached
Timeout: 10000ms
Error: element(s) not found

Call log:
  - T0-6: "Hide passcode" locator('#T0-6 .screen').first().getByText('Hide passcode', { exact: true }).first() with timeout 10000ms
  - waiting for locator('#T0-6 .screen').first().getByText('Hide passcode', { exact: true }).first()

```

```yaml
- paragraph: T0 Barista passcode step
- term: Feature
- definition:
  - text: order-ahead-tablet (counter tablet, landscape, browser full screen).
  - link "All screens":
    - /url: index.html
  - text: ". Start screen:"
  - link "start.html":
    - /url: start.html
  - text: .
- term: Built from
- definition:
  - code: docs/ux/order-ahead-tablet/passcode.md
  - text: and
  - code: flow.md
  - text: ", revision 2026-12-10d (states T0-2 to T0-14 and T0-17; copy section 4.1 word for word; announcement modes, focus targets and accessibility notes)."
- term: Design system
- definition:
  - text: 0.7.0 (2026-12-10). Spec
  - code: docs/design-system/features/order-ahead-tablet-passcode.md
  - text: ; patterns.md §20 "Passcode step (tablet)"; components.md §1, §2 (secret entry, "message, entry not at fault"), §9, §13 ("Seconds, wait"), §14;
  - code: data-device="tablet"
  - text: .
  - code: tokens.css
  - text: and
  - code: preview.css
  - text: are the existing copies in this folder (no value changes in 0.7.0).
- term: Preview size
- definition: 1194 × 834 px landscape (the page grows taller where the content needs it, so nothing is clipped). Variants at 390 px, at 390 px with 200% text, and with the on-screen keyboard.
- term: States
- definition: T0-2, T0-3, T0-4, T0-5, T0-6, T0-7, T0-8, T0-9, T0-10, T0-11, T0-12, T0-13, T0-14, T0-17. T0-15 and T0-16 are T1's states (see "Reused T1 states" at the end).
- term: Proposed additions
- definition: None. Every part is in design system 0.7.0.
- term: Assumptions
- definition:
  - list:
    - listitem: Sample digits are invented ("482915"). The countdown values (57 s, 38 s) are samples between 60 and 0.
    - listitem:
      - text: "\"200% text\" frames multiply the token type sizes by 2 in preview CSS ("
      - code: "--ts"
      - text: ); button height, icons and spacing keep their token values, as with real browser text zoom. Browser zoom would give the same wrapping.
    - listitem:
      - text: Every frame shows its own message slot (
      - code: role="alert"
      - text: ) and status slot (
      - code: role="status"
      - text: ) so Build sees them; on a static page a screen reader may read them at load. Real announcements follow the "Announces" notes.
    - listitem:
      - text: The focus ring is drawn with the class
      - code: is-focus
      - text: where UX says focus goes (same ring as
      - code: :focus-visible
      - text: ). T0-2 and T0-3 set no focus.
    - listitem: T0-5 line 4 ("If this tablet isn't back within 2 minutes…") is shown because UX keeps it until Build confirms question 5; drop it if Build says no.
- term: Not shown by a static page
- definition: The countdown ticking once a second from the server's time; the 300 ms delay before T0-2 and before the busy field turns gray; focus moves and title changes; the same-text-twice rule (clear the slot, set it again next frame). Notes on each frame say which apply.
- navigation "States in this file":
  - link "T0-2":
    - /url: "#T0-2"
  - link "T0-3":
    - /url: "#T0-3"
  - link "T0-4":
    - /url: "#T0-4"
  - link "T0-5":
    - /url: "#T0-5"
  - link "T0-6":
    - /url: "#T0-6"
  - link "T0-7":
    - /url: "#T0-7"
  - link "T0-8":
    - /url: "#T0-8"
  - link "T0-9":
    - /url: "#T0-9"
  - link "T0-10":
    - /url: "#T0-10"
  - link "T0-11":
    - /url: "#T0-11"
  - link "T0-12":
    - /url: "#T0-12"
  - link "T0-13":
    - /url: "#T0-13"
  - link "T0-14":
    - /url: "#T0-14"
  - link "T0-17":
    - /url: "#T0-17"
  - link "Variants":
    - /url: "#variants"
  - link "T0-15, T0-16":
    - /url: "#reused"
- 'figure "T0-2 T0 Passcode: Getting ready Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after --loading-show-delay; before that the page is empty. Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner aria-hidden). Focus: none set. Title: \"Orders · Kirk''s Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11."':
  - paragraph: "T0-2 T0 Passcode: Getting ready"
  - paragraph:
    - text: "Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after"
    - code: "--loading-show-delay"
    - text: ; before that the page is empty.
  - paragraph:
    - text: "Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner"
    - code: aria-hidden
    - text: "). Focus: none set. Title: \"Orders · Kirk's Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11."
  - main:
    - heading "Orders" [level=1]
    - paragraph: Getting ready…
- 'figure "T0-3 T0 Passcode: Can''t reach the server Trigger: T0-2 and the server can''t be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2''s block; the tablet retries automatically. Parts: Banner Offline with --border-width --color-border-subtle edges (it sits on the page color). Announces: polite, role=\"status\", as T1-2. Focus: none set. Title: \"Orders · Kirk''s Cafe counter\"."':
  - paragraph: "T0-3 T0 Passcode: Can't reach the server"
  - paragraph: "Trigger: T0-2 and the server can't be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2's block; the tablet retries automatically."
  - paragraph:
    - text: "Parts: Banner Offline with"
    - code: "--border-width"
    - code: "--color-border-subtle"
    - text: "edges (it sits on the page color). Announces: polite,"
    - code: role="status"
    - text: ", as T1-2. Focus: none set. Title: \"Orders · Kirk's Cafe counter\"."
  - main:
    - heading "Orders" [level=1]
    - status:
      - paragraph:
        - strong: Can't load orders. The tablet is offline.
      - paragraph: Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.
- 'figure "T0-4 T0 Passcode: First use, idle Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty. Parts: start block, text input (secret entry), secondary button, primary button. Field: type=\"password\", inputmode=\"numeric\", pattern=\"[0-9]*\", enterkeyhint=\"go\", autocapitalize=\"off\", spellcheck=\"false\", autocomplete=\"current-password\", no maxlength, no paste blocking; hint linked with aria-describedby. Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk''s Cafe counter\"."':
  - paragraph: "T0-4 T0 Passcode: First use, idle"
  - paragraph: "Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty."
  - paragraph:
    - text: "Parts: start block, text input (secret entry), secondary button, primary button. Field:"
    - code: type="password"
    - text: ","
    - code: inputmode="numeric"
    - text: ","
    - code: pattern="[0-9]*"
    - text: ","
    - code: enterkeyhint="go"
    - text: ","
    - code: autocapitalize="off"
    - text: ","
    - code: spellcheck="false"
    - text: ","
    - code: autocomplete="current-password"
    - text: ", no"
    - code: maxlength
    - text: ", no paste blocking; hint linked with"
    - code: aria-describedby
    - text: ". Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-5 T0 Passcode: Signed out Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4. Parts: Banner Warning (triangle-alert icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container, tabindex=\"-1\", no role, no name; the icon is aria-hidden. Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk''s Cafe counter\", set in the same step as focus."':
  - paragraph: "T0-5 T0 Passcode: Signed out"
  - paragraph: "Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4."
  - paragraph:
    - text: "Parts: Banner Warning ("
    - code: triangle-alert
    - text: "icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container,"
    - code: tabindex="-1"
    - text: ", no"
    - code: role
    - text: ", no name; the icon is"
    - code: aria-hidden
    - text: ". Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk's Cafe counter\", set in the same step as focus."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-6 T0 Passcode: Entering (masked, then shown) Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12''s banner and the field''s aria-invalid; any message in the slot stays. Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches type between password and text. No aria-pressed. Announces: nothing. Title: unchanged. Masked is the default every time the step appears."':
  - paragraph: "T0-6 T0 Passcode: Entering (masked, then shown)"
  - paragraph:
    - text: "Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12's banner and the field's"
    - code: aria-invalid
    - text: ; any message in the slot stays.
  - paragraph:
    - text: "Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches"
    - code: type
    - text: between
    - code: password
    - text: and
    - code: text
    - text: . No
    - code: aria-pressed
    - text: ". Announces: nothing. Title: unchanged. Masked is the default every time the step appears."
  - paragraph: "T0-6a: digits masked, focus in the field"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
  - paragraph: "T0-6b: digits shown after tapping the toggle; focus stays on the toggle, now \"Hide passcode\""
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Hide passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-7 T0 Passcode: Not a valid entry Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn''t a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge, aria-invalid=\"true\". Parts: text input error state, message with circle-x (--color-error-text, icon --color-error-strong, --type-caption-size). Announces: urgent live (role=\"alert\" slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged."':
  - paragraph: "T0-7 T0 Passcode: Not a valid entry"
  - paragraph:
    - text: "Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn't a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge,"
    - code: aria-invalid="true"
    - text: .
  - paragraph:
    - text: "Parts: text input error state, message with"
    - code: circle-x
    - text: (
    - code: "--color-error-text"
    - text: ", icon"
    - code: "--color-error-strong"
    - text: ","
    - code: "--type-caption-size"
    - text: "). Announces: urgent live ("
    - code: role="alert"
    - text: "slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]: "48291"
      - button "Show passcode"
      - alert:
        - paragraph: Enter 6 to 8 digits, numbers only.
      - status
      - button "Show orders"
- 'figure "T0-8 T0 Passcode: Checking Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width, aria-disabled=\"true\", aria-busy=\"true\", repeat taps ignored; hidden text \"Checking…\"). The field is readonly, digits stay, and it keeps its default look (it turns gray only after --loading-show-delay; patterns.md §15). Any messages already showing stay until the answer. \"Show passcode\" stays usable. Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged."':
  - paragraph: "T0-8 T0 Passcode: Checking"
  - paragraph:
    - text: "Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width,"
    - code: aria-disabled="true"
    - text: ","
    - code: aria-busy="true"
    - text: ", repeat taps ignored; hidden text \"Checking…\"). The field is"
    - code: readonly
    - text: ", digits stay, and it keeps its default look (it turns gray only after"
    - code: "--loading-show-delay"
    - text: ; patterns.md §15). Any messages already showing stay until the answer. "Show passcode" stays usable.
  - paragraph: "Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders Checking…" [disabled]
- 'figure "T0-9 T0 Passcode: Wrong passcode (tries left, then last try) Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge, aria-invalid=\"true\", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn''t right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result. Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged."':
  - paragraph: "T0-9 T0 Passcode: Wrong passcode (tries left, then last try)"
  - paragraph:
    - text: "Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge,"
    - code: aria-invalid="true"
    - text: ", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn't right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result."
  - paragraph: "Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged."
  - paragraph: "T0-9a: 3 tries left"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 3 tries left.
      - status
      - button "Show orders"
  - paragraph: "T0-9b: 1 try left"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 1 try left before a 1-minute wait.
      - status
      - button "Show orders"
- 'figure "T0-10 T0 Passcode: Locked out (started now) Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked (aria-disabled=\"true\" plus readonly, gray fill, still focusable); \"Show orders\" is blocked (aria-disabled=\"true\"). Both are described by the passcode.locked element (own id); the field also keeps the hint. \"Show passcode\" stays usable. The edge is not red and there is no aria-invalid. Parts: text input \"can''t be used\", error message, countdown \"Seconds, wait\" (role=\"timer\", --type-caption-size, --font-numeric, --color-text) as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn''t clear it. Title: unchanged."':
  - paragraph: "T0-10 T0 Passcode: Locked out (started now)"
  - paragraph:
    - text: "Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked ("
    - code: aria-disabled="true"
    - text: plus
    - code: readonly
    - text: ", gray fill, still focusable); \"Show orders\" is blocked ("
    - code: aria-disabled="true"
    - text: ). Both are described by the
    - code: passcode.locked
    - text: element (own id); the field also keeps the hint. "Show passcode" stays usable. The edge is not red and there is no
    - code: aria-invalid
    - text: .
  - paragraph:
    - text: "Parts: text input \"can't be used\", error message, countdown \"Seconds, wait\" ("
    - code: role="timer"
    - text: ","
    - code: "--type-caption-size"
    - text: ","
    - code: "--font-numeric"
    - text: ","
    - code: "--color-text"
    - text: ") as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn't clear it. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert:
        - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- 'figure "T0-11 T0 Passcode: Locked out on arrival Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty. Parts: Banner Error (circle-x), inline, no actions. Mode: Focused: tabindex=\"-1\", no role, no name; the countdown is a role=\"timer\" line inside it. The passcode.locked text has its own element and id, which the field and button list in aria-describedby; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk''s Cafe counter\"."':
  - paragraph: "T0-11 T0 Passcode: Locked out on arrival"
  - paragraph: "Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty."
  - paragraph:
    - text: "Parts: Banner Error ("
    - code: circle-x
    - text: "), inline, no actions. Mode: Focused:"
    - code: tabindex="-1"
    - text: ", no"
    - code: role
    - text: ", no name; the countdown is a"
    - code: role="timer"
    - text: line inside it. The
    - code: passcode.locked
    - text: text has its own element and id, which the field and button list in
    - code: aria-describedby
    - text: "; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 38 s.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - status
      - button "Show orders" [disabled]
- 'figure "T0-12 T0 Passcode: Lockout ended Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no aria-disabled, no readonly); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above). Parts: Banner Info (info), one line, no Close, no auto-clear. Announces: polite live, once (role=\"status\" slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner''s focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged."':
  - paragraph: "T0-12 T0 Passcode: Lockout ended"
  - paragraph:
    - text: "Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no"
    - code: aria-disabled
    - text: ", no"
    - code: readonly
    - text: ); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above).
  - paragraph:
    - text: "Parts: Banner Info ("
    - code: info
    - text: "), one line, no Close, no auto-clear. Announces: polite live, once ("
    - code: role="status"
    - text: "slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner's focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status:
        - paragraph: You can try again now.
      - button "Show orders"
- 'figure "T0-13 T0 Passcode: Connection lost during the check Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the edge stays default and there is no aria-invalid (the entry isn''t wrong). The entry is kept; \"Show orders\" is usable again. This is the longest line on the step. Parts: text input \"message, entry not at fault\" (circle-x, --color-error-text). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged."':
  - paragraph: "T0-13 T0 Passcode: Connection lost during the check"
  - paragraph:
    - text: "Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the edge stays default and there is no"
    - code: aria-invalid
    - text: (the entry isn't wrong). The entry is kept; "Show orders" is usable again. This is the longest line on the step.
  - paragraph:
    - text: "Parts: text input \"message, entry not at fault\" ("
    - code: circle-x
    - text: ","
    - code: "--color-error-text"
    - text: "). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
- 'figure "T0-14 T0 Passcode: Server failure during the check Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no aria-invalid, entry kept, \"Show orders\" usable. Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged."':
  - paragraph: "T0-14 T0 Passcode: Server failure during the check"
  - paragraph:
    - text: "Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no"
    - code: aria-invalid
    - text: ", entry kept, \"Show orders\" usable."
  - paragraph: "Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. Tap Show orders to try again.
      - status
      - button "Show orders"
- figure:
  - paragraph: "T0-17 T0 Passcode: Signed out and locked out together"
  - paragraph: "Trigger: a stored token was rejected (T0-5) and a lockout applies: the fifth wrong try while T0-5 shows, or the step opens signed out while the cafe is locked out. Shows: T0-5's banner at the top, the T0-10 inline message and countdown under the field, field and \"Show orders\" blocked, \"Show passcode\" usable. There is no Error banner: only one focused banner on the step. \"Arrived locked\" and \"lockout starts now\" are the same picture."
  - paragraph:
    - text: "Mode: T0-5 Focused. Opened already locked (drawn here): the locked text is static page content in its own element with an id (the"
    - code: role="alert"
    - text: "slot stays empty), described to the field and button; not announced live. Lockout starts on screen (fifth wrong try): the same text goes into the alert slot once, urgent live, focus in the field. Focus on arrival: the T0-5 banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the lockout text and countdown go, T0-12 appears in the status slot, focus does not move; T0-5 stays until a correct passcode. Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- 'heading "Variants: 390 px wide, 200% text, on-screen keyboard" [level=2]'
- paragraph:
  - text: Same states, same copy. At 390 px the block takes the width between the page margins (patterns.md §20). "200% text" frames multiply the token type sizes by 2 (see assumptions). Heading, body, hint, field, toggle, button and every message wrap between words and stay whole; the toggle drops under the field at the inline start before its label breaks; the longest lines (T0-5 line 3, T0-13) fit. Targets stay at least
  - code: "--target-min"
  - text: .
- figure "T0-5 Signed out, 390 px 100% text. The field and \"Show passcode\" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start.":
  - paragraph: T0-5 Signed out, 390 px
  - paragraph: 100% text. The field and "Show passcode" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start.
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-9 Wrong passcode (last try), 390 px 100% text. Focus in the empty field.":
  - paragraph: T0-9 Wrong passcode (last try), 390 px
  - paragraph: 100% text. Focus in the empty field.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 1 try left before a 1-minute wait.
      - status
      - button "Show orders"
- figure "T0-4 First use, 390 px, 200% text The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and \"Show orders\" stay at least --target-min tall.":
  - paragraph: T0-4 First use, 390 px, 200% text
  - paragraph:
    - text: The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and "Show orders" stay at least
    - code: "--target-min"
    - text: tall.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-5 Signed out, 390 px, 200% text All four lines of the banner, including the longest (line 3), wrap and stay whole.":
  - paragraph: T0-5 Signed out, 390 px, 200% text
  - paragraph: All four lines of the banner, including the longest (line 3), wrap and stay whole.
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-11 Locked out on arrival, 390 px, 200% text Error banner with the locked message and the countdown line.":
  - paragraph: T0-11 Locked out on arrival, 390 px, 200% text
  - paragraph: Error banner with the locked message and the countdown line.
  - main:
    - form "Barista passcode":
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 38 s.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - status
      - button "Show orders" [disabled]
- figure "T0-13 Connection lost, 390 px, 200% text The longest message on the step wraps between words and stays whole; the entry is kept.":
  - paragraph: T0-13 Connection lost, 390 px, 200% text
  - paragraph: The longest message on the step wraps between words and stays whole; the entry is kept.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
- 'figure "T0-17 Signed out and locked out, 390 px, 200% text Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off."':
  - paragraph: T0-17 Signed out and locked out, 390 px, 200% text
  - paragraph: "Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- heading "With the on-screen keyboard (tablet landscape, 1194 × 834)" [level=2]
- paragraph: "The keyboard takes the lower half (417 px; a numeric pad is drawn as an illustration, not part of the design). Focusing the field has scrolled the page so the whole field group down to \"Show orders\" is visible together: label, hint, field with its toggle, message and button. The heading and body have scrolled out above, as patterns.md §20 allows. Check on the real tablet and keyboard (UX a11y note 13)."
- figure "T0-9 Wrong passcode, keyboard up Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half.":
  - paragraph: T0-9 Wrong passcode, keyboard up
  - paragraph: Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482"
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 3 tries left.
      - status
      - button "Show orders"
  - img "On-screen numeric keyboard (illustration)"
- 'figure "T0-13 Connection lost, keyboard up Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible."':
  - paragraph: T0-13 Connection lost, keyboard up
  - paragraph: "Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
  - img "On-screen numeric keyboard (illustration)"
- 'heading "Reused T1 states: T0-15 and T0-16 (no new frames)" [level=2]'
- paragraph:
  - text: "T0-15, Success. No part of the passcode step is kept and there is no success message. T1's loading state shows:"
  - link "T1-1, \"Loading orders…\"":
    - /url: order-list.html#T1-1
  - text: . Focus follows the existing T0 to T1 rule (patterns.md §17); title "Orders · Kirk's Cafe counter". The tap on "Show orders" is the sound-unlock gesture;
  - link "T1-8":
    - /url: order-list.html#T1-8
  - text: is the fallback.
- paragraph:
  - text: "T0-16, Sign-in after a mid-session sign-out. Handled as a reconnect:"
  - link "T1-6":
    - /url: order-list.html#T1-6
  - text: (refreshing after reconnect), then
  - link "T1d-5":
    - /url: order-list-connection.html#T1d-5
  - text: ("Back online.") or
  - link "T1d-4":
    - /url: order-list-connection.html#T1d-4
  - text: ("Back online. Customers can order again."), as in flow 2.14 step 5.
```

```
Error: T0-8: "Show orders"

expect(locator).toBeAttached() failed

Locator: locator('#T0-8 .screen').first().getByText('Show orders', { exact: true }).first()
Expected: attached
Timeout: 10000ms
Error: element(s) not found

Call log:
  - T0-8: "Show orders" locator('#T0-8 .screen').first().getByText('Show orders', { exact: true }).first() with timeout 10000ms
  - waiting for locator('#T0-8 .screen').first().getByText('Show orders', { exact: true }).first()

```

```yaml
- paragraph: T0 Barista passcode step
- term: Feature
- definition:
  - text: order-ahead-tablet (counter tablet, landscape, browser full screen).
  - link "All screens":
    - /url: index.html
  - text: ". Start screen:"
  - link "start.html":
    - /url: start.html
  - text: .
- term: Built from
- definition:
  - code: docs/ux/order-ahead-tablet/passcode.md
  - text: and
  - code: flow.md
  - text: ", revision 2026-12-10d (states T0-2 to T0-14 and T0-17; copy section 4.1 word for word; announcement modes, focus targets and accessibility notes)."
- term: Design system
- definition:
  - text: 0.7.0 (2026-12-10). Spec
  - code: docs/design-system/features/order-ahead-tablet-passcode.md
  - text: ; patterns.md §20 "Passcode step (tablet)"; components.md §1, §2 (secret entry, "message, entry not at fault"), §9, §13 ("Seconds, wait"), §14;
  - code: data-device="tablet"
  - text: .
  - code: tokens.css
  - text: and
  - code: preview.css
  - text: are the existing copies in this folder (no value changes in 0.7.0).
- term: Preview size
- definition: 1194 × 834 px landscape (the page grows taller where the content needs it, so nothing is clipped). Variants at 390 px, at 390 px with 200% text, and with the on-screen keyboard.
- term: States
- definition: T0-2, T0-3, T0-4, T0-5, T0-6, T0-7, T0-8, T0-9, T0-10, T0-11, T0-12, T0-13, T0-14, T0-17. T0-15 and T0-16 are T1's states (see "Reused T1 states" at the end).
- term: Proposed additions
- definition: None. Every part is in design system 0.7.0.
- term: Assumptions
- definition:
  - list:
    - listitem: Sample digits are invented ("482915"). The countdown values (57 s, 38 s) are samples between 60 and 0.
    - listitem:
      - text: "\"200% text\" frames multiply the token type sizes by 2 in preview CSS ("
      - code: "--ts"
      - text: ); button height, icons and spacing keep their token values, as with real browser text zoom. Browser zoom would give the same wrapping.
    - listitem:
      - text: Every frame shows its own message slot (
      - code: role="alert"
      - text: ) and status slot (
      - code: role="status"
      - text: ) so Build sees them; on a static page a screen reader may read them at load. Real announcements follow the "Announces" notes.
    - listitem:
      - text: The focus ring is drawn with the class
      - code: is-focus
      - text: where UX says focus goes (same ring as
      - code: :focus-visible
      - text: ). T0-2 and T0-3 set no focus.
    - listitem: T0-5 line 4 ("If this tablet isn't back within 2 minutes…") is shown because UX keeps it until Build confirms question 5; drop it if Build says no.
- term: Not shown by a static page
- definition: The countdown ticking once a second from the server's time; the 300 ms delay before T0-2 and before the busy field turns gray; focus moves and title changes; the same-text-twice rule (clear the slot, set it again next frame). Notes on each frame say which apply.
- navigation "States in this file":
  - link "T0-2":
    - /url: "#T0-2"
  - link "T0-3":
    - /url: "#T0-3"
  - link "T0-4":
    - /url: "#T0-4"
  - link "T0-5":
    - /url: "#T0-5"
  - link "T0-6":
    - /url: "#T0-6"
  - link "T0-7":
    - /url: "#T0-7"
  - link "T0-8":
    - /url: "#T0-8"
  - link "T0-9":
    - /url: "#T0-9"
  - link "T0-10":
    - /url: "#T0-10"
  - link "T0-11":
    - /url: "#T0-11"
  - link "T0-12":
    - /url: "#T0-12"
  - link "T0-13":
    - /url: "#T0-13"
  - link "T0-14":
    - /url: "#T0-14"
  - link "T0-17":
    - /url: "#T0-17"
  - link "Variants":
    - /url: "#variants"
  - link "T0-15, T0-16":
    - /url: "#reused"
- 'figure "T0-2 T0 Passcode: Getting ready Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after --loading-show-delay; before that the page is empty. Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner aria-hidden). Focus: none set. Title: \"Orders · Kirk''s Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11."':
  - paragraph: "T0-2 T0 Passcode: Getting ready"
  - paragraph:
    - text: "Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after"
    - code: "--loading-show-delay"
    - text: ; before that the page is empty.
  - paragraph:
    - text: "Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner"
    - code: aria-hidden
    - text: "). Focus: none set. Title: \"Orders · Kirk's Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11."
  - main:
    - heading "Orders" [level=1]
    - paragraph: Getting ready…
- 'figure "T0-3 T0 Passcode: Can''t reach the server Trigger: T0-2 and the server can''t be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2''s block; the tablet retries automatically. Parts: Banner Offline with --border-width --color-border-subtle edges (it sits on the page color). Announces: polite, role=\"status\", as T1-2. Focus: none set. Title: \"Orders · Kirk''s Cafe counter\"."':
  - paragraph: "T0-3 T0 Passcode: Can't reach the server"
  - paragraph: "Trigger: T0-2 and the server can't be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2's block; the tablet retries automatically."
  - paragraph:
    - text: "Parts: Banner Offline with"
    - code: "--border-width"
    - code: "--color-border-subtle"
    - text: "edges (it sits on the page color). Announces: polite,"
    - code: role="status"
    - text: ", as T1-2. Focus: none set. Title: \"Orders · Kirk's Cafe counter\"."
  - main:
    - heading "Orders" [level=1]
    - status:
      - paragraph:
        - strong: Can't load orders. The tablet is offline.
      - paragraph: Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.
- 'figure "T0-4 T0 Passcode: First use, idle Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty. Parts: start block, text input (secret entry), secondary button, primary button. Field: type=\"password\", inputmode=\"numeric\", pattern=\"[0-9]*\", enterkeyhint=\"go\", autocapitalize=\"off\", spellcheck=\"false\", autocomplete=\"current-password\", no maxlength, no paste blocking; hint linked with aria-describedby. Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk''s Cafe counter\"."':
  - paragraph: "T0-4 T0 Passcode: First use, idle"
  - paragraph: "Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty."
  - paragraph:
    - text: "Parts: start block, text input (secret entry), secondary button, primary button. Field:"
    - code: type="password"
    - text: ","
    - code: inputmode="numeric"
    - text: ","
    - code: pattern="[0-9]*"
    - text: ","
    - code: enterkeyhint="go"
    - text: ","
    - code: autocapitalize="off"
    - text: ","
    - code: spellcheck="false"
    - text: ","
    - code: autocomplete="current-password"
    - text: ", no"
    - code: maxlength
    - text: ", no paste blocking; hint linked with"
    - code: aria-describedby
    - text: ". Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-5 T0 Passcode: Signed out Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4. Parts: Banner Warning (triangle-alert icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container, tabindex=\"-1\", no role, no name; the icon is aria-hidden. Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk''s Cafe counter\", set in the same step as focus."':
  - paragraph: "T0-5 T0 Passcode: Signed out"
  - paragraph: "Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4."
  - paragraph:
    - text: "Parts: Banner Warning ("
    - code: triangle-alert
    - text: "icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container,"
    - code: tabindex="-1"
    - text: ", no"
    - code: role
    - text: ", no name; the icon is"
    - code: aria-hidden
    - text: ". Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk's Cafe counter\", set in the same step as focus."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-6 T0 Passcode: Entering (masked, then shown) Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12''s banner and the field''s aria-invalid; any message in the slot stays. Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches type between password and text. No aria-pressed. Announces: nothing. Title: unchanged. Masked is the default every time the step appears."':
  - paragraph: "T0-6 T0 Passcode: Entering (masked, then shown)"
  - paragraph:
    - text: "Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12's banner and the field's"
    - code: aria-invalid
    - text: ; any message in the slot stays.
  - paragraph:
    - text: "Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches"
    - code: type
    - text: between
    - code: password
    - text: and
    - code: text
    - text: . No
    - code: aria-pressed
    - text: ". Announces: nothing. Title: unchanged. Masked is the default every time the step appears."
  - paragraph: "T0-6a: digits masked, focus in the field"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
  - paragraph: "T0-6b: digits shown after tapping the toggle; focus stays on the toggle, now \"Hide passcode\""
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Hide passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-7 T0 Passcode: Not a valid entry Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn''t a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge, aria-invalid=\"true\". Parts: text input error state, message with circle-x (--color-error-text, icon --color-error-strong, --type-caption-size). Announces: urgent live (role=\"alert\" slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged."':
  - paragraph: "T0-7 T0 Passcode: Not a valid entry"
  - paragraph:
    - text: "Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn't a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge,"
    - code: aria-invalid="true"
    - text: .
  - paragraph:
    - text: "Parts: text input error state, message with"
    - code: circle-x
    - text: (
    - code: "--color-error-text"
    - text: ", icon"
    - code: "--color-error-strong"
    - text: ","
    - code: "--type-caption-size"
    - text: "). Announces: urgent live ("
    - code: role="alert"
    - text: "slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]: "48291"
      - button "Show passcode"
      - alert:
        - paragraph: Enter 6 to 8 digits, numbers only.
      - status
      - button "Show orders"
- 'figure "T0-8 T0 Passcode: Checking Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width, aria-disabled=\"true\", aria-busy=\"true\", repeat taps ignored; hidden text \"Checking…\"). The field is readonly, digits stay, and it keeps its default look (it turns gray only after --loading-show-delay; patterns.md §15). Any messages already showing stay until the answer. \"Show passcode\" stays usable. Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged."':
  - paragraph: "T0-8 T0 Passcode: Checking"
  - paragraph:
    - text: "Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width,"
    - code: aria-disabled="true"
    - text: ","
    - code: aria-busy="true"
    - text: ", repeat taps ignored; hidden text \"Checking…\"). The field is"
    - code: readonly
    - text: ", digits stay, and it keeps its default look (it turns gray only after"
    - code: "--loading-show-delay"
    - text: ; patterns.md §15). Any messages already showing stay until the answer. "Show passcode" stays usable.
  - paragraph: "Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders Checking…" [disabled]
- 'figure "T0-9 T0 Passcode: Wrong passcode (tries left, then last try) Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge, aria-invalid=\"true\", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn''t right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result. Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged."':
  - paragraph: "T0-9 T0 Passcode: Wrong passcode (tries left, then last try)"
  - paragraph:
    - text: "Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge,"
    - code: aria-invalid="true"
    - text: ", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn't right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result."
  - paragraph: "Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged."
  - paragraph: "T0-9a: 3 tries left"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 3 tries left.
      - status
      - button "Show orders"
  - paragraph: "T0-9b: 1 try left"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 1 try left before a 1-minute wait.
      - status
      - button "Show orders"
- 'figure "T0-10 T0 Passcode: Locked out (started now) Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked (aria-disabled=\"true\" plus readonly, gray fill, still focusable); \"Show orders\" is blocked (aria-disabled=\"true\"). Both are described by the passcode.locked element (own id); the field also keeps the hint. \"Show passcode\" stays usable. The edge is not red and there is no aria-invalid. Parts: text input \"can''t be used\", error message, countdown \"Seconds, wait\" (role=\"timer\", --type-caption-size, --font-numeric, --color-text) as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn''t clear it. Title: unchanged."':
  - paragraph: "T0-10 T0 Passcode: Locked out (started now)"
  - paragraph:
    - text: "Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked ("
    - code: aria-disabled="true"
    - text: plus
    - code: readonly
    - text: ", gray fill, still focusable); \"Show orders\" is blocked ("
    - code: aria-disabled="true"
    - text: ). Both are described by the
    - code: passcode.locked
    - text: element (own id); the field also keeps the hint. "Show passcode" stays usable. The edge is not red and there is no
    - code: aria-invalid
    - text: .
  - paragraph:
    - text: "Parts: text input \"can't be used\", error message, countdown \"Seconds, wait\" ("
    - code: role="timer"
    - text: ","
    - code: "--type-caption-size"
    - text: ","
    - code: "--font-numeric"
    - text: ","
    - code: "--color-text"
    - text: ") as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn't clear it. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert:
        - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- 'figure "T0-11 T0 Passcode: Locked out on arrival Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty. Parts: Banner Error (circle-x), inline, no actions. Mode: Focused: tabindex=\"-1\", no role, no name; the countdown is a role=\"timer\" line inside it. The passcode.locked text has its own element and id, which the field and button list in aria-describedby; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk''s Cafe counter\"."':
  - paragraph: "T0-11 T0 Passcode: Locked out on arrival"
  - paragraph: "Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty."
  - paragraph:
    - text: "Parts: Banner Error ("
    - code: circle-x
    - text: "), inline, no actions. Mode: Focused:"
    - code: tabindex="-1"
    - text: ", no"
    - code: role
    - text: ", no name; the countdown is a"
    - code: role="timer"
    - text: line inside it. The
    - code: passcode.locked
    - text: text has its own element and id, which the field and button list in
    - code: aria-describedby
    - text: "; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 38 s.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - status
      - button "Show orders" [disabled]
- 'figure "T0-12 T0 Passcode: Lockout ended Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no aria-disabled, no readonly); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above). Parts: Banner Info (info), one line, no Close, no auto-clear. Announces: polite live, once (role=\"status\" slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner''s focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged."':
  - paragraph: "T0-12 T0 Passcode: Lockout ended"
  - paragraph:
    - text: "Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no"
    - code: aria-disabled
    - text: ", no"
    - code: readonly
    - text: ); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above).
  - paragraph:
    - text: "Parts: Banner Info ("
    - code: info
    - text: "), one line, no Close, no auto-clear. Announces: polite live, once ("
    - code: role="status"
    - text: "slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner's focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status:
        - paragraph: You can try again now.
      - button "Show orders"
- 'figure "T0-13 T0 Passcode: Connection lost during the check Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the edge stays default and there is no aria-invalid (the entry isn''t wrong). The entry is kept; \"Show orders\" is usable again. This is the longest line on the step. Parts: text input \"message, entry not at fault\" (circle-x, --color-error-text). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged."':
  - paragraph: "T0-13 T0 Passcode: Connection lost during the check"
  - paragraph:
    - text: "Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the edge stays default and there is no"
    - code: aria-invalid
    - text: (the entry isn't wrong). The entry is kept; "Show orders" is usable again. This is the longest line on the step.
  - paragraph:
    - text: "Parts: text input \"message, entry not at fault\" ("
    - code: circle-x
    - text: ","
    - code: "--color-error-text"
    - text: "). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
- 'figure "T0-14 T0 Passcode: Server failure during the check Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no aria-invalid, entry kept, \"Show orders\" usable. Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged."':
  - paragraph: "T0-14 T0 Passcode: Server failure during the check"
  - paragraph:
    - text: "Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no"
    - code: aria-invalid
    - text: ", entry kept, \"Show orders\" usable."
  - paragraph: "Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. Tap Show orders to try again.
      - status
      - button "Show orders"
- figure:
  - paragraph: "T0-17 T0 Passcode: Signed out and locked out together"
  - paragraph: "Trigger: a stored token was rejected (T0-5) and a lockout applies: the fifth wrong try while T0-5 shows, or the step opens signed out while the cafe is locked out. Shows: T0-5's banner at the top, the T0-10 inline message and countdown under the field, field and \"Show orders\" blocked, \"Show passcode\" usable. There is no Error banner: only one focused banner on the step. \"Arrived locked\" and \"lockout starts now\" are the same picture."
  - paragraph:
    - text: "Mode: T0-5 Focused. Opened already locked (drawn here): the locked text is static page content in its own element with an id (the"
    - code: role="alert"
    - text: "slot stays empty), described to the field and button; not announced live. Lockout starts on screen (fifth wrong try): the same text goes into the alert slot once, urgent live, focus in the field. Focus on arrival: the T0-5 banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the lockout text and countdown go, T0-12 appears in the status slot, focus does not move; T0-5 stays until a correct passcode. Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- 'heading "Variants: 390 px wide, 200% text, on-screen keyboard" [level=2]'
- paragraph:
  - text: Same states, same copy. At 390 px the block takes the width between the page margins (patterns.md §20). "200% text" frames multiply the token type sizes by 2 (see assumptions). Heading, body, hint, field, toggle, button and every message wrap between words and stay whole; the toggle drops under the field at the inline start before its label breaks; the longest lines (T0-5 line 3, T0-13) fit. Targets stay at least
  - code: "--target-min"
  - text: .
- figure "T0-5 Signed out, 390 px 100% text. The field and \"Show passcode\" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start.":
  - paragraph: T0-5 Signed out, 390 px
  - paragraph: 100% text. The field and "Show passcode" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start.
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-9 Wrong passcode (last try), 390 px 100% text. Focus in the empty field.":
  - paragraph: T0-9 Wrong passcode (last try), 390 px
  - paragraph: 100% text. Focus in the empty field.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 1 try left before a 1-minute wait.
      - status
      - button "Show orders"
- figure "T0-4 First use, 390 px, 200% text The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and \"Show orders\" stay at least --target-min tall.":
  - paragraph: T0-4 First use, 390 px, 200% text
  - paragraph:
    - text: The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and "Show orders" stay at least
    - code: "--target-min"
    - text: tall.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-5 Signed out, 390 px, 200% text All four lines of the banner, including the longest (line 3), wrap and stay whole.":
  - paragraph: T0-5 Signed out, 390 px, 200% text
  - paragraph: All four lines of the banner, including the longest (line 3), wrap and stay whole.
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-11 Locked out on arrival, 390 px, 200% text Error banner with the locked message and the countdown line.":
  - paragraph: T0-11 Locked out on arrival, 390 px, 200% text
  - paragraph: Error banner with the locked message and the countdown line.
  - main:
    - form "Barista passcode":
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 38 s.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - status
      - button "Show orders" [disabled]
- figure "T0-13 Connection lost, 390 px, 200% text The longest message on the step wraps between words and stays whole; the entry is kept.":
  - paragraph: T0-13 Connection lost, 390 px, 200% text
  - paragraph: The longest message on the step wraps between words and stays whole; the entry is kept.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
- 'figure "T0-17 Signed out and locked out, 390 px, 200% text Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off."':
  - paragraph: T0-17 Signed out and locked out, 390 px, 200% text
  - paragraph: "Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- heading "With the on-screen keyboard (tablet landscape, 1194 × 834)" [level=2]
- paragraph: "The keyboard takes the lower half (417 px; a numeric pad is drawn as an illustration, not part of the design). Focusing the field has scrolled the page so the whole field group down to \"Show orders\" is visible together: label, hint, field with its toggle, message and button. The heading and body have scrolled out above, as patterns.md §20 allows. Check on the real tablet and keyboard (UX a11y note 13)."
- figure "T0-9 Wrong passcode, keyboard up Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half.":
  - paragraph: T0-9 Wrong passcode, keyboard up
  - paragraph: Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482"
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 3 tries left.
      - status
      - button "Show orders"
  - img "On-screen numeric keyboard (illustration)"
- 'figure "T0-13 Connection lost, keyboard up Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible."':
  - paragraph: T0-13 Connection lost, keyboard up
  - paragraph: "Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
  - img "On-screen numeric keyboard (illustration)"
- 'heading "Reused T1 states: T0-15 and T0-16 (no new frames)" [level=2]'
- paragraph:
  - text: "T0-15, Success. No part of the passcode step is kept and there is no success message. T1's loading state shows:"
  - link "T1-1, \"Loading orders…\"":
    - /url: order-list.html#T1-1
  - text: . Focus follows the existing T0 to T1 rule (patterns.md §17); title "Orders · Kirk's Cafe counter". The tap on "Show orders" is the sound-unlock gesture;
  - link "T1-8":
    - /url: order-list.html#T1-8
  - text: is the fallback.
- paragraph:
  - text: "T0-16, Sign-in after a mid-session sign-out. Handled as a reconnect:"
  - link "T1-6":
    - /url: order-list.html#T1-6
  - text: (refreshing after reconnect), then
  - link "T1d-5":
    - /url: order-list-connection.html#T1d-5
  - text: ("Back online.") or
  - link "T1d-4":
    - /url: order-list-connection.html#T1d-4
  - text: ("Back online. Customers can order again."), as in flow 2.14 step 5.
```

```
Error: T0-9: "That passcode isn't right. 1 try left before a 1-minute wait."

expect(locator).toBeAttached() failed

Locator: locator('#T0-9 .screen').first().getByText('That passcode isn\'t right. 1 try left before a 1-minute wait.', { exact: true }).first()
Expected: attached
Timeout: 10000ms
Error: element(s) not found

Call log:
  - T0-9: "That passcode isn't right. 1 try left before a 1-minute wait." locator('#T0-9 .screen').first().getByText('That passcode isn\'t right. 1 try left before a 1-minute wait.', { exact: true }).first() with timeout 10000ms
  - waiting for locator('#T0-9 .screen').first().getByText('That passcode isn\'t right. 1 try left before a 1-minute wait.', { exact: true }).first()

```

```yaml
- paragraph: T0 Barista passcode step
- term: Feature
- definition:
  - text: order-ahead-tablet (counter tablet, landscape, browser full screen).
  - link "All screens":
    - /url: index.html
  - text: ". Start screen:"
  - link "start.html":
    - /url: start.html
  - text: .
- term: Built from
- definition:
  - code: docs/ux/order-ahead-tablet/passcode.md
  - text: and
  - code: flow.md
  - text: ", revision 2026-12-10d (states T0-2 to T0-14 and T0-17; copy section 4.1 word for word; announcement modes, focus targets and accessibility notes)."
- term: Design system
- definition:
  - text: 0.7.0 (2026-12-10). Spec
  - code: docs/design-system/features/order-ahead-tablet-passcode.md
  - text: ; patterns.md §20 "Passcode step (tablet)"; components.md §1, §2 (secret entry, "message, entry not at fault"), §9, §13 ("Seconds, wait"), §14;
  - code: data-device="tablet"
  - text: .
  - code: tokens.css
  - text: and
  - code: preview.css
  - text: are the existing copies in this folder (no value changes in 0.7.0).
- term: Preview size
- definition: 1194 × 834 px landscape (the page grows taller where the content needs it, so nothing is clipped). Variants at 390 px, at 390 px with 200% text, and with the on-screen keyboard.
- term: States
- definition: T0-2, T0-3, T0-4, T0-5, T0-6, T0-7, T0-8, T0-9, T0-10, T0-11, T0-12, T0-13, T0-14, T0-17. T0-15 and T0-16 are T1's states (see "Reused T1 states" at the end).
- term: Proposed additions
- definition: None. Every part is in design system 0.7.0.
- term: Assumptions
- definition:
  - list:
    - listitem: Sample digits are invented ("482915"). The countdown values (57 s, 38 s) are samples between 60 and 0.
    - listitem:
      - text: "\"200% text\" frames multiply the token type sizes by 2 in preview CSS ("
      - code: "--ts"
      - text: ); button height, icons and spacing keep their token values, as with real browser text zoom. Browser zoom would give the same wrapping.
    - listitem:
      - text: Every frame shows its own message slot (
      - code: role="alert"
      - text: ) and status slot (
      - code: role="status"
      - text: ) so Build sees them; on a static page a screen reader may read them at load. Real announcements follow the "Announces" notes.
    - listitem:
      - text: The focus ring is drawn with the class
      - code: is-focus
      - text: where UX says focus goes (same ring as
      - code: :focus-visible
      - text: ). T0-2 and T0-3 set no focus.
    - listitem: T0-5 line 4 ("If this tablet isn't back within 2 minutes…") is shown because UX keeps it until Build confirms question 5; drop it if Build says no.
- term: Not shown by a static page
- definition: The countdown ticking once a second from the server's time; the 300 ms delay before T0-2 and before the busy field turns gray; focus moves and title changes; the same-text-twice rule (clear the slot, set it again next frame). Notes on each frame say which apply.
- navigation "States in this file":
  - link "T0-2":
    - /url: "#T0-2"
  - link "T0-3":
    - /url: "#T0-3"
  - link "T0-4":
    - /url: "#T0-4"
  - link "T0-5":
    - /url: "#T0-5"
  - link "T0-6":
    - /url: "#T0-6"
  - link "T0-7":
    - /url: "#T0-7"
  - link "T0-8":
    - /url: "#T0-8"
  - link "T0-9":
    - /url: "#T0-9"
  - link "T0-10":
    - /url: "#T0-10"
  - link "T0-11":
    - /url: "#T0-11"
  - link "T0-12":
    - /url: "#T0-12"
  - link "T0-13":
    - /url: "#T0-13"
  - link "T0-14":
    - /url: "#T0-14"
  - link "T0-17":
    - /url: "#T0-17"
  - link "Variants":
    - /url: "#variants"
  - link "T0-15, T0-16":
    - /url: "#reused"
- 'figure "T0-2 T0 Passcode: Getting ready Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after --loading-show-delay; before that the page is empty. Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner aria-hidden). Focus: none set. Title: \"Orders · Kirk''s Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11."':
  - paragraph: "T0-2 T0 Passcode: Getting ready"
  - paragraph:
    - text: "Trigger: app opens with no stored token; the tablet asks the server whether a passcode is needed. Shows: \"Orders\" heading and the block loading indicator with \"Getting ready…\". No field, no button. The whole block appears only after"
    - code: "--loading-show-delay"
    - text: ; before that the page is empty.
  - paragraph:
    - text: "Parts: start block, loading indicator (block). Announces: nothing (mode None; spinner"
    - code: aria-hidden
    - text: "). Focus: none set. Title: \"Orders · Kirk's Cafe counter\". Next: T0-1, T0-3, T0-4 or T0-11."
  - main:
    - heading "Orders" [level=1]
    - paragraph: Getting ready…
- 'figure "T0-3 T0 Passcode: Can''t reach the server Trigger: T0-2 and the server can''t be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2''s block; the tablet retries automatically. Parts: Banner Offline with --border-width --color-border-subtle edges (it sits on the page color). Announces: polite, role=\"status\", as T1-2. Focus: none set. Title: \"Orders · Kirk''s Cafe counter\"."':
  - paragraph: "T0-3 T0 Passcode: Can't reach the server"
  - paragraph: "Trigger: T0-2 and the server can't be reached. Shows: the T1-2 Offline banner (cloud-off icon, inline loading indicator, no button), replacing T0-2's block; the tablet retries automatically."
  - paragraph:
    - text: "Parts: Banner Offline with"
    - code: "--border-width"
    - code: "--color-border-subtle"
    - text: "edges (it sits on the page color). Announces: polite,"
    - code: role="status"
    - text: ", as T1-2. Focus: none set. Title: \"Orders · Kirk's Cafe counter\"."
  - main:
    - heading "Orders" [level=1]
    - status:
      - paragraph:
        - strong: Can't load orders. The tablet is offline.
      - paragraph: Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.
- 'figure "T0-4 T0 Passcode: First use, idle Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty. Parts: start block, text input (secret entry), secondary button, primary button. Field: type=\"password\", inputmode=\"numeric\", pattern=\"[0-9]*\", enterkeyhint=\"go\", autocapitalize=\"off\", spellcheck=\"false\", autocomplete=\"current-password\", no maxlength, no paste blocking; hint linked with aria-describedby. Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk''s Cafe counter\"."':
  - paragraph: "T0-4 T0 Passcode: First use, idle"
  - paragraph: "Trigger: no stored token and the server needs a passcode. Shows: heading, body, label, hint, empty masked field with \"Show passcode\" beside it, \"Show orders\". Message slot and status slot are in the page, empty."
  - paragraph:
    - text: "Parts: start block, text input (secret entry), secondary button, primary button. Field:"
    - code: type="password"
    - text: ","
    - code: inputmode="numeric"
    - text: ","
    - code: pattern="[0-9]*"
    - text: ","
    - code: enterkeyhint="go"
    - text: ","
    - code: autocapitalize="off"
    - text: ","
    - code: spellcheck="false"
    - text: ","
    - code: autocomplete="current-password"
    - text: ", no"
    - code: maxlength
    - text: ", no paste blocking; hint linked with"
    - code: aria-describedby
    - text: ". Announces: nothing (focus reads the field). Focus: the passcode field (ring drawn). Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-5 T0 Passcode: Signed out Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4. Parts: Banner Warning (triangle-alert icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container, tabindex=\"-1\", no role, no name; the icon is aria-hidden. Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk''s Cafe counter\", set in the same step as focus."':
  - paragraph: "T0-5 T0 Passcode: Signed out"
  - paragraph: "Trigger: a stored token was rejected (at load after \"Show orders\", or on reconnect mid-session; the order list and everything else is gone). Shows: a Warning banner above the heading with four lines, then the step as T0-4."
  - paragraph:
    - text: "Parts: Banner Warning ("
    - code: triangle-alert
    - text: "icon, first line bold), inline, no actions, no Close. Mode: Focused: the banner is a plain container,"
    - code: tabindex="-1"
    - text: ", no"
    - code: role
    - text: ", no name; the icon is"
    - code: aria-hidden
    - text: ". Focus: the banner (ring drawn); next Tab reaches the field. Clears: stays until a correct passcode, through wrong entries and lockouts. Title: \"Barista passcode · Kirk's Cafe counter\", set in the same step as focus."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-6 T0 Passcode: Entering (masked, then shown) Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12''s banner and the field''s aria-invalid; any message in the slot stays. Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches type between password and text. No aria-pressed. Announces: nothing. Title: unchanged. Masked is the default every time the step appears."':
  - paragraph: "T0-6 T0 Passcode: Entering (masked, then shown)"
  - paragraph:
    - text: "Trigger: the barista types, pastes, or taps \"Show passcode\" / \"Hide passcode\". Nothing else changes while typing; no validation or error appears. Typing clears only T0-12's banner and the field's"
    - code: aria-invalid
    - text: ; any message in the slot stays.
  - paragraph:
    - text: "Parts: same field and secondary button; the toggle text switches between \"Show passcode\" and \"Hide passcode\" and the same input element switches"
    - code: type
    - text: between
    - code: password
    - text: and
    - code: text
    - text: . No
    - code: aria-pressed
    - text: ". Announces: nothing. Title: unchanged. Masked is the default every time the step appears."
  - paragraph: "T0-6a: digits masked, focus in the field"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
  - paragraph: "T0-6b: digits shown after tapping the toggle; focus stays on the toggle, now \"Hide passcode\""
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Hide passcode"
      - alert
      - status
      - button "Show orders"
- 'figure "T0-7 T0 Passcode: Not a valid entry Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn''t a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge, aria-invalid=\"true\". Parts: text input error state, message with circle-x (--color-error-text, icon --color-error-strong, --type-caption-size). Announces: urgent live (role=\"alert\" slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged."':
  - paragraph: "T0-7 T0 Passcode: Not a valid entry"
  - paragraph:
    - text: "Trigger: submit with fewer than 6 or more than 8 characters, or a character that isn't a digit (spaces ignored). Nothing is sent; not counted as a try. Shows: the error message under the field; the field keeps what was typed (5 digits here), red edge,"
    - code: aria-invalid="true"
    - text: .
  - paragraph:
    - text: "Parts: text input error state, message with"
    - code: circle-x
    - text: (
    - code: "--color-error-text"
    - text: ", icon"
    - code: "--color-error-strong"
    - text: ","
    - code: "--type-caption-size"
    - text: "). Announces: urgent live ("
    - code: role="alert"
    - text: "slot already in the page, text set after; same text twice in a row: clear the slot, set it again next frame). Focus: the field (ring drawn; moved there once the text is set if the tap was on the button). Clears: the next submit. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]: "48291"
      - button "Show passcode"
      - alert:
        - paragraph: Enter 6 to 8 digits, numbers only.
      - status
      - button "Show orders"
- 'figure "T0-8 T0 Passcode: Checking Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width, aria-disabled=\"true\", aria-busy=\"true\", repeat taps ignored; hidden text \"Checking…\"). The field is readonly, digits stay, and it keeps its default look (it turns gray only after --loading-show-delay; patterns.md §15). Any messages already showing stay until the answer. \"Show passcode\" stays usable. Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged."':
  - paragraph: "T0-8 T0 Passcode: Checking"
  - paragraph:
    - text: "Trigger: a valid entry is submitted. Shows: \"Show orders\" in its loading state (spinner, label kept, same width,"
    - code: aria-disabled="true"
    - text: ","
    - code: aria-busy="true"
    - text: ", repeat taps ignored; hidden text \"Checking…\"). The field is"
    - code: readonly
    - text: ", digits stay, and it keeps its default look (it turns gray only after"
    - code: "--loading-show-delay"
    - text: ; patterns.md §15). Any messages already showing stay until the answer. "Show passcode" stays usable.
  - paragraph: "Parts: primary button loading state, secondary button, text input. Announces: nothing (mode None; the button name is \"Show orders\" plus the hidden busy text). Focus: stays where it was. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders Checking…" [disabled]
- 'figure "T0-9 T0 Passcode: Wrong passcode (tries left, then last try) Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge, aria-invalid=\"true\", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn''t right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result. Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged."':
  - paragraph: "T0-9 T0 Passcode: Wrong passcode (tries left, then last try)"
  - paragraph:
    - text: "Trigger: the server says the entry is wrong and tries remain. Shows: the error message under the field; the field is cleared (the one exception, components.md §2), red edge,"
    - code: aria-invalid="true"
    - text: ", still masked; \"Show orders\" usable again. With 2 to 4 left: \"That passcode isn't right. {n} tries left.\" (3 shown); with 1 left, the last-try wording (second picture). The count stays through typing until the next result."
  - paragraph: "Announces: urgent live, once. Focus: the empty field (ring drawn). Under T0-5: the signed-out banner stays above; this message stays below the field. Title: unchanged."
  - paragraph: "T0-9a: 3 tries left"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 3 tries left.
      - status
      - button "Show orders"
  - paragraph: "T0-9b: 1 try left"
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 1 try left before a 1-minute wait.
      - status
      - button "Show orders"
- 'figure "T0-10 T0 Passcode: Locked out (started now) Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked (aria-disabled=\"true\" plus readonly, gray fill, still focusable); \"Show orders\" is blocked (aria-disabled=\"true\"). Both are described by the passcode.locked element (own id); the field also keeps the hint. \"Show passcode\" stays usable. The edge is not red and there is no aria-invalid. Parts: text input \"can''t be used\", error message, countdown \"Seconds, wait\" (role=\"timer\", --type-caption-size, --font-numeric, --color-text) as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn''t clear it. Title: unchanged."':
  - paragraph: "T0-10 T0 Passcode: Locked out (started now)"
  - paragraph:
    - text: "Trigger: the fifth wrong try. Shows: inline message under the field (not a banner) and, below it, the countdown line. The field is emptied and blocked ("
    - code: aria-disabled="true"
    - text: plus
    - code: readonly
    - text: ", gray fill, still focusable); \"Show orders\" is blocked ("
    - code: aria-disabled="true"
    - text: ). Both are described by the
    - code: passcode.locked
    - text: element (own id); the field also keeps the hint. "Show passcode" stays usable. The edge is not red and there is no
    - code: aria-invalid
    - text: .
  - paragraph:
    - text: "Parts: text input \"can't be used\", error message, countdown \"Seconds, wait\" ("
    - code: role="timer"
    - text: ","
    - code: "--type-caption-size"
    - text: ","
    - code: "--font-numeric"
    - text: ","
    - code: "--color-text"
    - text: ") as a sibling of the alert slot, never inside it or in any description, never announced per second. Announces: the locked message once, urgent live. Focus: the blocked field (ring drawn). Clears: when the countdown reaches 0 (T0-12). A reload doesn't clear it. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert:
        - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- 'figure "T0-11 T0 Passcode: Locked out on arrival Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty. Parts: Banner Error (circle-x), inline, no actions. Mode: Focused: tabindex=\"-1\", no role, no name; the countdown is a role=\"timer\" line inside it. The passcode.locked text has its own element and id, which the field and button list in aria-describedby; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk''s Cafe counter\"."':
  - paragraph: "T0-11 T0 Passcode: Locked out on arrival"
  - paragraph: "Trigger: the app opens or reloads and the server says this tablet is locked out. Shows: an Error banner above the heading with the locked message and, as its extra line, the countdown with the time left. Field and \"Show orders\" blocked as T0-10; \"Show passcode\" usable. The slot below the field stays empty."
  - paragraph:
    - text: "Parts: Banner Error ("
    - code: circle-x
    - text: "), inline, no actions. Mode: Focused:"
    - code: tabindex="-1"
    - text: ", no"
    - code: role
    - text: ", no name; the countdown is a"
    - code: role="timer"
    - text: line inside it. The
    - code: passcode.locked
    - text: text has its own element and id, which the field and button list in
    - code: aria-describedby
    - text: "; the countdown is not in it. Focus: the banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the banner is removed and focus moves to the now-usable field (see T0-12). Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 38 s.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - status
      - button "Show orders" [disabled]
- 'figure "T0-12 T0 Passcode: Lockout ended Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no aria-disabled, no readonly); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above). Parts: Banner Info (info), one line, no Close, no auto-clear. Announces: polite live, once (role=\"status\" slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner''s focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged."':
  - paragraph: "T0-12 T0 Passcode: Lockout ended"
  - paragraph:
    - text: "Trigger: the countdown reaches 0. Shows: the locked message, countdown and (after T0-11) the Error banner are gone; field and \"Show orders\" usable (no"
    - code: aria-disabled
    - text: ", no"
    - code: readonly
    - text: ); the status slot holds one Info banner line. Tries start again from 5. The picture is the same after T0-10, T0-11 and T0-17 (after T0-17 the signed-out banner of T0-5 stays above).
  - paragraph:
    - text: "Parts: Banner Info ("
    - code: info
    - text: "), one line, no Close, no auto-clear. Announces: polite live, once ("
    - code: role="status"
    - text: "slot), without moving focus away from the field. Focus: the passcode field (ring drawn). After T0-11 the removed banner's focus moves to the field in the same step; after T0-10 or T0-17 nothing was removed, so focus stays where it is. Clears: the first keystroke or the next submit; never on a timer. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status:
        - paragraph: You can try again now.
      - button "Show orders"
- 'figure "T0-13 T0 Passcode: Connection lost during the check Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the edge stays default and there is no aria-invalid (the entry isn''t wrong). The entry is kept; \"Show orders\" is usable again. This is the longest line on the step. Parts: text input \"message, entry not at fault\" (circle-x, --color-error-text). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged."':
  - paragraph: "T0-13 T0 Passcode: Connection lost during the check"
  - paragraph:
    - text: "Trigger: the connection drops, or no reply arrives, after the entry was sent. Shows: the message under the field in the error look, but the edge stays default and there is no"
    - code: aria-invalid
    - text: (the entry isn't wrong). The entry is kept; "Show orders" is usable again. This is the longest line on the step.
  - paragraph:
    - text: "Parts: text input \"message, entry not at fault\" ("
    - code: circle-x
    - text: ","
    - code: "--color-error-text"
    - text: "). Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
- 'figure "T0-14 T0 Passcode: Server failure during the check Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no aria-invalid, entry kept, \"Show orders\" usable. Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit''s result. Title: unchanged."':
  - paragraph: "T0-14 T0 Passcode: Server failure during the check"
  - paragraph:
    - text: "Trigger: the server answers with an error while connected. Shows: as T0-13 with the other words: default edge, no"
    - code: aria-invalid
    - text: ", entry kept, \"Show orders\" usable."
  - paragraph: "Parts: text input \"message, entry not at fault\". Announces: urgent live. Focus: the field (ring drawn). Clears: the next submit's result. Title: unchanged."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. Tap Show orders to try again.
      - status
      - button "Show orders"
- figure:
  - paragraph: "T0-17 T0 Passcode: Signed out and locked out together"
  - paragraph: "Trigger: a stored token was rejected (T0-5) and a lockout applies: the fifth wrong try while T0-5 shows, or the step opens signed out while the cafe is locked out. Shows: T0-5's banner at the top, the T0-10 inline message and countdown under the field, field and \"Show orders\" blocked, \"Show passcode\" usable. There is no Error banner: only one focused banner on the step. \"Arrived locked\" and \"lockout starts now\" are the same picture."
  - paragraph:
    - text: "Mode: T0-5 Focused. Opened already locked (drawn here): the locked text is static page content in its own element with an id (the"
    - code: role="alert"
    - text: "slot stays empty), described to the field and button; not announced live. Lockout starts on screen (fifth wrong try): the same text goes into the alert slot once, urgent live, focus in the field. Focus on arrival: the T0-5 banner (ring drawn); next Tab reaches the blocked field. Ends: at 0 the lockout text and countdown go, T0-12 appears in the status slot, focus does not move; T0-5 stays until a correct passcode. Title: \"Barista passcode · Kirk's Cafe counter\"."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- 'heading "Variants: 390 px wide, 200% text, on-screen keyboard" [level=2]'
- paragraph:
  - text: Same states, same copy. At 390 px the block takes the width between the page margins (patterns.md §20). "200% text" frames multiply the token type sizes by 2 (see assumptions). Heading, body, hint, field, toggle, button and every message wrap between words and stay whole; the toggle drops under the field at the inline start before its label breaks; the longest lines (T0-5 line 3, T0-13) fit. Targets stay at least
  - code: "--target-min"
  - text: .
- figure "T0-5 Signed out, 390 px 100% text. The field and \"Show passcode\" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start.":
  - paragraph: T0-5 Signed out, 390 px
  - paragraph: 100% text. The field and "Show passcode" share a wrapping row; when they don't fit side by side the toggle drops under the field at the inline start.
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-9 Wrong passcode (last try), 390 px 100% text. Focus in the empty field.":
  - paragraph: T0-9 Wrong passcode (last try), 390 px
  - paragraph: 100% text. Focus in the empty field.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [invalid]
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 1 try left before a 1-minute wait.
      - status
      - button "Show orders"
- figure "T0-4 First use, 390 px, 200% text The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and \"Show orders\" stay at least --target-min tall.":
  - paragraph: T0-4 First use, 390 px, 200% text
  - paragraph:
    - text: The toggle sits under the field at the inline start; nothing is cut off; the field, toggle and "Show orders" stay at least
    - code: "--target-min"
    - text: tall.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-5 Signed out, 390 px, 200% text All four lines of the banner, including the longest (line 3), wrap and stay whole.":
  - paragraph: T0-5 Signed out, 390 px, 200% text
  - paragraph: All four lines of the banner, including the longest (line 3), wrap and stay whole.
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode"
      - button "Show passcode"
      - alert
      - status
      - button "Show orders"
- figure "T0-11 Locked out on arrival, 390 px, 200% text Error banner with the locked message and the countdown line.":
  - paragraph: T0-11 Locked out on arrival, 390 px, 200% text
  - paragraph: Error banner with the locked message and the countdown line.
  - main:
    - form "Barista passcode":
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 38 s.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - status
      - button "Show orders" [disabled]
- figure "T0-13 Connection lost, 390 px, 200% text The longest message on the step wraps between words and stays whole; the entry is kept.":
  - paragraph: T0-13 Connection lost, 390 px, 200% text
  - paragraph: The longest message on the step wraps between words and stays whole; the entry is kept.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
- 'figure "T0-17 Signed out and locked out, 390 px, 200% text Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off."':
  - paragraph: T0-17 Signed out and locked out, 390 px, 200% text
  - paragraph: "Worst case for height: banner, field, lockout message, countdown, blocked button. The page scrolls; nothing is cut off."
  - main:
    - form "Barista passcode":
      - paragraph:
        - strong: You've been signed out.
      - paragraph: This tablet needs the passcode again. Enter it to continue.
      - paragraph: Anything you tapped just before this may not have gone through. Check the list once you're back in.
      - paragraph: If this tablet isn't back within 2 minutes, customers can't order ahead.
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode" [disabled]
      - button "Show passcode"
      - alert
      - paragraph: Too many wrong tries. Wait 1 minute, then try again.
      - paragraph:
        - timer: Try again in 57 s.
      - status
      - button "Show orders" [disabled]
- heading "With the on-screen keyboard (tablet landscape, 1194 × 834)" [level=2]
- paragraph: "The keyboard takes the lower half (417 px; a numeric pad is drawn as an illustration, not part of the design). Focusing the field has scrolled the page so the whole field group down to \"Show orders\" is visible together: label, hint, field with its toggle, message and button. The heading and body have scrolled out above, as patterns.md §20 allows. Check on the real tablet and keyboard (UX a11y note 13)."
- figure "T0-9 Wrong passcode, keyboard up Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half.":
  - paragraph: T0-9 Wrong passcode, keyboard up
  - paragraph: Three digits typed again after the wrong try; the tries-left message stays. Field, hint, message and button all visible with room to spare in the upper half.
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482"
      - button "Show passcode"
      - alert:
        - paragraph: That passcode isn't right. 3 tries left.
      - status
      - button "Show orders"
  - img "On-screen numeric keyboard (illustration)"
- 'figure "T0-13 Connection lost, keyboard up Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible."':
  - paragraph: T0-13 Connection lost, keyboard up
  - paragraph: "Longest message (three lines at this width) with the entry kept and the keyboard up: field, message and \"Show orders\" still all visible."
  - main:
    - form "Barista passcode":
      - heading "Barista passcode" [level=1]
      - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - text: Passcode
      - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
      - textbox "Passcode": "482915"
      - button "Show passcode"
      - alert:
        - paragraph: Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again.
      - status
      - button "Show orders"
  - img "On-screen numeric keyboard (illustration)"
- 'heading "Reused T1 states: T0-15 and T0-16 (no new frames)" [level=2]'
- paragraph:
  - text: "T0-15, Success. No part of the passcode step is kept and there is no success message. T1's loading state shows:"
  - link "T1-1, \"Loading orders…\"":
    - /url: order-list.html#T1-1
  - text: . Focus follows the existing T0 to T1 rule (patterns.md §17); title "Orders · Kirk's Cafe counter". The tap on "Show orders" is the sound-unlock gesture;
  - link "T1-8":
    - /url: order-list.html#T1-8
  - text: is the fallback.
- paragraph:
  - text: "T0-16, Sign-in after a mid-session sign-out. Handled as a reconnect:"
  - link "T1-6":
    - /url: order-list.html#T1-6
  - text: (refreshing after reconnect), then
  - link "T1d-5":
    - /url: order-list-connection.html#T1d-5
  - text: ("Back online.") or
  - link "T1d-4":
    - /url: order-list-connection.html#T1d-4
  - text: ("Back online. Customers can order again."), as in flow 2.14 step 5.
```

# Test source

```ts
  83  |   input: null | {
  84  |     type: string; value: string; readonly: boolean; ariaDisabled: string | null; ariaInvalid: string | null;
  85  |     inputmode: string | null; pattern: string | null; enterkeyhint: string | null; autocomplete: string | null;
  86  |     autocapitalize: string | null; spellcheck: string | null; maxlength: string | null;
  87  |     labelText: string | null; describedByTexts: string[]; describedByMissing: string[]; describedByHasTimer: boolean;
  88  |   };
  89  |   toggle: null | { text: string; ariaDisabled: string | null; ariaPressed: string | null };
  90  |   submit: null | { ariaDisabled: string | null; ariaBusy: string | null; text: string; describedByTexts: string[] };
  91  |   banners: { cls: string; tabindex: string | null; role: string | null; ariaLabel: string | null; ariaLive: string | null; text: string; hasFocusClass: boolean }[];
  92  |   timers: { text: string; insideAlert: boolean; insideBanner: boolean }[];
  93  |   ariaPressedCount: number;
  94  |   copyNeeded: boolean;
  95  | }
  96  | 
  97  | async function facts(page: Page, id: string, index = 0): Promise<ScreenFacts> {
  98  |   return screens(page, id)
  99  |     .nth(index)
  100 |     .evaluate((root: Element) => {
  101 |       const txt = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  102 |       const byIds = (ids: string | null) =>
  103 |         (ids ?? '').split(/\s+/).filter(Boolean).map((i) => ({ i, el: document.getElementById(i) }));
  104 |       const input = root.querySelector('input.pc__input') as HTMLInputElement | null;
  105 |       const labelEl = input ? root.querySelector(`label[for="${input.id}"]`) : null;
  106 |       const buttons = [...root.querySelectorAll('button')];
  107 |       const toggle = buttons.find((b) => /passcode$/i.test(txt(b)) && /^(Show|Hide) passcode$/.test(txt(b))) ?? null;
  108 |       const submit = buttons.find((b) => b.getAttribute('type') === 'submit') ?? null;
  109 |       const refs = byIds(input?.getAttribute('aria-describedby') ?? null);
  110 |       return {
  111 |         h1: [...root.querySelectorAll('h1')].map(txt),
  112 |         alerts: [...root.querySelectorAll('[role=alert]')].map((a) => ({ text: txt(a), ownsTimer: !!a.querySelector('[role=timer]') })),
  113 |         statuses: [...root.querySelectorAll('[role=status]')].map(txt),
  114 |         input: input && {
  115 |           type: input.type, value: input.getAttribute('value') ?? '', readonly: input.hasAttribute('readonly'),
  116 |           ariaDisabled: input.getAttribute('aria-disabled'), ariaInvalid: input.getAttribute('aria-invalid'),
  117 |           inputmode: input.getAttribute('inputmode'), pattern: input.getAttribute('pattern'),
  118 |           enterkeyhint: input.getAttribute('enterkeyhint'), autocomplete: input.getAttribute('autocomplete'),
  119 |           autocapitalize: input.getAttribute('autocapitalize'), spellcheck: input.getAttribute('spellcheck'),
  120 |           maxlength: input.getAttribute('maxlength'), labelText: labelEl ? txt(labelEl) : null,
  121 |           describedByTexts: refs.map((r) => txt(r.el)),
  122 |           describedByMissing: refs.filter((r) => !r.el).map((r) => r.i),
  123 |           describedByHasTimer: refs.some((r) => r.el?.querySelector('[role=timer]') || r.el?.closest('[role=timer]')),
  124 |         },
  125 |         toggle: toggle && { text: txt(toggle), ariaDisabled: toggle.getAttribute('aria-disabled'), ariaPressed: toggle.getAttribute('aria-pressed') },
  126 |         submit: submit && {
  127 |           ariaDisabled: submit.getAttribute('aria-disabled'), ariaBusy: submit.getAttribute('aria-busy'), text: txt(submit),
  128 |           describedByTexts: byIds(submit.getAttribute('aria-describedby')).map((r) => txt(r.el)),
  129 |         },
  130 |         banners: [...root.querySelectorAll('.banner')].map((b) => ({
  131 |           cls: b.className, tabindex: b.getAttribute('tabindex'), role: b.getAttribute('role'), ariaLabel: b.getAttribute('aria-label'),
  132 |           ariaLive: b.getAttribute('aria-live'), text: txt(b), hasFocusClass: b.classList.contains('is-focus'),
  133 |         })),
  134 |         timers: [...root.querySelectorAll('[role=timer]')].map((t) => ({
  135 |           text: txt(t), insideAlert: !!t.closest('[role=alert]'), insideBanner: !!t.closest('.banner'),
  136 |         })),
  137 |         ariaPressedCount: root.querySelectorAll('[aria-pressed]').length,
  138 |         copyNeeded: /\[COPY NEEDED/.test(root.textContent ?? ''),
  139 |       };
  140 |     });
  141 | }
  142 | 
  143 | test.describe('Passcode step (design)', () => {
  144 |   test('every frame T0-2 to T0-14 and T0-17, the 390 px / 200% variants and the keyboard frames are present', async ({ page }) => {
  145 |     const external = await trackExternalRequests(page);
  146 |     await page.goto(URL);
  147 |     for (const id of ALL_FRAMES) {
  148 |       await expect.soft(page.locator(`figure#${id}`), `frame ${id}`).toHaveCount(1);
  149 |       await expect.soft(screens(page, id).first(), `frame ${id} has a screen`).toBeVisible();
  150 |     }
  151 |     for (const id of TABLET_FRAMES) {
  152 |       await expect.soft(page.locator(`figure#${id} .frame-id`).first(), `frame ${id} is labelled`).toHaveText(id);
  153 |     }
  154 |     // T0-15 and T0-16 are T1's states: the sheet says so and links them.
  155 |     await expect.soft(page.locator('#reused a[href="order-list.html#T1-1"], a[href="order-list.html#T1-1"]').first()).toHaveCount(1);
  156 |     expect(external, 'the design loads nothing from the network').toEqual([]);
  157 |   });
  158 | 
  159 |   test('page basics: lang, title, header (feature, source, design system version, assumptions) and no copy placeholders', async ({ page }) => {
  160 |     await page.goto(URL);
  161 |     expect.soft(await page.evaluate(() => document.documentElement.lang), '<html lang>').toBe('en-US');
  162 |     await expect.soft(page, 'page title').toHaveTitle(/Passcode/);
  163 |     const head = await page.locator('.doc-head').innerText();
  164 |     expect.soft(head, 'feature').toMatch(/Feature/);
  165 |     expect.soft(head, 'built from the UX doc').toMatch(/passcode\.md/);
  166 |     expect.soft(head, 'design system version').toMatch(/0\.7\.0/);
  167 |     expect.soft(head, 'assumptions').toMatch(/Assumptions/);
  168 |     expect.soft(await page.evaluate(() => /\[COPY NEEDED/.test(document.body.textContent ?? '')), 'no [COPY NEEDED] placeholder').toBe(false);
  169 |     const stylesheets = await page.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')));
  170 |     expect.soft(stylesheets.every((h) => h && !/^(https?:)?\/\//.test(h)), `stylesheets are local: ${stylesheets.join(', ')}`).toBe(true);
  171 |     expect.soft(await page.locator('script[src]').count(), 'no external scripts').toBe(0);
  172 |   });
  173 | 
  174 |   test('index.html links the passcode screen', async ({ page }) => {
  175 |     await page.goto(designUrl(FEATURE, 'index'));
  176 |     await expect(page.locator('a[href^="passcode.html"]').first()).toBeAttached();
  177 |   });
  178 | 
  179 |   test('copy deck text is shown word for word in each frame (passcode.md 4.1)', async ({ page }) => {
  180 |     await page.goto(URL);
  181 |     for (const [id, strings] of Object.entries(FRAMES)) {
  182 |       for (const s of strings) {
> 183 |         await expect.soft(screens(page, id).first().getByText(s, { exact: true }).first(), `${id}: "${s}"`).toBeAttached();
      |                                                                                                             ^ Error: T0-9: "That passcode isn't right. 1 try left before a 1-minute wait."
  184 |       }
  185 |     }
  186 |     // Variants repeat the same words.
  187 |     for (const id of VARIANTS) {
  188 |       for (const s of [HEADING, BODY, HINT, 'Passcode', 'Show orders', 'Show passcode']) {
  189 |         await expect.soft(screens(page, id).first().getByText(s, { exact: true }).first(), `${id}: "${s}"`).toBeAttached();
  190 |       }
  191 |     }
  192 |     // No word from the "words not to use" list (passcode.md 4.1) in any frame's own text.
  193 |     for (const id of ALL_FRAMES) {
  194 |       const t = await screens(page, id).first().innerText();
  195 |       expect.soft(t, `${id}: no PIN / password / token / log in`).not.toMatch(/\b(PIN|password|token|log ?in|log ?out|login|authenticate|incorrect|invalid|unlock)\b/i);
  196 |       expect.soft(t, `${id}: no "carry on" (US English)`).not.toMatch(/carry on/i);
  197 |     }
  198 |     // T0-8: the busy text is screen-reader text on the button.
  199 |     await expect.soft(page.locator('#T0-8 .sr-only'), 'T0-8 hidden busy text').toHaveText('Checking…');
  200 |   });
  201 | 
  202 |   test('field, labels, hints and attributes follow accessibility notes 1 to 6 on every frame with a field', async ({ page }) => {
  203 |     await page.goto(URL);
  204 |     for (const id of ALL_FRAMES.filter((i) => !['T0-2', 'T0-3'].includes(i))) {
  205 |       const count = await screens(page, id).count();
  206 |       for (let n = 0; n < count; n++) {
  207 |         const f = await facts(page, id, n);
  208 |         const where = `${id}[${n}]`;
  209 |         expect.soft(f.h1, `${where}: one h1 "Barista passcode"`).toEqual([HEADING]);
  210 |         const i = f.input!;
  211 |         expect.soft(i, `${where}: has the passcode field`).not.toBeNull();
  212 |         if (!i) continue;
  213 |         expect.soft(['password', 'text'], `${where}: type`).toContain(i.type);
  214 |         expect.soft(i.inputmode, `${where}: inputmode`).toBe('numeric');
  215 |         expect.soft(i.pattern, `${where}: pattern`).toBe('[0-9]*');
  216 |         expect.soft(i.enterkeyhint, `${where}: enterkeyhint`).toBe('go');
  217 |         expect.soft(i.autocomplete, `${where}: autocomplete current-password`).toBe('current-password');
  218 |         expect.soft(i.autocapitalize, `${where}: autocapitalize`).toBe('off');
  219 |         expect.soft(i.spellcheck, `${where}: spellcheck`).toBe('false');
  220 |         expect.soft(i.maxlength, `${where}: no maxlength (a long paste must not be cut)`).toBeNull();
  221 |         expect.soft(i.labelText, `${where}: visible label tied to the field`).toBe('Passcode');
  222 |         expect.soft(i.describedByMissing, `${where}: aria-describedby ids exist`).toEqual([]);
  223 |         expect.soft(i.describedByTexts.join(' | '), `${where}: hint is in the description`).toContain(HINT);
  224 |         expect.soft(i.describedByHasTimer, `${where}: the countdown is not in the field's description`).toBe(false);
  225 |         expect.soft(f.ariaPressedCount, `${where}: no aria-pressed on the toggle`).toBe(0);
  226 |         expect.soft(f.toggle?.ariaDisabled ?? null, `${where}: Show/Hide passcode is never blocked`).toBeNull();
  227 |         expect.soft(f.timers.filter((t) => t.insideAlert), `${where}: countdown is not inside a role=alert slot`).toEqual([]);
  228 |       }
  229 |     }
  230 |   });
  231 | 
  232 |   test('state facts: invalid, busy, wrong, lockouts, success of lockout, offline, failure (passcode.md section 3 and 5)', async ({ page }) => {
  233 |     await page.goto(URL);
  234 |     const slot = (f: ScreenFacts) => f.alerts.map((a) => a.text).join('');
  235 | 
  236 |     // T0-4: empty alert and status slots, field empty.
  237 |     let f = await facts(page, 'T0-4');
  238 |     expect.soft(slot(f), 'T0-4 alert slot empty').toBe('');
  239 |     expect.soft(f.statuses.join(''), 'T0-4 status slot empty').toBe('');
  240 |     expect.soft(f.input!.value, 'T0-4 field empty').toBe('');
  241 |     expect.soft(f.banners, 'T0-4 no banner').toEqual([]);
  242 | 
  243 |     // T0-5: focused plain container, no role, no name, four lines.
  244 |     f = await facts(page, 'T0-5');
  245 |     expect.soft(f.banners.length, 'T0-5 one banner').toBe(1);
  246 |     expect.soft(f.banners[0]?.tabindex, 'T0-5 banner tabindex -1').toBe('-1');
  247 |     expect.soft(f.banners[0]?.role, 'T0-5 banner has no role').toBeNull();
  248 |     expect.soft(f.banners[0]?.ariaLabel, 'T0-5 banner has no accessible name').toBeNull();
  249 |     expect.soft(f.banners[0]?.ariaLive, 'T0-5 banner is not a live region').toBeNull();
  250 |     expect.soft(f.banners[0]?.text, 'T0-5 four lines in order').toBe(SIGNED_OUT.join(' '));
  251 |     expect.soft(slot(f), 'T0-5 alert slot empty').toBe('');
  252 | 
  253 |     // T0-7: invalid entry kept, aria-invalid, message in the alert slot.
  254 |     f = await facts(page, 'T0-7');
  255 |     expect.soft(slot(f), 'T0-7 message in alert slot').toBe('Enter 6 to 8 digits, numbers only.');
  256 |     expect.soft(f.input!.ariaInvalid, 'T0-7 aria-invalid').toBe('true');
  257 |     expect.soft(f.input!.value.length, 'T0-7 the entry is kept (5 digits)').toBe(5);
  258 |     expect.soft(f.input!.describedByTexts.join(' '), 'T0-7 message is in the description').toContain('Enter 6 to 8 digits');
  259 | 
  260 |     // T0-8: busy submit, readonly field, toggle usable.
  261 |     f = await facts(page, 'T0-8');
  262 |     expect.soft(f.submit!.ariaDisabled, 'T0-8 submit aria-disabled').toBe('true');
  263 |     expect.soft(f.submit!.ariaBusy, 'T0-8 submit aria-busy').toBe('true');
  264 |     expect.soft(f.submit!.text, 'T0-8 submit name carries the busy text').toContain('Checking…');
  265 |     expect.soft(f.input!.readonly, 'T0-8 field readonly').toBe(true);
  266 |     expect.soft(f.input!.value, 'T0-8 digits stay').not.toBe('');
  267 |     expect.soft(f.toggle!.ariaDisabled, 'T0-8 toggle usable').toBeNull();
  268 |     expect.soft(slot(f), 'T0-8 nothing announced').toBe('');
  269 | 
  270 |     // T0-9: field cleared, aria-invalid, message under the field (two pictures).
  271 |     for (const [n, text] of [[0, "That passcode isn't right. 3 tries left."], [1, "That passcode isn't right. 1 try left before a 1-minute wait."]] as const) {
  272 |       f = await facts(page, 'T0-9', n);
  273 |       expect.soft(slot(f), `T0-9[${n}] message`).toBe(text);
  274 |       expect.soft(f.input!.value, `T0-9[${n}] field cleared`).toBe('');
  275 |       expect.soft(f.input!.ariaInvalid, `T0-9[${n}] aria-invalid`).toBe('true');
  276 |       expect.soft(f.input!.type, `T0-9[${n}] still masked`).toBe('password');
  277 |     }
  278 | 
  279 |     // T0-10: blocked, not invalid, locked text in the alert (urgent, once), timer sibling.
  280 |     f = await facts(page, 'T0-10');
  281 |     expect.soft(slot(f), 'T0-10 locked message in alert').toBe(LOCKED);
  282 |     expect.soft(f.input!.ariaDisabled, 'T0-10 field aria-disabled').toBe('true');
  283 |     expect.soft(f.input!.readonly, 'T0-10 field readonly').toBe(true);
```