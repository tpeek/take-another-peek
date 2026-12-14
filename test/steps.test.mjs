import test from "node:test";
import assert from "node:assert/strict";
import { summarizeWeek } from "../docs/steps.mjs";

test("The step week crosses calendar years and includes real zero days", () => {
  const { days, total, average, best } = summarizeWeek({
    end: "2026-01-02", steps: [0, 2200, 3300, 6600, 10000, 8000, 9800],
  });
  assert.equal(days[0].date.toISOString().slice(0,10), "2025-12-27");
  assert.equal(total, 39900);
  assert.equal(average, 5700);
  assert.equal(best, 10000);
});

test("Missing or invalid Garmin values must never become a zero day", () => {
  const week = {end:"2026-03-11", steps:Array(7).fill(0)};
  assert.equal(summarizeWeek(week).total, 0);
  for (const patch of [{end:"2026-02-31"}, {steps:[1]}, ...[null, -1, 1.5, "2", 500001].map(n => ({steps:Array(7).fill(n)}))]) {
    assert.throws(() => summarizeWeek({...week,...patch}));
  }
});

import { collect } from "../scripts/garmin.mjs";

test("Garmin request uses Seattle calendar days and drops unrelated data", async () => {
  const calls = [];
  const rows = Array.from({length:7}, (_,i) => ({
    calendarDate: "2026-03-" + String(i+5).padStart(2,"0"),
    totalSteps: i, totalDistance: 128, stepGoal: 10000,
  })).reverse();
  const request = async (url, options) => {
    calls.push([url, options.method, options.headers.Authorization]);
    return options.method === "POST" ? new Response("demo-token") : Response.json(rows);
  };
  const now = new Date("2026-03-13T01:00:00Z");
  assert.deepEqual(await collect("test", request, now), {
    end:"2026-03-11", steps:[0,1,2,3,4,5,6],
  });
  assert.equal(calls[0][2], "ApiKey test");
  assert.equal(calls[1][2], "Bearer demo-token");
  assert.match(calls[1][0], /steps\/daily\/2026-03-05\/2026-03-11$/);
  rows[1] = rows[0];
  await assert.rejects(collect("test", request, now));
  rows.pop();
  await assert.rejects(collect("test", request, now));
  await assert.rejects(collect("test", async () => new Response(null, { status: 401 })));
});

import { readFileSync } from "node:fs";
import { snapshot } from "../scripts/history.mjs";

const seed = readFileSync(new URL("../data/steps.csv", import.meta.url), "utf8");
test("The corrected Fitbit archive reproduces the checked-in preview", () => {
  const { data, csv } = snapshot(seed);
  assert.equal(csv, seed);
  assert.deepEqual(data, JSON.parse(readFileSync(new URL("../docs/steps.json", import.meta.url))));
  assert.deepEqual(data.history, {
    start: "2016-06-16", days: 3824, total: 37958593, streak: 665, longest: 665,
    bestDate: "2017-07-01", best: 101266, earliest: "2017-04-13",
    continuous: "2022-07-20", deficit: 779495,
  });
});

test("Revised Garmin days replace overlaps, append once and never silently skip days", () => {
  const week = { end: "2026-12-13", steps: [10804,11099,11034,11352,13203,11308,9999] };
  const next = snapshot(seed, week);
  assert.equal(next.data.history.total, 37968593);
  assert.equal(next.data.history.streak, 0);
  assert.equal(next.data.history.longest, 665);
  assert.equal(next.data.history.continuous, null);
  assert.deepEqual(snapshot(next.csv, week), next);
  for (const end of ["2026-12-11", "2026-12-20"])
    assert.throws(() => snapshot(seed, { ...week, end }));
});

test("Missing dates break streaks and exact 10K days count", () => {
  const rows = [1,2,3,5,6,7,8,9,10,11].map(n => "2026-01-"+String(n).padStart(2,"0")+",10000");
  const csv = ["calendarDate,totalSteps",...rows].join("\n");
  const h = snapshot(csv).data.history;
  assert.equal(h.streak, 7);
  assert.equal(h.total, 100000);
  assert.equal(h.continuous, "2026-01-01");
  assert.throws(() => snapshot(csv+"\n"+rows.at(-1)));
  assert.throws(() => snapshot(csv.replace("10000","-1")));
});
