# Contributing to Take Another Peek

## Run locally

Serve the static files from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the portfolio](http://127.0.0.1:8000/) or [the gallery](http://127.0.0.1:8000/gallery/). No install or build step is needed. Run `node --test` with Node 22 or later to check shuffling and routing.

## Add a design

1. In [app.js](docs/app.js), add an entry to `entries` with a stable key, display name and template function. Reuse the shared profile copy. The key becomes the pinned URL parameter and the body class.
2. Scope styles to that class in [style.css](docs/style.css). Add a matching list row using the design's `data-theme` and an optional illustration in `rowArt`.
3. Initialize interactions in `render`. Stop animations when the design leaves the page, respect reduced motion and keep gallery previews static.
4. Check the design with a keyboard and at phone widths. Test a pinned refresh, Shuffle and both gallery views. Update the design count and table in the [README](README.md) and the descriptions in [index.html](docs/index.html) and [gallery/index.html](docs/gallery/index.html).

## How it works

[core.mjs](docs/core.mjs) handles routing and random selection. The current tab keeps the remaining designs in session storage. Each shuffle replaces the main content in place. Grid previews load on demand.

## Hosting

GitHub Pages serves the `docs/` folder on `main`. Both HTML entry points use relative asset paths so the site can run under a project path or on a custom domain.
