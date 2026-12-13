# Accessibility plan for Take Another Peek

Our goal is [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) across every design, the gallery, shared navigation and the pages available without JavaScript. Visitors should be able to read Tyler’s profile, explore his work, reach his links and change designs using their preferred input and reading tools.

The [initial audit](ACCESSIBILITY.md) records the first 34 automated scans and the issues found during review. The scans found no automatic violations after fixes. Contrast over artwork, assistive technology and full manual coverage still need verification. Keep dated results separate from this plan.

## 1. Start on the Mac

Use a pinned URL for each design so a reload keeps the test reproducible. Also test the unpinned homepage. Record the commit and browser version before starting.

- [ ] Run the [automated checks](CONTRIBUTING.md#accessibility). Inspect incomplete results, including text over gradients, patterned backgrounds and custom controls.
- [ ] Put the mouse aside. Use Tab, Shift+Tab, Enter, Space, Escape and arrow keys. Check that focus stays visible, follows a sensible order, reaches every control and can leave every component.
- [ ] Start with a 1280 CSS pixel browser viewport. Test actual browser zoom at 200% and 400% where supported. Check enlarged text and custom spacing separately. Look for clipped controls, hidden focus, overlapping artwork and horizontal scrolling.
- [ ] Enable increased contrast and reduced motion. Check selected, pressed, hover and focus states. Change motion preferences while an animation is playing.
- [ ] In Safari, turn on VoiceOver. Navigate by landmarks, headings, links and form controls. Complete the tasks below by listening. Record missing, duplicate or excessively frequent announcements.
- [ ] Disable JavaScript. Confirm the profile, gallery descriptions, contact links and cycling journal remain reachable.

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

Create a criterion-by-criterion matrix using the [W3C quick reference](https://www.w3.org/WAI/WCAG22/quickref/). Include every Level A and AA criterion. Start with the rows below and expand them as each surface is assessed.

| Criterion | Surface | Current evidence | Next check |
| --- | --- | --- | --- |
| 1.4.3 Contrast | Patterned themes and controls | Sampled colors in the initial audit | Verify remaining backgrounds and control states |
| 1.4.10 Reflow | All pages | 320 CSS pixel scans | Confirm at real browser zoom |
| 2.1.1 Keyboard | All interactions | Selected keyboard paths automated | Complete forward and reverse navigation |
| 2.5.7 Dragging Movements | Playground | Tap controls implemented | Verify movement and reset on physical devices |
| 4.1.3 Status Messages | Dynamic content | Accessibility tree inspected | Listen with screen readers |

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
