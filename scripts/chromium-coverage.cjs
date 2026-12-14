const assert = require("node:assert/strict");
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

module.exports = function saveCoverage(entries, base) {
  const result = [];
  for (const { scriptId, url, source, functions } of entries) {
    if (!url.startsWith(base)) continue;
    // Ignore cache-busting query strings and use the same file URLs as Node.
    const path = new URL(url).pathname.slice(new URL(base).pathname.length);
    if (!/\.m?js$/.test(path)) continue;
    const file = join(__dirname, "../docs", path);
    assert.equal(source, readFileSync(file, "utf8"), "Preview differs from " + path);
    result.push({ scriptId, url: pathToFileURL(file).href, functions });
  }
  assert(result.some(entry => entry.url.endsWith("/docs/app.js")),
    "Missing Chromium coverage for app.js");
  writeFileSync(join(process.env.NODE_V8_COVERAGE, "chromium.json"), JSON.stringify({ result }));
};
