// Run locally with node --env-file=.env.local scripts/traffic.mjs
// The read-only statistics token must stay outside docs/ and Git.
import { goatCounterSite } from "../docs/core.mjs";

export function windows(now) {
  const end = new Date(now);
  end.setUTCMinutes(0, 0, 0);
  return [1, 24].map(hours => ({
    hours,
    start: new Date(end.getTime() - hours * 3600000).toISOString(),
    end: end.toISOString(),
    threshold: hours === 1 ? 50 : 1000,
  }));
}

export async function traffic(token, site, request = fetch, now = new Date()) {
  if (!token || !/^[a-z0-9-]+$/.test(site)) throw new Error("Missing token or site code");
  return Promise.all(windows(now).map(async ({ hours, start, end, threshold }) => {
    const url = new URL(`https://${site}.goatcounter.com/api/v0/stats/total`);
    url.search = new URLSearchParams({ start, end });
    const response = await request(url, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`GoatCounter returned HTTP ${response.status}`);
    const { total } = await response.json();
    if (!Number.isInteger(total) || total < 0) throw new Error("Invalid visitor total");
    return { hours, start, end, visitors: total, threshold, spike: total >= threshold };
  }));
}

if (import.meta.filename === process.argv[1]) {
  console.log(JSON.stringify(await traffic(process.env.GOATCOUNTER_TOKEN, goatCounterSite)));
}
