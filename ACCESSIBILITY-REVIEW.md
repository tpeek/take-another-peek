# Accessibility review · December 16, 2026

[Revision 9eca83b](https://github.com/tpeek/take-another-peek/commit/9eca83b) · macOS 15.8.1 · Chromium 160.0.8195.19 · axe-core 4.14.1

## Results

**78 scans, zero automated failures, 47 incomplete rule results** in the follow-up working tree based on 98aa364. The incomplete results all concern contrast and include repeated states. This review covers eight designs, both gallery views and the static pages. It does not establish WCAG conformance.

Run [the accessibility suite](CONTRIBUTING.md#accessibility) to regenerate the state table and selector-level evidence. Run `npm run check` for the three-engine journeys and `npm run visual` for the desktop and mobile comparison. CI retains its reports for 30 days.

| Exercise | Observation | Status within this test |
| --- | --- | --- |
| [Tab and Shift+Tab](scripts/accessibility.mjs) at 320 and 1280 CSS pixels | Reached the footer from Skip, reversed the same sequence and left the page. Header, gallery and footer links were included. Expanded Swiss, Alaska and Running also passed. | Pass |
| Skip link and gallery | Skip focused main. Switching to Grid exposed one inert preview per design. Returning to List removed the frames. | Pass |
| Forced colors with increased contrast and a 200% root font, then custom spacing separately | No horizontal page overflow in initial designs, gallery views or static pages. Alaska, Seattle and gallery selection underlines remained available. | Pass |
| Motion changed during playback | Terminal finished the introduction and cleared its busy state. The Seattle ferry stopped at the selected chapter. | Pass |
| Expanded interactions | Scanned all seven Seattle chapters, an invalid Playground accent, expanded profiles and step selection. Escape restored the accent and reset the moved card. Selecting the same day again restored the week total. | Pass |
| [JavaScript disabled](scripts/loading-checks.cjs) in Chromium 160, Firefox 162 and WebKit 27.2 | The profile, gallery descriptions and links, LinkedIn and cycling journal were available. External destinations were not followed. | Pass |
| [Screenshot comparison](visual/themes.spec.mjs) against 98aa364 | 2 matched, 14 changed. Reviewed both widths for Ride, Terminal, Playground, Seattle, Running and Alaska plus mobile Editorial and Swiss. Changes matched the intended type, spacing and control updates. | Expected differences, advisory check failed |

### Safari listening test

December 16, macOS 15.8.1, Safari 27.0 and built-in VoiceOver. The first pass used the live site after [PR 26](https://github.com/tpeek/take-another-peek/pull/26). The second used the local changes against 98aa364. Counts differ between the live feed and local fixture.

| Action | Heard or observed | Outcome |
| --- | --- | --- |
| Switch to Grid, Option+Tab twice and press Return | “Link, zero one Ride”, “Link, zero two Terminal”, then “Terminal design, main”. Safari exposed eight design links. | Pass for these links. See the later [rotor check](#gallery-rotor-verification). |
| Run help, clear, then an unknown command | Initially heard the input label without a clear reply. With a separate status region, heard “Commands” followed by command names, “Command history cleared” and “Unknown command. Try help.” The input retained keyboard focus after submitting the unknown command. | VoiceOver pronounced whoami like “homie”. The spoken list now spells it out. Retest pronunciation and repeated commands. |
| Enter Running and press Space twice on the first day | Heard “Pause runner, button”, “eleven thousand ninety-nine Tuesday December eighth steps” and “Daily steps. Select a day again for the weekly total”. | Partial. The retest showed “Sunday, Dec 6, 11,944 steps.” then “Week total, 80,743 steps.” in Safari's accessibility tree. Speech was interrupted, so the complete transition remains unverified. |

### Second Safari session

Same Mac, Safari 27.0 and VoiceOver, local working tree based on 98aa364. Use the [remaining journeys](ACCESSIBILITY-PLAN.md#first-voiceover-session) to reproduce.

- Option+Tab reached Skip and Return announced “Playground design, main”. Control+Option+U did not yield an identifiable rotor list through the test interface.
- The accent field announced “Use six hex digits” with the example and reported “invalid data” on an invalid submission. The visible error identifies the field and offers Escape. Pressing Escape restored #b4ff63 and VoiceOver read the value. The complete Escape instruction was not clearly audible.
- On Running, after waiting for the group announcement, Space announced “Sunday, December 6, 11,944 steps”. A second Space announced “Week total” and began reading the count. The recording ended before the full 80,743. Safari showed the button switching on and off.
- Terminal help spelled W H O A M I. Repeating help produced no second reply during the listening window. Identical consecutive status strings now alternate with an “Again” prefix. The three-engine test checks the text change. Confirm repeated speech in a future session.

### Third Safari session

December 16, Safari 27.0 with VoiceOver on the same Mac. A temporary loopback server scheduled interactions on local pages and simulated an HTTP 503 for one step request. Verified speech from system audio and checked the focused element in Safari. Restored VoiceOver to off afterward.

| Action | Observed speech and focus |
| --- | --- |
| Focus Terminal help, then press Space twice with a pause between replies | The first timed attempt only announced the page. Keyboard activation read the commands and repeated them with “Again”, ending in “help, clear”. Focus stayed on help. |
| Select and deselect the first Running bar | The group hint interrupted the daily response during this run. The previous session verified the daily count. This time the complete “Week total, 80,743 steps” was audible with the bar off. |
| Delay the step request six seconds and return HTTP 503 | “The step log is unavailable right now” was announced with focus still on Skip. |
| Refresh Ride’s journal entry | VoiceOver read the new quote about the time remaining until sunset. Focus stayed on Refresh journal quote. |
| Submit an invalid Playground accent | Heard “Invalid accent. Enter six hex digits or press Escape to restore the color.” Focus remained in the field. |
| Select Seattle’s Work chapter | Heard “What I do” and the opening work description. Work stayed selected. |

Control+Option+U followed by Right only yielded the Work control. The [status message assessment](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) covers programmatic exposure without moving focus. Speech timing can vary, and the quote and chapter checks also exercise content replacement.

### Static gallery listening test

December 16, Safari 27.0 and VoiceOver on the same Mac. Omitted the app module from a local copy of the gallery to exercise the fallback. Initially Option+Tab announced only “Ride”. Its description was adjacent text. Moved each sentence inside its link, with the design name emphasized. After using Skip, heard the main landmark and level-one heading cue. Heard all eight descriptions using Option+Tab and Shift+Option+Tab, including the 7,400-mile distance after revisiting Ride. Restored VoiceOver to off.

The [accessibility suite](scripts/accessibility.mjs) now verifies that each complete sentence is the accessible link name and matches its URL and design name to the registered destination. Without JavaScript, the destination retains the static profile. Control+Option+U and Right did not produce an identifiable rotor category.

### Gallery rotor verification

**Pass · December 16, 2026.** Tyler manually tested the gallery in Safari with VoiceOver and confirmed that all three rotor categories worked. He navigated by Headings, Landmarks and Links using the physical keyboard.

In the earlier local test, Skip reached “Design Gallery, main”. Computer-generated Control+Option+U and the alternate rotor keys did not produce an identifiable category list. macOS denied AppleScript assistive access. VoiceOver was restored to off.

The [browser checks](scripts/accessibility.mjs) now verify that List and Grid each expose the named main landmark, a level-one Design Gallery heading and one link per design with the expected name and destination. Both widths passed within the 78 scans. These checks cannot verify native rotor behavior.

### Touch and contrast checks

December 16, Chromium 160 and WebKit 27.2, touch emulation at 390 × 700 with increased contrast and reduced motion requested. On each design, tapped pin twice, opened Gallery and switched to Grid. Verified eight links. Exercised all disclosures, day and chapter selection, sky choice, Terminal input focus, a Ride quote refresh and Playground move, reset and dark mode. Chromium also scrolled on a swipe over card text without moving the card. These local checks do not establish physical touch or switch behavior.

At both scan widths the Chromium suite now toggles the pin with Space under forced colors, increased contrast and doubled root text. Verified a visible focus outline, different pin rotations and the Gallery hover underline. Existing checks cover selection underlines and changing motion preferences during playback.

### Reflow and interaction follow-up

- In an isolated Chromium profile, set browser zoom to 100%, 200% and 400% with `chrome.tabs.setZoom`. Verified viewport widths of 1280, 640 and 320 CSS pixels. Checked all eight designs, both gallery layouts and both static entry points with the app script disabled for the static cases. Opened disclosures and selected projects where available. No horizontal page overflow. At 400% the skewed chart bars extend up to two pixels beyond their buttons. Weekday labels fit at 22 of 39 pixels. Check artwork and focus visually at high zoom.
- Compare effective size by multiplying each computed CSS font size by the browser zoom factor. At 400% zoom, Editorial’s title originally stayed at 1.00 times its 1280-pixel size. After adding type minimums, the primary headings reached 2.00–2.50 times their initial size across the eight designs and 2.08 times in the gallery. Sampled paragraphs, summaries, secondary headings, buttons and footer links also reached at least twice their initial size by 400%. The title can wrap at small widths. This does not cover every inline label or starting viewport.
- The [keyboard audit](scripts/accessibility.mjs) now checks visible controls, including links in dark Playground and Terminal projects. It samples whether the focused element or its child receives a hit. The [browser tests](scripts/browser-check.cjs) exercise title restoration, card focus after a breakpoint change and cancellation during a drag. The [theme tests](scripts/theme-checks.cjs) check status content on success, reset, missing data and fetch failure.
- Computed solid-color pairs using relative luminance. Playground project link outlines on the dark card changed from blue to yellow (#ffdc64 on #222, 11.87 to 1). Terminal placeholder text (#b4cfbf on #0c1111) measures 11.43 to 1 before the dark scanline overlay. Running chart selection (#bd3d1c on #fff9ea) measures 5.19 to 1. The weekday also gains an underline.

### Pointer and keyboard follow-up

Chromium touch emulation at 320 × 568 and 844 × 390 covered the eight designs and gallery list. There was no page overflow after opening disclosures. Tapping a Playground arrow exposed Reset position and tapping Reset hid it again. Native range inputs, a checkbox and the Terminal input measured below 24 pixels in height. The follow-up CSS enlarges those targets. At widths 320, 844 and 1280, every visible button, input, select and summary measured at least 24 × 24 CSS pixels, using the visible label for Alaska radios. For undersized links at the same widths, tested 24-pixel circles at bounding-box centers against neighboring targets and other undersized target circles. The only flagged pair was “Explore the designs” and “read the source code” in the static profile at 320 pixels. Both are inline links within the same sentence. This sample excluded the skip link and included both gallery layouts. Touch emulation cannot establish physical gesture or screen reader behavior.

### Additional checks after the spacing fixes

- At each browser zoom level above, repeat with WCAG text spacing applied. Compare visible text rectangles against clipping ancestors, page edges and other text. The only flagged intersection was Editorial at 100%. The screenshot showed a gap between the location line and the title. Playground originally allowed 122 pixels for an option measuring 160, and the hex value scrolled. The wider controls passed the [spacing measurements](scripts/accessibility.mjs). These tests do not measure magnification of every fluid font.
- At 200% and 400%, Tab from Skip through each of the 12 views. Every tested focus target had a visible hit point, including wrapped links. On Chromium and WebKit with mobile emulation, switch between 390 × 844 and 844 × 390 with a control focused. All eight designs and both gallery layouts retained focus without page overflow. Physical on-screen keyboards and screen reader gestures remain untested.
- In Chromium, Firefox and WebKit at 390 × 800, press Space, Escape, then Tab on each Playground menu and color input. Focus left each field. WebKit skipped some buttons under its default tab settings. Native operating system dialogs were not inspected. Press Pin with the mouse and release outside it. The state stayed pinned. A tap unpinned it. Tapping Move right and Reset position moved and restored the card in each engine.
- The [scan](scripts/accessibility.mjs) checks labels against explicit accessible names, including the chart date and count when shown. It tests Skip while focused and verifies selection underlines with ordinary and forced colors. The color field has an example before entry. The picker also accepts equivalent keyboard input through this field.

### Keyboard activation and semantics

In Chromium at 1280 × 800 with motion enabled, start on each pinned design, press Tab and Enter to skip, and operate widgets by key. Inspect the main landmark with Playwright’s accessibility snapshot after interaction.

| Journey | Observed result |
| --- | --- |
| Gallery and profile | Space selected Grid. Skip focused main in both layouts. Grid exposed eight links. Space opened and Enter closed every disclosure on Swiss, Running and Alaska. |
| Animations and Terminal | Space paused the four moving scenes. Controls changed to Resume ride, Play scenery or Play runner. Enter resumed them. Escape in Command ended the introduction. Space cleared history and left the Command textbox available. |
| Ride and Playground | End then Left produced 7,300 on the named mileage slider. Enter refreshed the journal. End selected the final topic and font and set Radius to 64. Space operated random accent and Dark mode. Moving and resetting returned focus to the card. |
| Seattle, Alaska and Running | The tree exposed Projects as pressed, Midnight sun as checked and the Sunday button as pressed with its step count. Section, radio and chart groups had names. The history and profile regions were distinct. |

These results cover keyboard activation and programmatic state. Testing reader navigation and speech on other platforms remains separate.

### Contrast samples

For each width, use reduced motion and default styles. Capture the same page with text fill transparent, white and black. At glyph pixels where the white and black captures differ by at least 100 red-channel levels, compare the computed foreground to the transparent capture using relative luminance. These are the lowest sampled ratios, rounded to two decimals. They cover representative text, not every incomplete selector.

| Sample | 320 px | 1280 px |
| --- | ---: | ---: |
| Seattle greeting | 7.63 | 7.63 |
| Alaska title and header, northern lights | 15.68 | 5.41 |
| Alaska title and header, midnight sun | 8.53 | 8.76 |
| Terminal heading, paragraphs and command keys | 15.73 | 15.73 |
| Terminal and Playground gallery captions | 10.11 | 10.11 |
| Playground topic and font selects | 18.39 | 18.39 |

The follow-up used the same glyph mask at 0, 4.5, 11.9 and 23.9 seconds with page animations paused at each sample. The lowest Alaska title and location ratios at 320 and 1280 pixels were 15.93 and 6.18 for northern lights and 8.53 and 9.58 for midnight sun. Seattle greeting text measured 7.63 at both widths. These samples exclude the header controls. A separate sweep of the Alaska wordmark and Gallery link every two seconds from 0 to 16 seconds yielded minima of 15.93 and 5.49 at 320 and 1280 pixels in northern lights and 8.53 and 8.76 in midnight sun.

## December 16 follow-up

Local changes based on 98aa364. The matrix records 41 passes within the tested scope and 14 exclusions. The following measurements supplement the repeatable checks in [the scan script](scripts/accessibility.mjs).

- **Structure and labels.** In Chromium, Firefox and WebKit, reviewed headings and queried banner, navigation, main and footer roles on 12 views per engine. Each gallery exposed eight design links. Opening the 20 disclosures across Swiss, Running and Alaska exposed five additional links per design, which disappeared on collapse. Chromium’s accessibility tree reported names and expanded states for all 20. Playground now labels the controls region and treats the filename as decoration in the heading hierarchy. See the [manual Safari rotor result](#gallery-rotor-verification).
- **Text size.** Used Chromium browser zoom at 100%, 200% and 400% from 1280, 1440 and 1920 pixels on the same 12 views. Compared visible direct text by tag, class and text prefix with disclosures open and project content selected where available. After adjusting responsive type limits, matched samples reached twice their original apparent size at 400%. Repeated spacing and clipping checks from 1280. Matching can group duplicate labels and excludes input values. See earlier control checks.
- **Text contrast.** Added 16 scans with the wordmark focused. Darkened the Seattle mobile interaction color from #b53918 to #953112 against #a6d8ca, raising contrast from 3.73 to 4.88. Other sampled interaction pairs included Swiss at 4.55, Editorial at 6.64, Running at 6.16 and Playground invalid text at 8.48. The manual results cover sampled artwork and authored states. Native popup rendering varies by platform.
- **Controls and focus.** Ride and Playground now draw distinct slider tracks and thumbs outside forced colors. Checked track clicks after Home in all three engines. Running separates the focus outline from the selected underline and adjacent bars. Compared screenshots with and without outlines at 512 Chromium Tab stops across both widths, including dark Playground and both Alaska skies. Every stop showed a visible change at 3:1 or more. This samples the indicator and does not measure its entire perimeter.
- **Pointer targets.** The suite checks 24 CSS pixel dimensions for controls and uses the visible label for Alaska radios. For undersized links outside inline paragraph text it checks a centered 24 pixel circle against nearby targets and other small circles using [W3C target spacing guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Enlarged the Gallery link after finding a spacing issue near Skip at 320 pixels in Alaska.
- **Flashing screen.** Sampled 1,930 consecutive Running canvas updates at 110 ms intervals. At most 371 of 10,752 source pixels changed color seven or more times in a rolling ten-update window. Color changes alone cannot determine flashes. See the rendered follow-up below.

### Rendered motion review

Reviewed animation timings and sampled Chromium screenshots with normal motion, a controlled page clock and stepped CSS and Web Animations timelines. For each design plus Alaska’s second sky, sampled 0 to 5.2 seconds at 50 ms intervals at 320 × 768 and 1024 × 768. Focused the wordmark and selected Seattle’s last chapter at 1.5 seconds. Counted pixels that changed RGB value at least seven times within any 21 consecutive intervals. This intentionally includes small movements and color changes. Numbers are the largest whole-frame counts, not measured flashes.

| Scene | 320 wide | 1024 wide |
| --- | ---: | ---: |
| Running | 1,713 | 4,056 |
| Ride | 1,167 | 4,787 |
| Terminal | 12 | 0 |
| Seattle | 3,184 | 8,406 |
| Alaska northern lights | 6,678 | 36,111 |
| Alaska midnight sun | 2,876 | 16,259 |
| Playground | 403 | 570 |
| Swiss and Editorial | 0 | 0 |

Used the [W3C reference rectangle](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) at 1024 × 768. A quarter of 341 × 256 is 21,824 pixels. Only the northern lights scene exceeded that area in the initial screen. A second pass converted sRGB to linear channels and summed absolute changes in relative luminance per pixel over the rolling window. No northern lights pixel accumulated even 0.699, below the 0.8 needed for four complete 0.1 up/down pairs. No pixel changed seven times involving saturated red (red channel at least 80% of the linear RGB sum). The slow aurora gradients account for widespread small changes. In Seattle a single chapter replacement can produce a large luminance change, so the repeated-change count matters.

No threshold breach identified in these samples. Reviewed slower keyframes separately, including Seattle’s 53-second window cycle, Alaska’s animal turns and fire, and the 1.3-second Terminal blink. Sampling can miss between-frame changes and later phases. Repeat for new animation patterns or changes to speed, scale or color. This local analysis is separate from CI.

### Short viewport focus

Checked Tab and Shift+Tab at 320 × 180 and 1280 × 300 in Chromium, Firefox and WebKit across the eight designs, alternate palettes, gallery layouts and static pages. Allowed scrolling to settle and hit-tested visible fragments. WebKit’s default Tab sequence skips some controls. With the desktop layout, Playground’s sticky panel left the font selector entirely below the window in Chromium and WebKit. The panel now scrolls normally below 50rem in height. Rechecked both palettes and added a 1280 × 300 keyboard regression to the Chromium suite.

The [focus criterion](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) covers obstruction by site content. A physical phone keyboard remains a separate usability check.

## WCAG 2.2 tracking matrix

The [W3C recommendation](https://www.w3.org/TR/WCAG22/) defines the criteria. Use each ID to look up the exact requirement. **Pending** includes partial evidence. **Pass** applies to the stated scope only. Revisit exclusions when adding features. The obsolete parsing criterion is excluded.

| ID | Level | Status | Evidence or remaining assessment |
| --- | --- | --- | --- |
| 1.1.1 | A | Pass | The scenes, monogram, stripes and gallery artwork are decorative and hidden. The step chart exposes dates and counts on buttons, the goal has text and icon controls have names. |
| 1.2.1 | A | Pass | Ride illustrates travel already described in words, with the current mileage exposed by the slider. The other decorative loops convey no additional steps or instructions. |
| 1.2.2 | A | Not applicable | No prerecorded audio in synchronized media. |
| 1.2.3 | A | Not applicable | No prerecorded synchronized media. |
| 1.2.4 | AA | Not applicable | No live audio stream. |
| 1.2.5 | AA | Not applicable | No prerecorded video with synchronized audio. |
| 1.3.1 | A | Pass | Landmarks, heading order, grouped controls and disclosure relationships checked across the tested views. |
| 1.3.2 | A | Pass | Editorial follows document order across columns. Playground moves the card in the DOM at the stacking breakpoint and restores focus. |
| 1.3.3 | A | Pass | The card names the TP badge, arrow keys and Escape. Movement buttons have directional names. No instruction relies solely on shape, color or location. |
| 1.3.4 | AA | Pass | No orientation lock. Portrait and landscape emulation retained focus and content in both mobile engines. Confirm device rotation separately. |
| 1.3.5 | AA | Not applicable | No fields collect personal information about the visitor. |
| 1.4.1 | A | Pass | Gallery, Seattle, Alaska and Running underline selections. Pin changes shape and angle. The invalid accent has a written error. |
| 1.4.2 | A | Not applicable | No automatic audio. |
| 1.4.3 | AA | Pass | See contrast samples and follow-up interaction colors. Animated backgrounds were sampled. |
| 1.4.4 | AA | Pass | Matched text doubled at 400% browser zoom from three initial widths. See control and spacing checks. |
| 1.4.5 | AA | Pass | Profile, stats and instructions are HTML text. The monogram and scenery provide no required text. |
| 1.4.10 | AA | Pass | The 320 CSS pixel reflow test at 400% found no horizontal page scrolling or hidden text in the 12 views after fixes. |
| 1.4.11 | AA | Pass | Reviewed slider tracks and thumbs, chart states, selection cues and focus against adjacent colors. |
| 1.4.12 | AA | Pass | Text spacing and clipping checks above passed after widening the hex field and select controls. The Editorial screenshot resolved the rectangle warning. |
| 1.4.13 | AA | Not applicable | No custom popups appear on hover or focus. Effects restyle existing content. Tooltips use the browser title mechanism. |
| 2.1.1 | A | Pass | Two-way traversal and keyboard activation covered the controls above. The hex input provides a keyboard alternative to the color picker. |
| 2.1.2 | A | Pass | Two-way keyboard traversal exits the page. Escape and Tab left both selects and the color input in the three tested engines. |
| 2.1.4 | A | Not applicable | No single printable character shortcuts. Terminal uses submitted commands. |
| 2.2.1 | A | Not applicable | No time limit on user tasks. |
| 2.2.2 | A | Pass | The four scene controls paused and resumed playback. Keyboard input interrupted Terminal, and reduced motion stopped its automatic typing. |
| 2.3.1 | A | Pass | Reviewed animation timing, rendered change areas and the northern lights luminance and red screen. See sampling limits above. |
| 2.4.1 | A | Pass | Skip reaches main on the static pages, all designs and gallery. Safari announced the Playground main landmark. |
| 2.4.2 | A | Pass | Every design has a distinct title including Tyler Peek. Direct loads and gallery Back and Forward are covered by tests. |
| 2.4.3 | A | Pass | Skip precedes navigation, focus moves to main on route changes, open disclosures expose links in sequence and Reset restores card focus. The mobile card precedes its controls. |
| 2.4.4 | A | Pass | Gallery links identify designs, project source names include the project, and journal and social destinations are named. |
| 2.4.5 | AA | Pass | The gallery provides a complete index. Shared shuffle and direct design links offer additional routes. |
| 2.4.6 | AA | Pass | Reviewed heading text and control names across themes, galleries and static views. |
| 2.4.7 | AA | Pass | Visible focus changes at 512 Tab stops including dark and summer variants. |
| 2.4.11 | AA | Pass | Zoom and short viewport checks passed after the Playground fix. |
| 2.5.1 | A | Pass | All actions have a single-pointer path. No multipoint gesture or prescribed motion path is required. The slider accepts a direct click and card movement has buttons. |
| 2.5.2 | A | Pass | Commands use click activation. Releasing outside Pin cancelled activation. Cancelled card movement restores the starting position. Reset can undo a completed move. |
| 2.5.3 | A | Pass | Checked explicit names against visible text. Source links include Source, and chart buttons include the count and weekday. Other controls use native labels or names for icons. |
| 2.5.4 | A | Not applicable | Device movement does not activate controls. |
| 2.5.7 | AA | Pass | Separate direction buttons and Reset operate the card with taps in three engines. Native range inputs also support single clicks. |
| 2.5.8 | AA | Pass | Target dimensions and link spacing passed in scanned states. Skip checked separately on focus. |
| 3.1.1 | A | Pass | Both HTML entry points declare English and the designs use English. |
| 3.1.2 | AA | Not applicable | No passages in a second language in the current shared profile. |
| 3.2.1 | A | Pass | Tab and Shift+Tab traversal left the route in place. No site control navigates, opens a window or submits on focus. |
| 3.2.2 | A | Pass | Topics, sky, steps and appearance update in place. Navigation requires an explicit action. |
| 3.2.3 | AA | Pass | The same header precedes the content on every design. Gallery hides pin while preserving the order of shared controls. |
| 3.2.4 | AA | Pass | The shared header retains the names and actions for shuffle, gallery and pin across designs. |
| 3.2.6 | A | Pass | The same footer lists GitHub then LinkedIn on the profile and gallery. |
| 3.3.1 | A | Pass | The accent field is marked invalid with a written cause. VoiceOver reported invalid data and read the unknown Terminal command error. |
| 3.3.2 | A | Pass | The color example precedes submission. Terminal shows Type help and command buttons. Selects, sliders, checkbox and radio group have labels. |
| 3.3.3 | AA | Pass | The error suggests six hex digits and Escape recovery. The example and restored value were audible. Terminal suggests help. |
| 3.3.4 | AA | Not applicable | No legal, financial, test or stored user-data submissions. |
| 3.3.7 | A | Not applicable | No process requires repeated data entry. |
| 3.3.8 | AA | Not applicable | The public site has no authentication. |
| 4.1.2 | A | Pass | See the keyboard snapshots, native disclosure checks and Safari on/off observations. Test speech separately across readers. |
| 4.1.3 | AA | Pass | See third Safari session and live region assertions in the browser checks. |

Continue with [the manual journeys](ACCESSIBILITY-PLAN.md#2-exercise-complete-visitor-journeys).
