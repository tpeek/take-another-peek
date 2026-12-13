import test from "node:test";
import assert from "node:assert/strict";
import { draw, routes } from "../docs/core.mjs";
const ids = ["trail", "terminal", "press", "swiss", "lab"];
test("Every design appears once per round, including across reloads", () => {
  let current,
    deck = [];
  for (let round = 0; round < 10; round++) {
    const seen = new Set();
    for (const _ of ids) {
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
