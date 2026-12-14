const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const site = "https://tylerpeek.com/";
const data = "https://raw.githubusercontent.com/tpeek/take-another-peek/running-data/steps.json";
const docs = join(__dirname, "../docs");

module.exports = async function checkEntry(page, navigate, base) {
  const pixels = [];
  const requests = [];
  const localOrigin = new URL(base).origin;
  const siteOrigin = new URL(site).origin;
  // This final set of navigations is fully intercepted, including subresources.
  await page.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === localOrigin) return route.fallback();
    if (url.origin === "https://tylerpeek.goatcounter.com" && url.pathname === "/count") {
      pixels.push(request);
      return route.fulfill({ status: 204 });
    }
    if (url.href === data) {
      requests.push(request);
      const snapshot = require("../docs/steps.json");
      return route.fulfill({
        headers: { "Access-Control-Allow-Origin": "*" },
        json: { ...snapshot, history: { ...snapshot.history, total: snapshot.history.days * 10000 } },
      });
    }
    if (url.origin !== siteOrigin) return route.abort();
    const path = join(docs, url.pathname, url.pathname.endsWith("/") ? "index.html" : "");
    if (url.pathname === "/gallery/") {
      // Simulate a new design with no optional row art via an import map.
      const fixture = encodeURIComponent('export const name = "Minimal"');
      const imports = { "/designs/editorial.js": "data:text/javascript," + fixture };
      const body = readFileSync(path, "utf8");
      return route.fulfill({ contentType: "text/html", body: body.replace(
        '<script type="module"', `<script type="importmap">${JSON.stringify({ imports })}</script><script type="module"`) });
    }
    return route.fulfill({ path });
  });
  await page.addInitScript(() => {
    const params = new URLSearchParams(location.search);
    Object.defineProperty(navigator, "globalPrivacyControl", { value: params.has("gpc") });
    Object.defineProperty(navigator, "doNotTrack", { value: params.has("dnt") ? "1" : "0" });
    if (params.has("demo")) Object.defineProperty(window, "sessionStorage", {
      get() { throw new DOMException("Disabled", "SecurityError"); },
    });
  });

  await navigate(base + "?ui=running&demo");
  assert.equal(await page.textContent(".run-log h2"), "Sample data / Steps");
  assert.equal(await page.textContent(".run-log output"), "75,873");
  assert.equal(requests.length, 0);

  await navigate(site + "?ui=running&private=omit");
  await page.getByText(/10K average reached/).waitFor();
  assert.equal(requests.length, 1);
  assert.equal(requests[0].headers().referer, undefined);
  assert.equal(pixels.length, 1);
  const pixel = new URL(pixels[0].url());
  assert.equal(pixel.searchParams.get("p"), "/");
  assert.deepEqual([...pixel.searchParams.keys()].sort(), ["p", "rnd"]);
  assert.equal(pixels[0].headers().referer, undefined);
  await page.click("#views");
  await page.click("#mix");

  for (const flag of ["gpc", "dnt"]) {
    await navigate(site + "?ui=swiss&" + flag);
    await page.locator("body.swiss").waitFor();
    assert.equal(pixels.length, 1);
  }
  await navigate(site + "gallery/");
  assert.equal(pixels.length, 2);
  assert.equal(new URL(pixels[1].url()).searchParams.get("p"), "/gallery/");
  const minimal = page.locator('[data-theme="press"]');
  assert.match(await minimal.textContent(), /Minimal/);
  assert.equal(await minimal.locator(".motif").innerHTML(), "");
  await page.evaluate(() => {
    sessionStorage.active = "lab";
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  assert.equal(await page.textContent('#designs [data-theme="lab"] small'), "Current");
};
module.exports.site = site;
