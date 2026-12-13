# Accessibility audit

December 13, 2026 · Take Another Peek · [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/)

**34 Chromium scans, zero automated violations, 18 contrast results requiring review.** This is a baseline for the six designs, not a conformance certification. A scan is one state at one width. Several states exercise the same controls.

## Scope

The first run covered 30 views. Axe returned no definite violations but flagged uncertain contrast and names on generic containers. Keyboard, label and text-spacing review identified additional problems. The final run used axe-core 4.14.1 in Chromium 160 at 1280 and 320 CSS pixels, with each of these 17 states at both widths.

| Surface | States | Changes and observations |
| --- | --- | --- |
| Static HTML | Profile, gallery | Both pages remain readable with the app module withheld. Added a skip link. |
| Gallery | List, grid | Both modes have named toggle buttons. The decorative cursor now stops blinking. Inert preview frames are excluded from axe. Their full designs run separately. |
| Ride | Initial, scrubbed and refreshed | Aligned the slider name with “Trip progress” and added a value in miles. The separate browser regression suite checked mid-ride reduced motion. |
| Terminal | Initial, cleared, help | Named the log, preserved a primary heading after clear, improved placeholder contrast and fixed header overflow with expanded text spacing. |
| Editorial | Full article | Changed the named introduction from a generic container to a section. |
| Swiss | Collapsed, all expanded | Checked Enter on the disclosures. Decorative symbols have empty CSS alternative text. |
| Playground | Default, dark with moved card and bike story | Named the card group, aligned phone tab order with the layout, added four tap controls as a [drag alternative](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and let controls wrap. |
| Seattle | Reduced motion, moving, paused with bike story | Checked pause and reduced motion. The heading can wrap above the skyline when spacing increases. |

## Contrast review

The 18 incomplete rule results repeat across widths and states. Axe could not infer every background behind text on patterned surfaces, gradients and custom selects. The following foreground and background samples were checked using relative luminance. They exceed 4.5 to 1 for normal text. These samples do not test every pixel or platform rendering.

| Surface | Color pair | Ratio |
| --- | --- | ---: |
| Terminal and terminal gallery row | #9effae on #0c1111 | 15.73 to 1 |
| Terminal placeholder | #b4cfbf on #0c1111 | 11.43 to 1 |
| Playground gallery row over dots | #181818 on #c4c0df | 10.11 to 1 |
| Playground selects | #151414 on white | 18.39 to 1 |
| Seattle greeting | #103e42 against the three gradient stops | 7.09 to 9.16 to 1 |

## What still needs human verification

- Use VoiceOver with Safari and NVDA with Firefox. Listen to design changes, Terminal typing and clearing, the Ride slider, journal refresh and Seattle chapters. Check that each update is announced once and focus stays predictable. This audit inspected Chromium’s accessibility tree and keyboard behavior without running a screen reader.
- Test real browser zoom at 200% and 400%, including the largest text sizes, forced colors and focus visibility. A 320 CSS pixel viewport checks narrow reflow but cannot reproduce every zoom behavior.
- Check mobile screen readers and switch input on physical devices. Try moving and resetting the card, pinning, opening the gallery and using Back.
- Review all applicable Level A and AA criteria before making a conformance claim. Record browser, assistive technology, steps, expected behavior and actual behavior for each remaining issue.

## Repeating the audit

See [contributor instructions](CONTRIBUTING.md#accessibility). Each run writes a state-by-state Markdown summary and JSON with affected selectors and rule documentation. A negative-control run against a separate copy with missing image alternative text returned an image-alt violation and a nonzero exit code.
