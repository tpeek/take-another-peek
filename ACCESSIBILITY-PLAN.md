# Accessibility plan for Take Another Peek

Our goal is [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) across every design, the gallery, shared navigation and the pages available without JavaScript. Visitors should be able to read Tyler’s profile, explore his work, reach his links and change designs using their preferred input and reading tools.

The [initial audit](ACCESSIBILITY.md) records the first 34 automated scans and the issues found during review. The scans found no automatic violations after fixes. Contrast over artwork, assistive technology and full manual coverage still need verification. Keep dated results separate from this plan.

See the [December 16 review and criterion matrix](ACCESSIBILITY-REVIEW.md) for the eight-design audit. Run the remaining manual checks on a pinned design before moving on to the next one.

## 1. Start on the Mac

Use a pinned URL for each design so a reload keeps the test reproducible. Also test the unpinned homepage. Record the commit and browser version before starting.

- [x] Run the [automated checks](CONTRIBUTING.md#accessibility) and group incomplete results. All 36 entries in the December 16 run concerned contrast.
- [ ] Finish the [contrast review](ACCESSIBILITY-REVIEW.md#contrast-samples) across motion and interaction states.
- [ ] Put the mouse aside. Use Tab, Shift+Tab, Enter, Space, Escape and arrow keys. Check that focus stays visible, follows a sensible order, reaches every control and can leave every component.
- [ ] Start with a 1280 CSS pixel browser viewport. Test actual browser zoom at 200% and 400% where supported. Check enlarged text and custom spacing separately. Look for clipped controls, hidden focus, overlapping artwork and horizontal scrolling.
- [ ] Enable increased contrast and reduced motion. Check selected, pressed, hover and focus states. Change motion preferences while an animation is playing.
- [ ] In Safari, turn on VoiceOver. Navigate by landmarks, headings, links and form controls. Complete the tasks below by listening. Record missing, duplicate or excessively frequent announcements.
- [x] Disable JavaScript in Chromium, Firefox and WebKit. Check that the profile, design links, LinkedIn and cycling journal remain available.
- [ ] Read each static gallery description with VoiceOver and verify the destination of each link.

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

### First VoiceOver session

1. Open [the gallery](https://tylerpeek.com/gallery/) in Safari. Use Command+F5 to start VoiceOver and Control+Option+U to open the rotor. Check the headings, landmarks and links.
2. Choose Grid. Expect one link per design with no nested preview content. Open Terminal, interrupt typing, enter `help` and `clear`, and confirm you can find the input again.
3. Return to Gallery, open Running and select a day. Record the exact speech for the count, date and selection. Check that automatic animation updates stay quiet.
4. Record the outcome using the fields in section 4. Continue through the other journeys before closing the screen reader review.

## 3. Verify on other platforms

Repeat the relevant journeys on each platform. Record unavailable combinations as pending. Browser emulation can help reproduce layout problems but cannot verify speech or physical gestures.

| Platform | Browser and input | Priority checks |
| --- | --- | --- |
| macOS | Safari with VoiceOver | Rotor navigation, reading order, live updates |
| Windows | Firefox with NVDA | Browse and forms modes, keyboard operation, Windows contrast themes |
| iPhone | Safari with VoiceOver | Swipe order, touch exploration, large text, orientation changes |
| Android | Chrome with TalkBack | Activation, scrolling, sliders and announcements |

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
