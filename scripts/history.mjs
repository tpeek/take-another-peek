import { readFileSync, writeFileSync } from "node:fs";
import { summarizeWeek } from "../docs/steps.mjs";

const day = 86400000;
const iso = time => new Date(time).toISOString().slice(0,10);

export function snapshot(csv, week) {
  const [header, ...rows] = csv.trimEnd().split(/\r?\n/);
  if (header !== "calendarDate,totalSteps" || rows.length < 7) throw Error("Invalid archive");
  const counts = new Map();
  let last;
  for (const row of rows) {
    const [date, n, ...extra] = row.split(",");
    if (extra.length || !/^\d{1,6}$/.test(n) || +n > 500000 ||
        iso(Date.parse(date)) !== date || date <= last) throw Error("Invalid daily record");
    counts.set(date, +n);
    last = date;
  }
  if (week) {
    const { days } = summarizeWeek(week);
    if (week.end < last || +days[0].date > Date.parse(last)+day) throw Error("Stale or missing week");
    for (const entry of days) counts.set(iso(entry.date), entry.steps);
  }
  const dates = [...counts.keys()];
  const end = dates.at(-1);
  const steps = dates.slice(-7).map((date,i) => {
    if (date !== iso(Date.parse(end)-(6-i)*day)) throw Error("Incomplete final week");
    return counts.get(date);
  });
  let total = 0, streak = 0, longest = 0, bestDate = dates[0], previous;
  for (const [date,n] of counts) {
    if (Date.parse(date)-previous !== day) streak = 0;
    streak = n >= 10000 ? streak+1 : 0;
    longest = Math.max(longest, streak);
    if (n > counts.get(bestDate)) bestDate = date;
    total += n;
    previous = Date.parse(date);
  }
  // Extend the window backwards one recorded day at a time, as in the spreadsheet.
  let balance = 0, deficit = 0, earliest = null, continuous = null;
  for (const date of dates.reverse()) {
    balance += counts.get(date)-10000;
    if (balance >= 0) {
      earliest = date;
      if (!deficit) continuous = date;
    }
    deficit = Math.max(deficit, -balance);
  }
  const history = { start: dates.at(-1), days: counts.size, total, streak, longest,
    bestDate, best: counts.get(bestDate), earliest, continuous, deficit };
  return {
    csv: [header,...Array.from(counts, pair => pair.join(","))].join("\n")+"\n",
    data: { end, steps, history },
  };
}

if (import.meta.filename === process.argv[1]) {
  const [source, destination, archive] = process.argv.slice(2);
  const result = snapshot(readFileSync(source,"utf8"), process.env.WEEK && JSON.parse(process.env.WEEK));
  writeFileSync(destination, JSON.stringify(result.data)+"\n");
  if (archive) writeFileSync(archive, result.csv);
}
