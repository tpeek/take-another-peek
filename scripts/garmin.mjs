import { appendFile } from "node:fs/promises";
import { summarizeWeek } from "../docs/steps.mjs";

const origin = "https://personal.connectapi.garmin.com";
const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Los_Angeles" });

export async function collect(key, request = fetch, now = new Date()) {
  if (!key) throw new Error("Missing Garmin Personal API key");
  // Subtract calendar days from Seattle's local date, even across DST.
  const today = Date.parse(calendar.format(now) + "T00:00:00Z");
  const dates = Array.from({ length: 7 }, (_, i) =>
    new Date(today - (7 - i) * 86400000).toISOString().slice(0, 10));
  const end = dates[6];
  async function send(path, method, authorization) {
    const response = await request(origin + path, {
      method, headers: { Authorization: authorization },
      redirect: "error", signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error("Garmin request failed");
    return response;
  }
  const auth = await send("/personalapitoken-service/personal-api/personal-api-key/token",
    "POST", "ApiKey " + key);
  const token = (await auth.text()).trim();
  if (!token) throw new Error("Missing access token");
  const response = await send(`/usersummary-service/stats/steps/daily/${dates[0]}/${end}`,
    "GET", "Bearer " + token);
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length !== 7) throw new Error("Incomplete week");
  const counts = new Map(rows.map(row => [row.calendarDate, row.totalSteps]));
  const week = { end, steps: dates.map(date => counts.get(date)) };
  summarizeWeek(week);
  return week;
}

if (import.meta.filename === process.argv[1]) {
  try {
    const week = await collect(process.env.GARMIN_API_KEY);
    await appendFile(process.env.GITHUB_OUTPUT, "week=" + JSON.stringify(week) + "\n");
  } catch {
    // Avoid logging any account data, tokens or response bodies.
    console.error("Step sync failed. Check key validity, Garmin sync and availability of seven full days.");
    process.exitCode = 1;
  }
}
