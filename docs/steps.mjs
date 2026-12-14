// Public data contains only a week-ending date and seven daily counts, oldest first.
export function summarizeWeek(data) {
  if (!data || typeof data.end !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.end) ||
      !Array.isArray(data.steps) || data.steps.length !== 7 ||
      !data.steps.every(n => Number.isSafeInteger(n) && n >= 0 && n <= 500000))
    throw new Error("Invalid step log");
  const end = new Date(data.end + "T00:00:00Z");
  if (!Number.isFinite(+end) || end.toISOString().slice(0,10) !== data.end)
    throw new Error("Invalid week ending date");
  const total = data.steps.reduce((sum,n) => sum + n, 0);
  const days = data.steps.map((steps,i) => ({
    date: new Date(+end - (6-i)*86400000), steps,
  }));
  return { days, total, average: Math.round(total / 7), best: Math.max(...data.steps) };
}
