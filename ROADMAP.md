# Take Another Peek roadmap

The goal is 100 distinct ways to explore one portfolio. Every design should make it easy to find my work, get in touch and try another view.

## Up next

- [ ] Connect `tylerpeek.com`, check HTTPS and test direct links to the gallery and pinned designs.
- [ ] Add a favicon, social sharing previews and a link back to the source from every design.
- [ ] Expand the shared content with more about building UI libraries, leading a team and cycling across 48 states.
- [ ] Build and publish more projects. Give each one a short write-up with a demo, source link and a decision worth explaining.
- [ ] Run accessibility scans and collect test coverage on pull requests. Publish the initial results so contributors can see where help is needed.

## Planned

### Quality across every design

- [ ] **Accessibility.** Aim for full [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) conformance across every design, the gallery and interactive states. Fix all automated findings and manually check every applicable Level A and AA criterion. Include keyboard navigation, focus order, screen readers, contrast, zoom and reduced motion. A clean scan alone cannot establish conformance.
- [ ] **Test coverage.** Target 100% of statements, branches, functions and lines in the site's JavaScript. Test observable behavior such as pinning, shuffling, navigation, unavailable storage and each design's controls. Add screenshot comparisons at phone and desktop sizes.
- [ ] **Browser compatibility.** Test Chrome, Firefox, Safari and Edge on desktop and mobile. Document the oldest versions tested. Give very old browsers and visitors without JavaScript a readable HTML profile with working project and contact links. Add richer interactions where supported.

### Languages and translation

- [ ] Add a keyboard-accessible language picker to every design and the gallery. Show language names in their own language and remember the selection across shuffles and visits.
- [ ] Move shared copy, design-specific text and accessibility labels into translation files. Fall back to English for missing strings and format numbers, dates and units for the selected locale.
- [ ] Set the page language and text direction. Test longer translations and right-to-left layouts at phone and desktop sizes, then review translations with fluent speakers.

### Analytics

- [ ] Add privacy-friendly analytics to see which designs visitors choose, pin and shuffle past. Distinguish random page loads from deliberate selections, exclude gallery previews and never record terminal input.

### Growing the collection

- [ ] Split designs into independent modules. Load the active design first and preload the next one so Shuffle stays fast.
- [ ] Add gallery search, filters, favorites and keyboard shortcuts.
- [ ] Create a starter design and a review checklist for community submissions.
- [ ] Serve the same release from a second host. Monitor both hosts and test switching traffic during an outage, including HTTPS, pinned URLs and the gallery. Practice switching back.

## Ideas to explore

- **A daily design.** Generate a draft each day inspired by a current event, local happening or seasonal theme. Keep the portfolio facts unchanged, credit the inspiration and review the draft before publishing. Keep the last working version if generation or checks fail.
- **Fireside.** Warm colors, a quiet hearth and stories from the road. Offer a still version of the fire.
- **Scales.** Build a reptile-inspired layout from overlapping scales that reveal projects.
- **Retro first-person view.** Try an original Doom-inspired pixel-art corridor with a room for each project and a simple text menu for quick navigation.
- **Mini-games.** Hide Snake, tic-tac-toe or other Easter eggs in selected designs. Keep the portfolio accessible without playing.
- **Ask Tyler.** Prototype a chat interface using the shared portfolio content. Try preset questions first, then evaluate whether an AI model adds enough value to justify its cost, latency and privacy tradeoffs.
- **Visitor voting.** Let visitors pick a favorite design and explore the community's top picks.

Use [GitHub Issues](https://github.com/tpeek/take-another-peek/issues) for individual tasks, bugs and design proposals. See [CONTRIBUTING.md](CONTRIBUTING.md) to run the site or add a design.
