# Take Another Peek

What happens if a portfolio changes its interface every time you refresh?

Designing and building a website used to take days. With AI, now it takes seconds. Why decide on a single portfolio website when you can have dozens? In this project, the content stays pretty much the same while the layout, typography and interactions change. Click the title to shuffle, pin one to keep it on reload, or open the gallery to compare designs.

| Design | Try it | URL parameter |
| --- | --- | --- |
| Ride | Scrub through a 7,400-mile bike ride. | `?ui=trail` |
| Terminal | Type `help` to explore the simulated shell. | `?ui=terminal` |
| Editorial | Read the profile as a two-column spread. | `?ui=press` |
| Swiss | Expand the typography-led sections. | `?ui=swiss` |
| Playground | Change the typeface, color, corner radius and theme. | `?ui=lab` |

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
4. Check the design with a keyboard and at phone widths. Test a pinned refresh, Shuffle and both gallery views. Update the design table and page descriptions.

[core.mjs](docs/core.mjs) handles routing and random selection. The current tab keeps the remaining designs in session storage. Each shuffle replaces the main content in place. Grid previews load on demand.

## Hosting

GitHub Pages serves the `docs/` folder on `main`. Both HTML entry points use relative asset paths so the site can run under a project path or on a custom domain.

## License

The source code and UI implementation are available under the [MIT License](LICENSE). Tyler Peek's personal profile copy are excluded from that license. Please replace them when adapting the portfolio.
