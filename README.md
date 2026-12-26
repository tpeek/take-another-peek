# Take Another Peek

[![Tests](https://github.com/tpeek/take-another-peek/actions/workflows/tests.yml/badge.svg?event=pull_request)](https://github.com/tpeek/take-another-peek/actions/workflows/tests.yml)
[![Accessibility](https://github.com/tpeek/take-another-peek/actions/workflows/accessibility.yml/badge.svg?branch=main)](https://github.com/tpeek/take-another-peek/actions/workflows/accessibility.yml)
[![Security](https://github.com/tpeek/take-another-peek/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/tpeek/take-another-peek/actions/workflows/security.yml)

What happens if a portfolio changes its interface every time you refresh?

Designing and building a website used to take days. With AI, now it takes seconds. Why decide on a single portfolio website when you can have dozens? In this project, the content stays pretty much the same while the layout, typography and interactions change. Click the title to shuffle, pin one to keep it on reload, or open the gallery to compare designs.

Every design has a dark palette. The sun and moon button switches the portfolio, gallery and Projects page together. The site follows your system until you choose the opposite mode. Switch back to match your system to resume automatic changes. In Alaska, **Northern lights** selects dark mode and **Midnight sun** selects light mode. In Playground, **Dark card** changes only the sample.

[Visit the portfolio](https://tylerpeek.com/) · [Browse the gallery](https://tylerpeek.com/gallery/)

**13/100 designs live** · [See the roadmap](ROADMAP.md)

| Design | Try it |
| --- | --- |
| [Ride](https://tylerpeek.com/?ui=trail) | Scrub through a 7,400-mile bike ride. |
| [Terminal](https://tylerpeek.com/?ui=terminal) | Type `help` to explore the simulated shell. |
| [Editorial](https://tylerpeek.com/?ui=press) | Read the profile as a two-column spread. |
| [Swiss](https://tylerpeek.com/?ui=swiss) | Expand the typography-led sections. |
| [Playground](https://tylerpeek.com/?ui=lab) | Change the typeface, color, corner radius and theme. |
| [Seattle](https://tylerpeek.com/?ui=seattle) | Take a ferry across Elliott Bay. |
| [Running](https://tylerpeek.com/?ui=running) | Follow a pixel runner through the forest and explore daily steps and personal records. |
| [Alaska](https://tylerpeek.com/?ui=alaska) | Switch between northern lights and midnight sun over a mountain lake. |
| [Hiking](https://tylerpeek.com/?ui=hiking) | Climb a topographic map as you read, from the trailhead to the summit. |
| [Board Game](https://tylerpeek.com/?ui=boardgame) | Roll a die, move your pawn and explore all seven tiles to unlock one more. |
| [Drum Machine](https://tylerpeek.com/?ui=drums) | Play a beat that spells PEEK, then make your own and share the link. |
| [Eye Exam](https://tylerpeek.com/?ui=eyes) | Turn the focus dial to read down an eye chart, or put on glasses. |
| [Kaleidoscope](https://tylerpeek.com/?ui=kaleidoscope) | Open sections to add their pieces, then drag to turn the pattern. |

## Testing

Every pull request into `main` runs Node tests, browser interactions in Chromium, Firefox and WebKit, accessibility scans, screenshot comparisons and CodeQL. The Tests badge follows pull requests. Accessibility and Security follow `main`.

**Eight checks are required to merge.** The Chromium check combines Node and browser coverage for site JavaScript. Statements, branches, functions and lines must **each reach 95%**. The [testing milestones](ROADMAP.md#completed-testing-milestones) link to a verified 100% run across all four metrics.

Visual comparisons are advisory. Every design gets a full-page screenshot on desktop and mobile. Review any differences against the PR’s base commit before merging.

### Run locally

Use Node 22.22.2 from `.nvmrc` or another version supported by `package.json`. From the repository root, install the test tools and start the preview.

```sh
npm ci --ignore-scripts
npx playwright install chromium firefox webkit
npm run dev
```

Run `npm run check` for lint, dependency auditing, Node tests, combined coverage, three browser engines and accessibility. It starts its own temporary server. Run visual comparisons separately against `origin/main`.

For individual browser or coverage runs, leave the preview running and use a second terminal.

| Check | Command |
| --- | --- |
| JavaScript, CSS, HTML and tooling formatting | `npm run lint` |
| High and critical dependency advisories | `npm run audit` |
| Node tests | `npm test` |
| Node + Chromium coverage and minimums | `npm run coverage:combined && npm run coverage:check` |
| Firefox and WebKit interactions | `npm run browser -- firefox && npm run browser -- webkit` |
| Automated accessibility scans | `npm run a11y` |
| Desktop and mobile screenshots | `npm run visual` |

Open a GitHub Actions run to download `site-coverage`, `visual-regression` or `accessibility` reports for 30 days. If a check fails, see [how to inspect screenshots, traces, console errors and partial reports](CONTRIBUTING.md#investigating-failures).

## Contributing

See the [security policy](SECURITY.md) to report vulnerabilities. See the [contributing guide](CONTRIBUTING.md) to run the site locally, add a design or test your changes.

## License

The source code and UI implementation are available under the [MIT License](LICENSE). Tyler Peek's personal profile copy is excluded from that license. Please replace it when adapting the portfolio.
