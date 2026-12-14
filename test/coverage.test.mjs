import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const script = fileURLToPath(new URL("../scripts/check-coverage.mjs", import.meta.url));
const metrics = ["statements", "branches", "functions", "lines"];

function check(overrides = {}) {
  const total = Object.fromEntries(metrics.map(key => [key, { pct: 95 }]));
  return spawnSync(process.execPath, [script, "-"], {
    input: JSON.stringify({ total: { ...total, ...overrides } }),
    encoding: "utf8",
  });
}

test("Coverage passes at exactly 95% for every metric", () => {
  const result = check();
  assert.equal(result.status, 0, result.stderr);
});

for (const metric of metrics) {
  test(`Coverage fails when only ${metric} falls to 94.99%`, () => {
    const result = check({ [metric]: { pct: 94.99 } });
    assert.equal(result.status, 1);
    assert(result.stderr.includes(`${metric} coverage 94.99% is below the 95% minimum`));
  });
}

test("Missing and nonnumeric coverage cannot pass", () => {
  const result = check({ functions: undefined, lines: { pct: "Unknown" } });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /invalid coverage for functions/);
  assert.match(result.stderr, /invalid coverage for lines/);
});
