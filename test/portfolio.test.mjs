import test from "node:test";
import assert from "node:assert/strict";
import { analyticsPath, draw, routes } from "../docs/core.mjs";
const ids = ["trail", "terminal", "press", "swiss", "lab"];
test("Every design appears once per round, including across reloads", () => {
  let current,
    deck = [];
  for (let round = 0; round < 10; round++) {
    const seen = new Set();
    for (let i = 0; i < ids.length; i++) {
      const result = draw(ids, current, deck, () => 0.45);
      assert.notEqual(result.id, current);
      seen.add(result.id);
      current = result.id;
      deck = JSON.parse(JSON.stringify(result.remaining));
    }
    assert.equal(seen.size, ids.length);
  }
});
test("Shuffle skips stale entries and the pinned design", () => {
  assert.equal(draw(ids, "trail", ["old", "trail", "lab"]).id, "lab");
});
for (const base of ["/", "/take-another-peek/"]) {
  test("Gallery and pinned links under " + base, () => {
    const location = { pathname: base };
    const { home, isGallery } = routes(
      "https://example.org" + base + "app.js",
      location,
    );
    assert.equal(home, base);
    assert.equal(isGallery(), false);
    location.pathname = base + "gallery/";
    assert.equal(isGallery(), true);
    location.pathname = new URL(
      home + "?ui=lab",
      "https://example.org",
    ).pathname;
    assert.equal(isGallery(), false);
  });
}

test("Analytics excludes preview frames, local development and unrelated hosts", () => {
  for (const address of [
    "https://tylerpeek.com/?ui=seattle&preview",
    "http://127.0.0.1:8475/",
    "https://tylerpeek.com.example.org/",
  ]) {
    assert.equal(analyticsPath(new URL(address), false, false), null);
  }
  assert.equal(analyticsPath(new URL("https://tylerpeek.com/"), true, false), null);
});

test("Analytics reports only the entry page", () => {
  const url = new URL("https://tylerpeek.com/?ui=terminal&private=value#fragment");
  assert.equal(analyticsPath(url, false, false), "/");
  assert.equal(analyticsPath(new URL("https://www.tylerpeek.com/gallery/"), false, true), "/gallery/");
});

test("Shuffle recovers from a non-array deck and a single available theme", () => {
  assert.deepEqual(draw(["a", "b"], "a", { stale: true }), { id: "b", remaining: ["a"] });
  assert.deepEqual(draw(["a"], "a", []), { id: "a", remaining: [] });
});
