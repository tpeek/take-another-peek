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
