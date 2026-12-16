# Security

[Report a vulnerability privately](https://github.com/tpeek/take-another-peek/security/advisories/new).
If the form is unavailable, contact Tyler through [LinkedIn](https://www.linkedin.com/in/tylerpeek/).
Include the affected URL and steps to reproduce. Keep private data and credentials out of public issues, logs and browser traces.

GitHub Pages publishes `docs/` and the running data branch is public. Keep Garmin credentials in GitHub Actions secrets. Only the collection job needs the Garmin key. The separate publish job writes validated data.

CodeQL checks JavaScript and GitHub Actions. Dependabot reviews npm and Actions weekly. The Node job runs `npm audit` and fails on high or critical advisories.
