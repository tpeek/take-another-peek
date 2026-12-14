import { summarizeWeek } from "../steps.mjs";
import { body, nameTag, sections, topics } from "../profile.js";

export const name = "Running";
const lanes = Array.from({ length: 8 }, (_, i) => {
  const r = 65 + i * 28;
  return `<path d="M-10 ${r-12}H126a${r} ${r} 0 0 0 ${r} -${r}V-15"/>`;
}).join("");

const stripes = '<path fill="currentColor" d="M0 40 21 0h14L14 40zm22 0L43 0h14L36 40zm22 0L65 0h14L58 40z"/>';
export const rowArt = `<svg viewBox="0 0 80 40">${stripes}</svg>`;

const track = `<svg class="track" viewBox="0 0 480 314" aria-hidden="true">
  <rect width="480" height="314" fill="#fa512e"/>
  <g fill="none" stroke="#ffe8bd" stroke-width="2">${lanes}</g>
  <path stroke="#ffe8bd" stroke-width="5" d="M50 52v198"/>
  <g fill="#fff5de" font-family="Arial,sans-serif" font-size="20" font-weight="bold" font-style="italic">
    ${Array.from({length:7},(_,i)=>`<text x="24" y="${74+i*28}">${i+1}</text>`).join("")}
  </g>
  <g fill="#171a34">
    <!-- Back arm, trailing leg and spikes -->
    <path d="m279 88-64-2-41 35-18 6 11 7 18-3 39-23 45 11z"/>
    <path d="m223 173-44 44-67-10-8 16 79 23q8 2 16-5l54-45z"/>
    <path fill="#ebff63" d="m112 205-11-9-23 48q3 9 12-2l23-23z"/>
    <!-- Forward stride -->
    <path d="m219 171 34-16 62 26q9 4 8 14l-9 66-17-1-2-56-65-6z"/>
    <path fill="#ebff63" d="m296 255-5 21 58 3q2-7-13-11l-23-13z"/>
    <path d="m219 149-18 27 41 34 19-21 15 4 13-29-36-18z"/>
    <!-- Singlet, neck, head and visor -->
    <path d="m270 83 23-2 13 19-39 49-9 16-48-15 21-26z"/>
    <path d="m279 88 16-24 16 10-12 24z"/>
    <path d="M292 58q0-22 21-22 22 2 19 24l3 10-6 1-7 15-17-5-14-12z"/>
    <path fill="#ebff63" d="m290 57 41-6 19 3-2 3-57 6z"/>
    <path fill="#fff5de" d="m263 98 27 12-22 32-27-12z"/>
    <path d="M267 107h13l-3 5-16 16-5-3 16-14h-8z"/>
    <!-- Leading arm -->
    <path d="M285 91q-12 6-2 21l39 30q6 6 14 0l42-42 10-3 6-16-7-4-14 12-42 30-31-27q-7-6-15-1z"/>
  </g>
  <g stroke="#171a34" stroke-width="4" class="pace-lines">
    <path d="M86 155h98m-71 12h56m-88 12h46"/>
  </g>
</svg>`;

export function render() {
  return `<div class="run-banner">
    <div class="run-bio"><span>${rowArt} Seattle, WA</span>${nameTag}
      <p>Software engineer &amp; engineering leader</p>
    </div>${track}
  </div>
  <section class="run-log" aria-label="Step log"><p>Loading step log…</p></section>
  <section class="run-profile" aria-label="Profile">
    ${topics.map((id,i)=>`<details><summary><span>${String(i+1).padStart(2,"0")}</span>${sections[id].title}</summary>${body(id)}</details>`).join("")}
  </section>`;
}

const count = new Intl.NumberFormat("en-US");
const calendar = options => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
const weekday = calendar({ weekday: "short" });
const monthDay = calendar({ month: "short", day: "numeric" });
const dayLabel = calendar({ weekday: "long", month: "short", day: "numeric" });
const dateRange = calendar({ month: "short", day: "numeric", year: "numeric" });

function paint(log, data, demo, preview) {
  const { days, total, average, best } = summarizeWeek(data);
  const captions = [`Daily avg · ${count.format(average)}`, `Best · ${count.format(best)}`];
  log.innerHTML = `<div>
    <h2>${demo ? "Sample data" : "Garmin Connect"} / Steps</h2>
    <p class="run-dates">${dateRange.formatRange(days[0].date, days[6].date)}</p>
    <div>
      <small>Week total</small>
      <output>${count.format(total)}</output>
    </div>
    <p class="run-metrics">${captions.join(" &nbsp; / &nbsp; ")}</p>
  </div>
  <div class="run-chart" role="group" aria-label="Daily steps. Select a day again for the weekly total.">
    ${days.map(({date,steps}) => `<button type="button" aria-pressed="false" aria-label="${count.format(steps)} ${weekday.format(date)} · ${monthDay.format(date)} · steps">
      <span class="step-count">${count.format(steps)}</span>
      <i style="--ratio:${steps/Math.max(1,best)}"></i>
      <b>${weekday.format(date)}</b></button>`).join("")}
  </div>`;
  if (preview) return;
  const buttons = log.querySelectorAll("button");
  buttons.forEach((button,i) => {
    button.onclick = () => {
      const selected = button.getAttribute("aria-pressed") !== "true";
      buttons.forEach(b => b.setAttribute("aria-pressed", selected && b === button));
      log.querySelector("small").textContent = selected ? dayLabel.format(days[i].date) : "Week total";
      log.querySelector("output").textContent = count.format(selected ? days[i].steps : total);
    };
  });
}

export function setup({ preview }) {
  const log = document.querySelector(".run-log");
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const demo = local && new URLSearchParams(location.search).has("demo");
  if (demo) {
    paint(log, { end: "2026-12-12", steps: [8231, 13200, 6910, 10426, 15990, 8512, 12604] }, true, preview);
    return;
  }
  const waiting = () => {
    log.innerHTML = "<div><h2>Step log</h2><p>Waiting for the first Garmin sync.</p></div>";
  };
  if (local) return waiting();
  const controller = new AbortController();
  // The data branch updates independently of Pages. Never send the page URL.
  const timeout = setTimeout(() => controller.abort(), 8000);
  fetch("https://raw.githubusercontent.com/tpeek/take-another-peek/running-data/steps.json", {
    signal: controller.signal, referrerPolicy: "no-referrer", credentials: "omit",
  })
    .then(response => {
      if (response.status === 404) return null;
      if (!response.ok) throw new Error("Step log unavailable");
      return response.json();
    })
    .then(data => {
      if (data === null) return waiting();
      paint(log, data, false, preview);
    })
    .catch(() => {
      if (log.isConnected) log.textContent = "The step log is unavailable right now.";
    })
    .finally(() => clearTimeout(timeout));
  return () => controller.abort();
}
