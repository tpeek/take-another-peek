# Take Another Peek roadmap

The goal is 100 distinct ways to explore one portfolio. Every design should make it easy to find my work, get in touch and try another view.

[Live designs](README.md#take-another-peek) · [Design ideas](#design-ideas) · [Contributing](CONTRIBUTING.md)

## Up next

- [ ] **Finish HTTPS setup.** Verify the certificate for `tylerpeek.com`, enforce HTTPS and update the canonical, sharing and crawler URLs together. Test the gallery and pinned links over HTTPS.
- [ ] **Verify analytics end to end.** Confirm a real visit reaches GoatCounter and test the traffic alerts with simulated counts.
- [ ] **Publish test coverage.** Run tests on pull requests and share the first coverage report so contributors can see where help is needed.
- [ ] **Test with assistive technology.** Start with VoiceOver in Safari and record results against the [accessibility plan](ACCESSIBILITY-PLAN.md).
- [ ] **Show more work.** Expand the shared stories about UI libraries, leading a team and cycling across 48 states. Publish projects with a demo, source link and a decision worth explaining.

## Quality and reliability

- [ ] **Accessibility.** Verify every applicable WCAG 2.2 Level A and AA criterion across designs, gallery views and interactive states. Track evidence and remaining gaps in the [plan](ACCESSIBILITY-PLAN.md).
- [ ] **Regression tests.** Target 100% statement, branch, function and line coverage for site JavaScript. Cover pinning, shuffle, history, unavailable storage and design controls. Add phone and desktop screenshot comparisons.
- [ ] **Browser support.** Build on the initial desktop review with physical mobile devices. Document the oldest versions tested across Chrome, Firefox, Safari and Edge, including the experience without JavaScript.
- [ ] **Hosting failover.** Serve the same release from a second host, monitor both and rehearse switching traffic in both directions. Check HTTPS, pinned links and the gallery.

## Growing the collection

- [ ] **Loading speed.** Load the active design first and preload the next one. Measure initial load and shuffle time as the collection grows.
- [ ] **Gallery.** Add search, filters, favorites and keyboard shortcuts.
- [ ] **Design analytics.** Distinguish random views from deliberate selections, pins and shuffles. Keep previews and terminal input out of analytics.
- [ ] **Language picker.** Make it keyboard accessible across designs and the gallery. Show language names in their own language and remember the choice across shuffles and visits.
- [ ] **Translations.** Move copy and accessibility labels into translation files with English fallback. Localize dates, numbers and units. Set page language and direction, test long text and right-to-left layouts, and review with fluent speakers.

## Questions to explore

- **Single sign-on (SSO).** Would syncing favorites or preferences across devices justify optional sign-in? Compare local storage with a shared identity provider across future apps. Consider privacy, accessibility, account deletion and maintenance. Keep the portfolio browsable without an account.
- **Visitor voting.** Would a community favorites list help visitors discover designs? Explore how to limit repeat votes without requiring sign-in.
- **A daily design.** Could a local event, news story or season inspire a daily draft? Preserve portfolio facts, credit the inspiration and review drafts before publishing. Keep the last working version if generation or checks fail.

## Design ideas

- **Fireside.** A warm hearth with a still option.
- **Scales.** A reptile-inspired layout built from overlapping scales.
- **Mini-games.** Hide Snake, tic-tac-toe, Doom or other games in a design.
- **Bird identification.** Identify pixel-art birds as they fly past.
- **Ask Tyler.** Start with preset questions answered from the shared profile. Evaluate whether a small in-browser model adds enough value to justify its cost, latency and privacy tradeoffs.
- **Places and activities.** Alaska, hiking, running and board games.
- **Food and drink.** Vegetarian cooking and coffee.
- **Arts and entertainment.** Books and movies.
- **Holidays.** Christmas, Halloween, Fourth of July and Thanksgiving.

## Shipped

- Portfolio on `tylerpeek.com` with modular designs, shuffle, pinning, list and grid galleries, themed icons, social previews and source links.
- Static profile and gallery for readers without JavaScript, structured data, sitemap, robots.txt and llms.txt.
- GoatCounter page-load tracking with local visits and gallery previews excluded.
- [CodeQL scans](.github/workflows/security.yml) and [Dependabot updates](.github/dependabot.yml).
- [Automated accessibility checks](.github/workflows/accessibility.yml), [initial audit](ACCESSIBILITY.md) and [browser regression checks](scripts/browser-check.cjs).
