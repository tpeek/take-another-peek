# Accessibility plan for Take Another Peek

Our goal is [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) across every design, the gallery, shared navigation and the pages available without JavaScript. Visitors should be able to read Tyler’s profile, explore his work, reach his links and change designs using their preferred input and reading tools.

The [initial audit](ACCESSIBILITY.md) records the first 34 automated scans and the issues found during review. The scans found no automatic violations after fixes. The follow-up review covers sampled contrast and VoiceOver. Broader device testing continues. Keep dated results separate from this plan.

**Initial review complete, December 16, 2026.** The [review and criterion matrix](ACCESSIBILITY-REVIEW.md) record 41 passes within scope and 14 exclusions. [Platform follow-up](#3-verify-on-other-platforms) remains open. The [design PR checklist](#5-keep-new-themes-accessible) applies each time a design changes.

## 1. Start on the Mac

Use a pinned URL for each design so a reload keeps the test reproducible. Also test the unpinned homepage. Record the commit and browser version before starting.

- [x] Run the [automated checks](CONTRIBUTING.md#accessibility) and group incomplete results. All 47 entries in the expanded run concerned contrast.
- [x] Sample text and control colors in the [contrast review](ACCESSIBILITY-REVIEW.md#contrast-samples) across motion and interaction states.
- [x] Check keyboard traversal, widget activation and exit using Tab, Shift+Tab, Enter, Space, Escape and arrow keys. See the [keyboard results](ACCESSIBILITY-REVIEW.md#keyboard-activation-and-semantics).
- [x] Check visible focus changes on each background, including both Alaska skies and the dark Playground card.
- [x] Test horizontal reflow at real 200% and 400% browser zoom from 1280 CSS pixels in Chromium.
- [x] Check text spacing, internal control clipping and exposed keyboard focus at both zoom levels.
- [x] Repeat the [font-size measurements](ACCESSIBILITY-REVIEW.md#reflow-and-interaction-follow-up) for inline labels and other starting widths.
- [x] Review [rendered motion samples](ACCESSIBILITY-REVIEW.md#rendered-motion-review) and animation timings.
- [x] Test focus at short viewport heights and [recheck Playground](ACCESSIBILITY-REVIEW.md#short-viewport-focus).
- [x] Check selection, pin state, hover and keyboard focus with increased contrast and forced colors. Change motion preferences during playback.
- [x] Listen to [Safari navigation and live updates](ACCESSIBILITY-REVIEW.md#third-safari-session), including invalid input and failed requests.
- [x] Exercise [touch controls](ACCESSIBILITY-REVIEW.md#touch-and-contrast-checks) in mobile browser emulation.
- [x] Disable JavaScript in Chromium, Firefox and WebKit. Check that the profile, design links, LinkedIn and cycling journal remain available.
- [x] Verify [VoiceOver rotor navigation](ACCESSIBILITY-REVIEW.md#gallery-rotor-verification) in Safari for Headings, Landmarks and Links.
- [x] Hear all eight [static gallery descriptions](ACCESSIBILITY-REVIEW.md#static-gallery-listening-test) in VoiceOver and verify each destination.

## 2. Exercise complete visitor journeys

| Surface | Task and expected result |
| --- | --- |
| Shared navigation | Skip to content, shuffle, pin, reload, unpin and return from Gallery with Back. The design and pin state are clear. Focus lands in the intended content. |
| Gallery | Switch between List and Grid. Each design has one usable link. Decorative previews stay out of the reading and tab order. |
| Ride | Pause, scrub, replay and refresh the journal quote. The mileage has units. Automatic playback does not flood the screen reader with updates. |
| Terminal | Interrupt the introduction, run help, try an unknown command, clear and start again. The input remains reachable and each response is understandable. |
| Editorial | Navigate by headings and read across the column changes. The reading order still makes sense in a single column. |
| Swiss | Expand and collapse every section. The section name and expanded state are announced, and collapsed links are skipped. |
| Playground | Change content, font, accent, radius and dark mode. Move and reset the card with keys and taps. The card stays reachable and swiping text scrolls the page. |
| Seattle | Pause the scenery and change chapters. The selected chapter and its content are clear without seeing the ferry. Reduced motion removes animated travel. |
| Running | Pause and resume the runner. Select a day with Space, verify the date and steps, then select it again to restore the weekly total. Expand the profile and step history. Listen for changes during loading and failure. |
| Alaska | Use the arrow keys to switch between Northern lights and Midnight sun. Verify the checked label, pause the scenery and navigate the expanded profile. Check header focus against both skies. |
| Hiking | Choose a trail stop. Focus lands on that section’s heading and the stop is announced as current. The map artwork and elevation strip stay quiet while scrolling. On a phone, moving back to the stops shows the whole map again. Reduced motion moves the hiker from stop to stop only. |
| Board Game | Roll the die. The number, the tile and the count of explored tiles are announced once and focus stays on the button. Pick a tile and confirm it is announced as current and explored. Explore all seven and confirm the new tile is announced, the button offers it and it follows the others in tab order. The card follows the board in reading order. On a phone, the roll button stays in reach without covering focused links. Reduced motion removes the tumble and the hop. |
| Drum Machine | Play and stop the beat. Nothing sounds before a button is pressed. Reach the grid with one Tab, move with the arrow keys and confirm each step announces its track, number and pressed state. Load each beat and listen for one announcement. Let the Peek beat play for four bars and listen for Change every 4 bars turning on. Confirm the changes themselves stay quiet, and that editing a step turns it off again. Copy a link and confirm the result is announced. When the clipboard is blocked, focus lands on the link instead. Playback stays quiet for the screen reader. On a phone, Stop stays in reach while reading. |
| Eye Exam | Move the focus dial with the arrow keys. Each press announces one section and its line. Choose a line and confirm it is announced as current, then find its text in the focused section. Put on the glasses and confirm every line is sharp. Reduced motion changes lines without a focus pull. Increased contrast and forced colors remove all blur. |
| Kaleidoscope | Open and close sections. The name and expanded state are announced and the pattern stays quiet. Turn it with both buttons, then open and close every section at once and confirm the button’s name changes. On a phone, dragging across the pattern turns it and swiping up or down still scrolls the page. The whole pattern shrinks to stay in view while reading. Reduced motion changes the pattern without a spin and keeps its lower part in view at full size. |

### First VoiceOver session

See the [third Safari session](ACCESSIBILITY-REVIEW.md#third-safari-session) for repeated help, weekly totals, failed loads, validation, quotes and chapter changes. The [static gallery listening test](ACCESSIBILITY-REVIEW.md#static-gallery-listening-test) covered the descriptions. Repeat the rotor check in step 1 when gallery structure changes. Allow time for group hints to finish before activating controls.

1. Open [the gallery](https://tylerpeek.com/gallery/) in Safari. Use Command+F5 to start VoiceOver and Control+Option+U to open the rotor. In the [VoiceOver rotor](https://support.apple.com/guide/voiceover/voiceover-rotor-mchlp2719/mac), use Left and Right to choose Headings, Landmarks or Links. Use Up and Down to choose an item and Return to jump to it. Reopen the rotor for each category. Listen for the Design Gallery heading, the main landmark and a named design link. Record where the cursor lands.
2. Choose Grid. Expect one link per design with no nested preview content. Open Terminal, interrupt typing, enter `help` and `clear`, and confirm you can find the input again.
3. Return to Gallery, open Running and select a day. Record the exact speech for the count, date and selection. Check that automatic animation updates stay quiet.
4. Record the outcome using the fields in section 4. Continue through the other journeys before closing the screen reader review.

## 3. Verify on other platforms

The following checks remain pending. Repeat the relevant journeys when the reader or device is available. Browser emulation can help reproduce layout problems but cannot verify speech or physical gestures.

| Platform | Browser and input | Priority checks |
| --- | --- | --- |
| macOS | Safari with VoiceOver | Complete the remaining listening journeys in section 2 |
| Windows | Firefox with NVDA | Browse and forms modes, keyboard operation, Windows contrast themes |
| iPhone | Safari with VoiceOver | Swipe order, touch exploration, large text, rotation and focus with the keyboard open |
| Android | Chrome with TalkBack | Activation, scrolling, sliders, announcements and focus with the keyboard open |

- [ ] Test switch navigation on a supported device, including alternatives to dragging.
- [ ] Invite people who use assistive technology to try the journeys. Record obstacles and retest fixes with them when possible.

## 4. Track evidence and close gaps

Use the [55-criterion matrix](ACCESSIBILITY-REVIEW.md#wcag-22-tracking-matrix) for current coverage. Add a dated review for each subsequent pass and link back to the relevant criteria. Revisit exclusions when content or interactions change.

For each result, record the date, commit, design and state, platform and versions, steps, expected and observed behavior, status and evidence link. Use **Pending**, **Pass**, **Fail** or **Not applicable**. Explain exclusions. Keep partial coverage pending.

Prioritize blockers that prevent reading, navigating or reaching contact links. File reproducible issues, add regression tests where practical and repeat the failing journey after each fix. Assess every applicable criterion across complete pages and processes before claiming conformance.

## 5. Keep new themes accessible

Use this checklist in design PRs. For shared component changes, repeat affected journeys across all designs. For new interactions, add explicit states to the automated suite.

- [ ] Review the Accessibility job summary and investigate incomplete results.
- [ ] Check keyboard order, visible focus, accessible names and announcements.
- [ ] Verify zoom, text spacing, contrast and reduced motion.
- [ ] Check touch operation, alternatives to dragging and cues beyond color.
- [ ] Link test evidence and list any untested combinations or open issues.

Return to the [roadmap](ROADMAP.md).
