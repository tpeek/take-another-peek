import test from "node:test";
import assert from "node:assert/strict";
import { traffic } from "../scripts/traffic.mjs";

test("Spike checks use completed hours and flag the threshold inclusively", async () => {
  const counts = [50, 999];
  const request = async (url, options) => {
    assert.equal(url.origin, "https://example.goatcounter.com");
    assert.equal(options.headers.Authorization, "Bearer demo");
    return Response.json({ total: counts.shift() });
  };
  const [hour, day] = await traffic("demo", "example", request, new Date("2026-12-13T00:05Z"));
  assert.equal(hour.start, "2026-12-12T23:00:00.000Z");
  assert.equal(day.start, "2026-12-12T00:00:00.000Z");
  assert.equal(day.end, "2026-12-13T00:00:00.000Z");
  assert.equal(hour.spike, true);
  assert.equal(day.spike, false);
});

test("A failed API request never looks like zero traffic", async () => {
  const denied = async () => new Response(null, { status: 403 });
  await assert.rejects(traffic("demo", "example", denied), /HTTP 403/);
});

for (const [hour, day, hourlyAlert, dailyAlert] of [
  [0, 0, false, false],
  [49, 999, false, false],
  [50, 999, true, false],
  [49, 1000, false, true],
  [50, 1000, true, true],
  [51, 1001, true, true],
]) {
  test(`Simulated traffic of ${hour} hourly and ${day} daily visitors`, async () => {
    // Match by the requested interval so swapped or partial windows fail.
    const request = async ({ searchParams }) => {
      assert.equal(searchParams.get("end"), "2026-12-16T08:00:00.000Z");
      const totals = new Map([
        ["2026-12-16T07:00:00.000Z", hour],
        ["2026-12-15T08:00:00.000Z", day],
      ]);
      return Response.json({ total: totals.get(searchParams.get("start")) });
    };
    const results = await traffic("demo", "example", request, new Date("2026-12-16T08:37Z"));
    assert.deepEqual(results.map(r => [r.hours, r.visitors, r.spike]), [
      [1, hour, hourlyAlert],
      [24, day, dailyAlert],
    ]);
  });
}

test("Invalid visitor counts cannot produce an alert or a quiet result", async () => {
  for (const total of [null, -1, 0.5, "1000"]) {
    const request = async () => Response.json({ total });
    await assert.rejects(traffic("demo", "example", request), /Invalid visitor total/);
  }
});
