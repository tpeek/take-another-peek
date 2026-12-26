# Contributing to Take Another Peek

## Run locally

From the repository root with Node 22.22.2, run

```sh
npm run dev
```

Open [the portfolio](http://127.0.0.1:8475/) or [the gallery](http://127.0.0.1:8475/gallery/). No install or build step is needed. Run `node --test` with the project Node version to check shuffling and routing.

The preview serves only files under `docs/` and listens on loopback. Set `PORT` to change the default. The [preview policy](scripts/headers.js) permits same-origin gallery frames and pins both inline loading guards by SHA-256. Update the hashes if you edit those scripts. GitHub Pages controls its own response headers.

Use `npm run check` after [installing the test tools](README.md#run-locally). Chromium checks the Running page and gallery against 30 requests, 1 MiB decoded and 200 KiB of scripts per page. Review the printed totals before changing [these limits](scripts/load-budget.cjs). Accessibility checks include forced colors with a 200% root font size at both widths.

ESLint, HTML validation and Stylelint check site code. The stylesheet combines independently scoped themes, so selector specificity order is exempt. `npm run format` formats the configuration and new development tools only.

## Add a design

1. Create a module in [designs](docs/designs) exporting `name`, `render()` and optional `rowArt` for the gallery. Reuse the shared copy through [profile.js](docs/profile.js).
2. Import the module in [app.js](docs/app.js) and register it in `entries`. The key becomes the pinned URL parameter and body class. Scope styles to that class in [style.css](docs/style.css) and use `data-theme` for the gallery row.
3. Initialize interactions in the module’s optional `setup({ preview })` function after rendering. Stop animations when the design leaves the page, respect reduced motion and keep gallery previews static.
4. Check the design in both color schemes with a keyboard and at phone widths. Test a pinned refresh, Shuffle and both gallery views. Update the design count and table in the [README](README.md) and the descriptions in [index.html](docs/index.html) and [gallery/index.html](docs/gallery/index.html).

## How it works

[core.mjs](docs/core.mjs) handles routing and random selection. The current tab keeps the remaining designs in session storage. Each shuffle replaces the main content in place. Grid previews load on demand.

[theme.js](docs/theme.js) sets the color scheme before the stylesheet loads. Use `light-dark()` for paired colors, including inline SVG, with the same background for the design and its pinned loading state. Canvas artwork can listen for `themechange` on `document` and redraw the current frame. Remove the listener in the design’s cleanup function.

## Hosting

GitHub Pages serves the `docs/` folder on `main`. Both HTML entry points use relative asset paths so the site can run under a project path or on a custom domain.

## Traffic

Set `goatCounterSite` in `docs/core.mjs` to the public account name from
`https://ACCOUNT.goatcounter.com`. An empty name disables counting.
Each top-level production page load sends one low-priority image request.
Shuffles, in-page navigation, previews, local development, Global Privacy
Control and Do Not Track are excluded. Only the entry path and a random
cache buster are sent as parameters. The browser omits the referrer.

To verify collection, note today’s gallery count in GoatCounter, open the live
gallery once in a top-level tab, then refresh only the dashboard after processing.
Look for `/gallery` in the current hour. A repeat visit may share an existing visitor.

The scheduled dashboard review runs at 9 a.m. and 11 p.m. Pacific. It checks
every completed hour since the last review and each dashboard calendar day
touched by that interval. Alert at 50 visitors in a completed hour or 1,000
in a calendar day. Skip ongoing spikes and previously reported daily totals.
For a morning dry run, include yesterday’s last hour and ignore the current
partial hour. A simulated 49 visitors and 999 daily should stay quiet, while
50 hourly or 1,000 daily should trigger the corresponding alert.

Run `node --test test/traffic.test.mjs` to simulate counts in the optional
API checker without a token or network traffic. These tests verify thresholds
and rolling windows. They do not send notifications.

For local spike checks, create a GoatCounter API token with read access
to statistics only. Store it as `GOATCOUNTER_TOKEN=...` in the ignored
`.env.local` at the repository root. Keep secrets out of `docs/`.
Run `node --env-file=.env.local scripts/traffic.mjs` with the project Node version.
The script checks the last complete UTC hour and the 24 hours ending at
that boundary. It prints counts and flags 50 hourly or 1,000 daily visitors.
Scheduling and notifications are separate from the site.

## Tests and coverage

Run `npm test` for the Node suite. To reproduce the PR report, use Node 22,
run `npm ci --ignore-scripts` and `npx playwright install chromium`, then start
the local server above. In a second terminal run `npm run coverage:combined`.
Open `reports/coverage/index.html` for missed lines. Running `npm run coverage`
replaces that report with Node-only results.

The Chromium job reruns the short Node suite so c8 can merge both sets of
V8 counters on one runner. The browser check saves counters before reloads
and full navigations and verifies script sources against the checkout.
Every .js and .mjs file under docs counts, including unloaded designs.
Firefox and WebKit run interaction checks separately.

Run `npm run coverage:check` immediately after `npm run coverage:combined`
to enforce the same minimum as CI. Statements, branches, functions and
lines must each reach 95% across the site. Exactly 95% passes. Missing
or invalid metrics fail the check.

The Chromium job publishes the Actions summary and the `site-coverage`
artifact before checking the minimum, so a low score can be investigated
for 30 days. The standalone Node job does not apply the minimum.

## Browser regression checks

Every PR runs independent Chromium, Firefox and WebKit jobs. After
`npm ci --ignore-scripts`, start the local server above. In another terminal run

```sh
npx playwright install chromium firefox webkit
npm run browser -- chromium
npm run browser -- firefox
npm run browser -- webkit
```

Use `chrome` or `edge` for installed browsers. Set `PREVIEW_URL` to another
loopback base URL with a trailing slash if needed. Off-origin requests are blocked.

The suite checks keyboard focus, shuffle, pinned reloads, history, gallery
links and inert previews, Playground movement and reset, Ride reduced motion,
Running history and playback controls in Ride, Running and Seattle.
It also exercises Terminal commands and intro interruption, blocked session
storage, color contrast, ride scrubbing and Seattle chapter changes. Running
uses local fixtures for older weekly data, invalid snapshots, missing syncs,
server errors and offline requests, then restores the local snapshot.
Production entry checks serve the checkout through Playwright interception.
The analytics pixel and public step data are simulated locally, including
privacy preferences and a snapshot at the 10K average target.
A seeded random sequence and Playwright clock keep the journeys repeatable.

A design's `setup`
can return a cleanup function to detach listeners and observers on navigation.

## Visual regression checks

After `npm ci --ignore-scripts` and `npx playwright install --only-shell chromium`,
run `npm run visual`. It reads the working tree and `origin/main` directly.
Use `VISUAL_BASE=HEAD npm run visual` to check uncommitted edits against HEAD.
Open the report with `npx playwright show-report reports/visual/html`.

On every PR the Tests workflow compares the proposed merge with the PR's
base commit. A manual workflow run compares with the previous commit.
Both revisions render in the same Chromium environment, with a repeatable
random sequence, reduced motion and the same local step data. Each gallery
key gets full-page screenshots at 1440 × 900 and 390 × 844 CSS pixels.
The suite uses Playwright's perceptual color threshold of 0.1 and allows
zero differing pixels above that threshold.

Download and extract the `visual-regression` artifact within 30 days.
Open `index.html` to inspect the captured images. A changed existing design
fails its comparison and includes expected, actual and diff images. Review
intentional changes in the PR. Once merged, they become the next baseline.
New designs get both screenshots for first review. Removing a key fails
the check. No baseline PNGs need to be committed.

## Investigating failures

Download the affected job's artifact from GitHub Actions within 30 days.

- `browser-failure-<engine>` contains a full-page screenshot, `failures.json`
  with the error, URL and viewport, `console.log` and `trace.zip`. Local runs
  write these under `reports/failures/<engine>/`.
- `accessibility` includes Markdown and JSON reports saved after every scan.
  If a timeout interrupts one width, the audit attempts the other and still
  fails the job. Look for `complete: false` and the `interrupted` widths in JSON.
  Completed audits can still contain violations. Look under
  `reports/failures/accessibility/<width>/` for each affected width's trace,
  errors and numbered screenshots.
- `visual-regression` includes failure screenshots, available console errors
  and traces in its HTML report. Serve the extracted folder with
  `npx playwright show-report <folder>` to use the embedded trace viewer.

For standalone traces run `npx playwright show-trace path/to/trace.zip`.
Console errors are diagnostic context since offline fixtures produce
expected network errors. A failure before the browser opens or a terminated
runner may leave only job logs or the last completed scan.

## Security checks

The Security workflow runs CodeQL on JavaScript and GitHub Actions for
pull requests into main, pushes to main and every Monday at 09:17 UTC.
To rescan on demand, open Actions → Security → Run workflow.

Review new alerts in the pull request and repository-wide findings under
Security → Code scanning. These scans run independently of Pages deployment.
A completed scan can still report alerts. Check the findings before merging.

Pin actions to full commit hashes and include the version in a comment.
Dependabot checks those references weekly and proposes updates for review.

## Crawler access

The initial HTML is the public, script-free version of each page. Keep
the profile in `docs/index.html`, its ProfilePage JSON-LD and `docs/llms.txt`
in sync with `docs/content.js`. Add each new design to the static list in
`docs/gallery/index.html` in registry order. Run `node --test` and check
both pages with JavaScript disabled.

Pinned themes are presentations of the same profile. Keep the profile, gallery and projects directory in the sitemap.
For a new project, add an article in `docs/projects/index.html` with a local preview,
live link and repository link. Update `docs/llms.txt` and the discovery test.

### Google Search Console

Use the `https://tylerpeek.com/` property in [Search Console](https://search.google.com/search-console/).
Keep the `google-site-verification` tag in `docs/index.html` when editing the homepage.
In **Sitemaps**, check that Google processed the [live sitemap](https://tylerpeek.com/sitemap.xml)
and compare discovered pages with the deployed URLs. Inspect the profile, gallery and projects directory separately to confirm indexing.

## Accessibility

Run from the repository root with the project Node version. No preview server is required.

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium
npm run a11y
```

The check discovers designs from the gallery and loads local files in Chromium.
It checks landmarks, heading order, target dimensions and link spacing,
including states with the wordmark focused.
The 1280 and 320 pixel runs compare primary heading sizes. At a 320 pixel
layout width the heading must be at least half its 1280 pixel CSS size so
400% browser zoom can double its apparent size. Check actual zoom and
custom spacing separately. The automated comparison only models reflow.
When adding a design, add its important interaction states in
`scripts/accessibility.mjs`. Inspect `reports/accessibility.md` for the summary
and `reports/accessibility.json` for rule details. Review incomplete checks
manually, especially contrast over artwork.

The Accessibility workflow runs on PRs into main, pushes to main, Mondays at
09:37 UTC and manual dispatch. Violations, failed assertions, page errors and
horizontal overflow fail the check. GitHub Actions shows a job summary and
retains the reports for 30 days. The accessibility check is required on main
and runs independently of Pages deployment.

See the [initial audit](ACCESSIBILITY.md), [latest review](ACCESSIBILITY-REVIEW.md) and [manual journeys](ACCESSIBILITY-PLAN.md).

## Running and Garmin

Use `/?ui=running` on localhost for the historical snapshot or add `&demo` for a sample week. The production page reads a public JSON snapshot only when Running is displayed. It never contacts Garmin. Garmin dates use Seattle time. Early Fitbit day boundaries are approximate. Counts include walking and other steps throughout the day.

The [daily workflow](.github/workflows/steps.yml) is off until enabled. It uses the official [Garmin Connect Personal API](https://developer.garmin.com/gc-developer-program/personal/personal-api/) and runs at 16:23 UTC, around 8:23 a.m. PST or 9:23 a.m. PDT. The job exchanges the key for a temporary token and requests the previous seven complete days. A second job merges those days into public `running-data/history.csv` and writes the weekly counts and records to `steps.json` on the same branch. This avoids daily commits to main or rebuilding Pages. **Older snapshots remain in public Git history.** Review the API terms and decide whether to publish these counts before enabling it.

1. Generate a personal API key in Garmin Connect Web. Keep the key private. It can access more than step counts.
2. In GitHub Settings → Secrets and variables → Actions, add the repository secret `GARMIN_API_KEY`. Never put it in a file under docs, a workflow input or a PR.
3. Once the workflow is on main, set the Actions variable `PUBLISH_GARMIN_STEPS` to `true` to opt into publication. Under Actions → Daily steps, run it on main. Verify the seven dates and counts on the Running page against Garmin Connect.
4. Replace the secret before the key expires. If the job fails or a day is missing, the last published snapshot remains unchanged. The page shows its date range. To stop future updates, disable the variable and revoke the key. Existing public snapshots remain accessible.

The initial archive is `data/steps.csv`. It contains only dates and counts, including the corrected July 1–2, 2017 split. Eight missing dates in 2017 are excluded from averages and break streaks. Regenerate the local preview with `node scripts/history.mjs data/steps.csv docs/steps.json`. Once initialized, the job reads the archive from the data branch. A gap longer than the seven-day refresh window requires backfilling missing dates in that archive before rerunning. The two 10K dates compare every possible recorded start date through the latest completed day.

To test without account access, run `node --test test/steps.test.mjs`. The tests simulate Garmin responses.
