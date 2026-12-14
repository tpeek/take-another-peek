import { readFileSync } from "node:fs";

const minimum = 95;
const path = process.argv[2] ?? "reports/coverage/coverage-summary.json";
const { total } = JSON.parse(readFileSync(path === "-" ? 0 : path, "utf8"));

for (const metric of ["statements", "branches", "functions", "lines"]) {
  const pct = total?.[metric]?.pct;
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
    console.error(`Missing or invalid coverage for ${metric}`);
    process.exitCode = 1;
  } else if (pct < minimum) {
    console.error(`${metric} coverage ${pct}% is below the ${minimum}% minimum`);
    process.exitCode = 1;
  } else {
    console.log(`${metric} coverage ${pct}% meets the ${minimum}% minimum`);
  }
}
