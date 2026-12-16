# Accessibility review · December 16, 2026

[Revision 9eca83b](https://github.com/tpeek/take-another-peek/commit/9eca83b) · macOS 15.8.1 · Chromium 160.0.8195.19 · axe-core 4.14.1

## Results

**58 scans, zero automated failures, 36 incomplete rule results.** The incomplete results all concern contrast and include repeated states. This review covers eight designs, both gallery views and the static pages. It does not establish WCAG conformance.

Run [the accessibility suite](CONTRIBUTING.md#accessibility) to regenerate the state table and selector-level evidence. Run `npm run check` for the three-engine journeys and `npm run visual` for the desktop and mobile comparison. CI retains its reports for 30 days.

| Exercise | Observation | Status within this test |
| --- | --- | --- |
| [Tab and Shift+Tab](scripts/accessibility.mjs) at 320 and 1280 CSS pixels | Reached the footer from Skip, reversed the same sequence and left the page. Header, gallery and footer links were included. Expanded Swiss, Alaska and Running also passed. | Pass |
| Skip link and gallery | Skip focused main. Switching to Grid exposed one inert preview per design. Returning to List removed the frames. | Pass |
| Forced colors with increased contrast and a 200% root font, then custom spacing separately | No horizontal page overflow in initial designs, gallery views or static pages. Alaska, Seattle and gallery selection underlines remained available. | Pass |
| Motion changed during playback | Terminal finished the introduction and cleared its busy state. The Seattle ferry stopped at the selected chapter. | Pass |
| Expanded interactions | Scanned all seven Seattle chapters, an invalid Playground accent, expanded profiles and step selection. Escape restored the accent and reset the moved card. Selecting the same day again restored the week total. | Pass |
| [JavaScript disabled](scripts/loading-checks.cjs) in Chromium 160, Firefox 162 and WebKit 27.2 | The profile, gallery descriptions and links, LinkedIn and cycling journal were available. External destinations were not followed. | Pass |
| [Screenshot comparison](visual/themes.spec.mjs) against 3dc09fc | All 16 default design views matched at 390 and 1440 pixels. This does not test focus or operating system contrast modes. | Pass |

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

Recheck moving backgrounds, placeholder text, hover, focus, invalid fields, dark mode and native select menus. Verify that outlines are perceptible and unobscured. The keyboard check detects an outline or shadow and intersection with the viewport, not its contrast or occlusion.

## WCAG 2.2 tracking matrix

The [W3C recommendation](https://www.w3.org/TR/WCAG22/) defines the criteria. Use each ID to look up the exact requirement. **Pending** includes partial evidence. **Pass** applies to the stated scope only. Revisit exclusions when adding features. The obsolete parsing criterion is excluded.

| ID | Level | Status | Evidence or remaining assessment |
| --- | --- | --- | --- |
| 1.1.1 | A | Pending | Check decorative artwork exclusions, chart equivalents and icon names by listening. |
| 1.2.1 | A | Pending | Review the animated ride against the text and mileage alternative. |
| 1.2.2 | A | Not applicable | No prerecorded audio in synchronized media. |
| 1.2.3 | A | Not applicable | No prerecorded synchronized media. |
| 1.2.4 | AA | Not applicable | No live audio stream. |
| 1.2.5 | AA | Not applicable | No prerecorded video with synchronized audio. |
| 1.3.1 | A | Pending | Check landmarks, summaries, headings and chart grouping with a reader. |
| 1.3.2 | A | Pending | Compare reading order with Editorial columns and both Playground layouts. |
| 1.3.3 | A | Pending | Review card movement and all directions without visual cues. |
| 1.3.4 | AA | Pending | Rotate physical devices with a control focused. |
| 1.3.5 | AA | Not applicable | No fields collect personal information about the visitor. |
| 1.4.1 | A | Pending | Check selected and invalid states in grayscale. See high-contrast tests above. |
| 1.4.2 | A | Not applicable | No automatic audio. |
| 1.4.3 | AA | Pending | Complete the contrast checks listed above. |
| 1.4.4 | AA | Pending | Test real 200% zoom including open disclosures. |
| 1.4.5 | AA | Pending | Check embedded labels in artwork for essential information. |
| 1.4.10 | AA | Pending | Narrow layouts passed. Inspect clipping and overlap at 400% zoom. |
| 1.4.11 | AA | Pending | Measure focus outlines, slider, chart and buttons against adjacent colors. |
| 1.4.12 | AA | Pending | Spacing checks passed for page width. Inspect inner clipping and wrapping. |
| 1.4.13 | AA | Pending | Inspect hover and focus effects for obscured content. |
| 2.1.1 | A | Pending | Two-way navigation passed. Complete widget activation with keyboard alone. |
| 2.1.2 | A | Pending | Page boundary checks passed. Verify native color picker and select menus. |
| 2.1.4 | A | Not applicable | No single printable character shortcuts. Terminal uses submitted commands. |
| 2.2.1 | A | Not applicable | No time limit on user tasks. |
| 2.2.2 | A | Pending | Test pause and replay with assistive technology, including Terminal interruption. |
| 2.3.1 | A | Pending | Inspect moving scenes and transitions for flashing. |
| 2.4.1 | A | Pending | Skip works in Chromium. Repeat in Safari and with a reader. |
| 2.4.2 | A | Pending | Check meaningful titles on direct loads, gallery navigation and Back. |
| 2.4.3 | A | Pending | Verify logical order after navigation, disclosure changes and resets. |
| 2.4.4 | A | Pending | Review gallery, social and journal links in context. |
| 2.4.5 | AA | Pending | Verify alternate routes via gallery and shared navigation. |
| 2.4.6 | AA | Pending | Review headings and labels in the rotor. |
| 2.4.7 | AA | Pending | Check visibility on every background, including dark and summer states. |
| 2.4.11 | AA | Pending | Check focus with a mobile keyboard open and at high zoom. |
| 2.5.1 | A | Pending | Check single-pointer alternatives on mobile. |
| 2.5.2 | A | Pending | Try cancelling a tap and a drag before release. |
| 2.5.3 | A | Pending | Try visible names with voice control, including chart labels. |
| 2.5.4 | A | Not applicable | Device movement does not activate controls. |
| 2.5.7 | AA | Pending | Nudge and reset work in automation. Verify taps on a phone. |
| 2.5.8 | AA | Pending | Measure small controls and spacing at narrow widths and landscape. |
| 3.1.1 | A | Pass | Both HTML entry points declare English and the designs use English. |
| 3.1.2 | AA | Not applicable | No passages in a second language in the current shared profile. |
| 3.2.1 | A | Pending | Check for context changes when entering controls with a screen reader. |
| 3.2.2 | A | Pending | Review live changes to topics, sky, chart and appearance. |
| 3.2.3 | AA | Pending | Verify navigation remains predictable across designs and gallery modes. |
| 3.2.4 | AA | Pending | Compare the names and behavior of shared controls. |
| 3.2.6 | A | Pending | Check the order of recurring contact links on both pages. |
| 3.3.1 | A | Pending | Invalid accent state passed. Listen to the error and unknown commands. |
| 3.3.2 | A | Pending | Check input labels and instructions before entering values. |
| 3.3.3 | AA | Pending | Verify the suggested hex format and Escape recovery are announced. |
| 3.3.4 | AA | Not applicable | No legal, financial, test or stored user-data submissions. |
| 3.3.7 | A | Not applicable | No process requires repeated data entry. |
| 3.3.8 | AA | Not applicable | The public site has no authentication. |
| 4.1.2 | A | Pending | Verify names, roles and state changes for toggles, slider, radios and summaries. |
| 4.1.3 | AA | Pending | Listen to Terminal, journal quotes, Seattle chapters and step updates for missing or duplicate speech. |

Continue with [the manual journeys](ACCESSIBILITY-PLAN.md#2-exercise-complete-visitor-journeys).
