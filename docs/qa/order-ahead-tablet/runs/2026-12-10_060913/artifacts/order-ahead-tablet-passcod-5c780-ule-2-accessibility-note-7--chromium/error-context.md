# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-10 and T0-11: a tap (or Enter) on the blocked "Show orders" changes nothing; the lockout message, countdown and blocked controls stay until the countdown ends (passcode.md 3.1 rule 2, accessibility note 7)
- Location: order-ahead-tablet/passcode.spec.ts:299:3

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - main [ref=e3]:
    - form "Barista passcode" [ref=e5]:
      - generic [ref=e6]:
        - heading "Barista passcode" [level=1] [ref=e7]
        - paragraph [ref=e8]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - generic [ref=e9]:
        - generic [ref=e10]:
          - generic [ref=e11]: Passcode
          - paragraph [ref=e12]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
          - generic [ref=e13]:
            - textbox "Passcode" [disabled] [active] [ref=e14]
            - button "Show passcode" [ref=e15]
          - alert [ref=e18]:
            - paragraph [ref=e19]:
              - generic [ref=e24]: Too many wrong tries. Wait 1 minute, then try again.
          - paragraph [ref=e25]:
            - timer [ref=e26]: Try again in 2 s.
        - status
      - button "Show orders" [disabled] [ref=e27]
  - status
```