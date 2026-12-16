> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 12. Attention and acknowledgement (tablet)

**Uses:** [order card](../components/07-order-card.md#7-order-card) attention states and cue tag, item row "changed" state, [button](../components/01-button.md#1-button) secondary "Got it" and secondary changes summary, [live region](../components/12-live-region.md#12-live-region).

| Cue (exact text) | Events (tablet flow §2.5) | Card state | Clears |
| --- | --- | --- | --- |
| "Just in" | C1; arrivals while offline; orders created before a pause | Attention: new (info edge, `sparkles` tag) | First touch of that order |
| "Time to start" | S8 (with "Start by {time}") | Attention: new (info edge, `alarm-clock` tag) | First touch of that order |
| "Check this order" | C3, C5, C6, S1, last item refunded; the same while offline | Attention: change (amber edge and fill, `eye` tag, changed items marked) | "Got it" accepted by the server |

- **Changes summary (T1b):** a secondary [button](../components/01-button.md#1-button) with the `eye` icon in the T1 header, label "1 order to check" / "{count} orders to check" (counts orders, each once; tablet flow 2026-12-05a); hidden at 0; counts orders in collapsed Later today too; tap goes to and opens the next marked order.
- **Got it:** secondary, one per card, clears every change marked at that moment; "Updating…" while loading; blocked offline.
- No alert, cue or attention state for Running late, Pickup overdue, the closing sweep, ordering hours, or items the barista made Unavailable.
- Sound is never the only cue, and visual cues work with sound off. Nothing flashes more than three times a second.

### 12.1 Order sounds (tablet; placeholder until the rebrand, 0.6.0)

> **Placeholder.** Neutral tones generated in code with the Web Audio API: no audio files, no new dependency. The 0.8.0 brand work did not draw new sounds, so they stay as they are until someone designs brand sounds (or UX asks for different ones); keep the rules under the table.

The tablet flow (§2.5 rules 3 and 4) asks for **two distinct sounds**: one for **arrival and start-by** (the "new" cues "Just in" and "Time to start"), played once; one for **changes to check** ("Check this order"), played when the change arrives and again **every 60 seconds** while any change waits for "Got it". Arrival and start-by share one sound on purpose (the flow's rule); their cue text tells them apart.

| | Sound A, "new order" | Sound B, "check this order" |
| --- | --- | --- |
| Plays for | Arrival and start-by (once per event) | A change to check, and the 60-second reminder |
| Notes | **Two** notes, **rising**: 660 Hz for 180 ms, then 990 Hz for 280 ms, 20 ms apart | **Three** notes, **falling**: 880 Hz for 160 ms, 660 Hz for 160 ms, 440 Hz for 300 ms, 30 ms apart |
| Waveform | Sine (soft, bell-like) | Triangle (fuller, a little buzzy) |
| Total length | about 0.5 s | about 0.7 s |
| Peak level | gain 0.4 (about −8 dBFS) | gain 0.3 (about −10 dBFS; the triangle has more harmonics, so it sounds about as loud as A) |
| Envelope per note | Rise to the peak in 15 ms, then an exponential fall to silence by the note's end (no click at either end) | Same |

**How a barista tells them apart without looking:** three differences at once, so any one is enough: the number of notes (two or three), the direction (up or down), and the tone (smooth or buzzy). All notes are between 440 and 990 Hz: under the range age-related hearing loss affects first (above about 2 kHz), and clear of most of an espresso machine's hiss.

**Rules**
- **Never overlap and never stack.** Several events of the same kind in one update play that sound once. If both sounds are due together, play B, then A 250 ms after B ends. The reminder (B) is skipped if B has just played for a new change within the last 60 seconds; the 60-second timer restarts from the last B.
- **No sound** when nothing is new: restoring cues after a reload, Running late, Pickup overdue, the closing sweep, ordering hours, or the barista's own Mark unavailable (tablet flow §2.5 rules 7 and 8).
- **Sound off** ("Order sounds are off.", T1-8) plays nothing; the visual cues and the live region carry everything.
- **Volume.** The app plays at the fixed peak levels above and never changes the tablet's own volume; it has no volume control (none in the flow). The café sets the tablet's volume once at setup so Sound B is clearly heard over a running espresso machine from the far end of the counter, about 3 m. Don't turn the app's gain above the levels above: louder tones clip and sound harsh.
- **Accessibility.** Each sound is under 1 second, so WCAG 1.4.2 (audio that plays for more than 3 seconds) does not apply; nothing loops. The visual cue and the announcement come with every sound (tablet flow §2.5 rules 1 and 5).
- **Not tokens.** These are audio values with no CSS use, so they live here and in Build's sound module (as the app icon file specs live in §19), not in `tokens.css`.

---
