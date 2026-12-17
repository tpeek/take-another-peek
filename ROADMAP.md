# Take Another Peek roadmap

The goal is 100 distinct ways to explore one portfolio. Every design should make it easy to find my work, get in touch and try another view.

[Live designs](README.md#take-another-peek) · [Testing](README.md#testing) · [Design ideas](#design-ideas) · [Contributing](CONTRIBUTING.md)

## Up next

- [ ] **Verify analytics end to end.** Confirm a real visit reaches GoatCounter and test the traffic alerts with simulated counts.
- [ ] **Show more work.** Expand the shared stories about UI libraries, leading a team and cycling across 48 states. Publish projects with a demo, source link and a decision worth explaining.

## Completed testing milestones

- [x] **Complete the initial accessibility review.** The [WCAG 2.2 A/AA matrix](ACCESSIBILITY-REVIEW.md#wcag-22-tracking-matrix) records 41 passes within scope and 14 exclusions across eight designs, both galleries and static pages. Verified [VoiceOver rotor navigation](ACCESSIBILITY-REVIEW.md#gallery-rotor-verification) in Safari. The [plan](ACCESSIBILITY-PLAN.md#3-verify-on-other-platforms) tracks remaining device and user testing.
- [x] **Run the first Safari listening test.** [VoiceOver observations](ACCESSIBILITY-REVIEW.md#safari-listening-test) cover Grid, Terminal and Running.

- [x] **Expand accessibility testing.** [78 automated scans and a WCAG 2.2 A/AA matrix](ACCESSIBILITY-REVIEW.md) cover all eight designs, both gallery layouts and static pages. Tests check reverse keyboard navigation, selection cues in high contrast and changes to motion preferences.
- [x] **Publish coverage on pull requests.** [Node tests](https://github.com/tpeek/take-another-peek/pull/13) and [combined Chromium coverage](https://github.com/tpeek/take-another-peek/pull/15) produce an Actions summary and a downloadable report for every site JavaScript file.
- [x] **Test visitor journeys in three browsers.** [Chromium, Firefox and WebKit](https://github.com/tpeek/take-another-peek/pull/14) exercise shuffle, pinning, reloads, history, keyboard navigation, gallery previews and playback controls.
- [x] **Test Running with local data.** [Fixture tests](https://github.com/tpeek/take-another-peek/pull/16) cover weekly snapshots without history, missing syncs, invalid dates, offline requests and recovery.
- [x] **Reach 100% coverage.** [GitHub Actions verified](https://github.com/tpeek/take-another-peek/actions/runs/49363194892) 100% of statements, branches, functions and lines. Each metric must stay at or above 95%.
- [x] **Compare desktop and mobile layouts.** [Visual checks](https://github.com/tpeek/take-another-peek/pull/17) launched with 14 comparisons across seven designs and discover new designs from the gallery.
- [x] **Preserve failure evidence.** [Diagnostics](https://github.com/tpeek/take-another-peek/pull/18) retain screenshots, traces and console errors. An interrupted accessibility scan preserves completed results and lets the other viewport run.
- [x] **Protect main.** Eight required checks cover Node, three browser engines, accessibility and CodeQL. Visual differences stay advisory so intentional changes can be reviewed.

## Quality and reliability

- [ ] **Browser support.** Build on the initial desktop review with physical mobile devices. Document the oldest versions tested across Chrome, Firefox, Safari and Edge, including the experience without JavaScript.
- [ ] **Hosting failover.** Serve the same release from a second host, monitor both and rehearse switching traffic in both directions. Check HTTPS, pinned links and the gallery.

## Growing the collection

- [ ] **Loading speed.** Load the active design first and preload the next one. Measure initial load and shuffle time as the collection grows.
- [ ] **Gallery.** Add search, filters, favorites and keyboard shortcuts.
- [ ] **Design analytics.** Distinguish random views from deliberate selections, pins and shuffles. Keep previews and terminal input out of analytics.
- [ ] **Language picker.** Make it keyboard accessible across designs and the gallery. Show language names in their own language and remember the choice across shuffles and visits.
- [ ] **Translations.** Move copy and accessibility labels into translation files with English fallback. Localize dates, numbers and units. Set page language and direction, test long text and right-to-left layouts, and review with fluent speakers.

## Questions to explore

- **Visitor voting.** Would a community favorites list help visitors discover designs? Explore how to limit repeat votes without requiring sign-in.
- **A daily design.** Could a local event, news story or season inspire a daily draft? Preserve portfolio facts, credit the inspiration and review drafts before publishing. Keep the last working version if generation or checks fail.

## Design ideas

- **Fireside.** A warm hearth with a still option.
- **Scales.** A reptile-inspired layout built from overlapping scales.
- **Mini-games.** Hide Snake, tic-tac-toe, Doom or other games in a design.
- **Bird identification.** Identify pixel-art birds as they fly past.
- **Ask Tyler.** Start with preset questions answered from the shared profile. Evaluate whether a small in-browser model adds enough value to justify its cost, latency and privacy tradeoffs.
- **Places and activities.** Hiking and board games.
- **Food and drink.** Vegetarian cooking and coffee.
- **Arts and entertainment.** Books and movies.
- **Holidays.** Christmas, Halloween, Fourth of July and Thanksgiving.
