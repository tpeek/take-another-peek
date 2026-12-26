import { summarizeWeek } from "../steps.mjs";
import { body, nameTag, sections, topics } from "../profile.js";

export const name = "Running";
const stripes = '<path fill="currentColor" d="M0 40 21 0h14L14 40zm22 0L43 0h14L36 40zm22 0L65 0h14L58 40z"/>';
export const rowArt = `<svg aria-hidden="true" viewBox="0 0 80 40">${stripes}</svg>`;

const track = `<div class="run-scene">
  <canvas width="128" height="84" aria-hidden="true"></canvas>
  <button class="scene-motion" type="button" hidden></button>
</div>`;

function pocketRacer(preview) {
  const ctx = document.querySelector(".run-scene canvas").getContext("2d");
  const control = document.querySelector(".run-scene button");
  const navy = "#171a34", grey = "#bec4ca", cream = "#fff9ea", skin = "#ffb17b";
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  // Square brushes keep diagonals on the pixel grid.
  function stroke(x, y, u, v, width, color) {
    const n = Math.max(Math.abs(u-x), Math.abs(v-y), 1);
    for (let i = 0; i <= n; i++) {
      box(x+(u-x)*i/n - (width>>1), y+(v-y)*i/n - (width>>1), width, width, color);
    }
  }

  function forest(t) {
    const night = document.documentElement.hasAttribute("data-dark");
    box(0,0,128,84,night ? "#34336a" : "#ff875c");
    box(0,29,128,34,night ? "#776396" : "#ffb673");
    for (let y=-13; y<=13; y++) {
      const r = Math.round(Math.sqrt(182-y*y));
      box(95-r,22+y,2*r,1,"#fff2ad");
    }
    if (night) {
      for (const [x,y] of [[6,15],[15,4],[28,11],[39,6],[61,22],[53,12],[73,4],[118,8]]) {
        box(x,y,1,1,cream);
      }
    } else for (const [x,y] of [[8,14],[106,26],[31,8]]) {
      box(x,y,17,2,cream);
      box(x+5,y-2,8,2,cream);
    }
    // Repeat each layer over 128 pixels, with the closer trees moving faster.
    for (let layer=0; layer<2; layer++) {
      const color = night ? (layer ? "#11253e" : "#365277") : (layer ? "#10434a" : "#47867a");
      const base = layer ? 62 : 54;
      box(0,base,128,8,color);
      const gap = layer ? 32 : 16;
      for (let i=0; i<128/gap; i++) {
        const h = (layer ? 34 : 16) + (i*11+7)%19;
        const x = (i*gap+12-Math.floor(t/(layer ? 1 : 3))) & 127;
        for (const cx of [x-128,x,x+128]) {
          if (cx < -17 || cx > 145) continue;
          box(cx-1,base-h+5,3,h-4,color);
          for (let y=0; y<h-5; y+=2) {
            const r = 1+Math.floor(y*.21)+(y%12>>1);
            box(cx-r,base-h+y,2*r+1,2,color);
            if (layer) box(cx-r,base-h+y,r,2,night ? "#194359" : "#19615b");
          }
        }
      }
    }
    box(0,62,128,3,night ? "#5baf9d" : "#9dc951");
    box(0,65,128,19,night ? "#513e5d" : "#885239");
    box(0,66,128,1,night ? "#86658b" : "#bb8051");
    for (let i=0; i<32; i++) {
      box((i*23-t*3)&127,68+i*7%16,i%4+1,1,night ? (i%2 ? "#342d4a" : "#76597a") : (i%2 ? "#633c30" : "#ae704a"));
    }
    // Wrap the pools at the trail edges so they scroll with the dirt.
    for (const [start,y,w] of [[6,72,23],[43,80,17],[94,69,26]]) {
      const offset = (start-t*3)&127;
      for (const x of [offset-128,offset]) {
        box(x+3,y-1,w-6,5,"#58392e");
        box(x,y,w,3,"#58392e");
        box(x+2,y,w-4,2,"#79a6ae");
        box(x+5,y+2,w-10,1,"#507885");
        box(x+4,y,5,1,"#ffdfb2");
        box(x+w-8,y+1,4,1,"#c5e4da");
      }
    }
    box(46,75,34,2,"#50332b");
  }

  // Knee, ankle, elbow and fist offsets for one side of a ten-frame stride.
  const poses = [
    [11,5,15,17, -12,6,-6,14], [8,9,10,20, -10,8,-3,15],
    [4,11,3,22, -4,10,5,12], [0,12,-4,22, 1,10,10,9],
    [-5,11,-12,20, 5,9,14,6], [-9,9,-20,10, 9,8,17,-1],
    [-7,10,-17,5, 6,9,15,3], [-2,11,-12,6, 2,10,11,7],
    [5,9,-4,13, -3,10,6,11], [10,5,7,16, -10,8,-3,14],
  ];
  // Side profile, one character per pixel.
  const colors = { h: navy, r: "#42446b", s: skin, d: "#df7954", w: cream };
  const face = [
    ".......hhh....hh...",
    "....hhhhhhhhhhh....",
    "...hhrrrrhhhhhhhh..",
    "..hhrrhhhhhhhhhhhh.",
    "hhhhhhhhhhhhhhhh...",
    ".hhhhhhhhhhsshhh...",
    "..hhhhhhhsssssss...",
    ".hhhhhhhsssshhhss..",
    ".hhhhhhssssssssss..",
    "..hhhssssssswwhss..",
    "..hhsdsssssswhhss..",
    "..hhsddssssswhhsss.",
    "...hhsssssssssssssd",
    "...hhdssssssssssd..",
    "....ddssssssshwww..",
    ".....ddssssssshhs..",
    ".....sddssssssss...",
    ".....sssddddddd....",
  ];
  function draw(t) {
    forest(t);
    ctx.save();
    ctx.translate(62, [49,51,50,50,51][t%5]);
    function limbs(back) {
      const [k,l,x,y,e,f,u,v] = poses[(t+(back?5:0))%10];
      const tone = back ? "#d97656" : skin;
      stroke(k,l,x,y,4,tone);
      stroke(0,0,k,l,5,tone);
      stroke(0,0,Math.round(k*.52),Math.round(l*.52),7,back ? "#313858" : navy);
      box(x-2,y-3,5,4,cream);
      box(x-3,y,8,4,grey);
      box(x+5,y+1,3,3,grey);
      box(x-3,y+2,4,2,"#858d9a");
      box(x-3,y+4,11,1,navy);
      const shoulder = back ? 7 : 4;
      stroke(shoulder,-16,shoulder+e,-16+f,4,tone);
      stroke(shoulder+e,-16+f,shoulder+u,-16+v,3,tone);
      box(shoulder+u-2,-18+v,4,4,tone);
      stroke(shoulder,-16,shoulder+Math.round(e*.32),-16+Math.round(f*.32),6,
        back ? "#bc372d" : "#ed4427");
    }
    limbs(true);
    box(-5,-2,10,6,navy);
    box(5,-24,5,6,skin);
    // Taper the shirt from the shoulders to the waistband.
    for (let i=0; i<19; i++) {
      const left = Math.floor((18-i)/3)-5;
      const width = i<2 ? 9 : i<9 ? 12 : i<13 ? 11 : 10;
      box(left,i-20,width,1,"#ff602e");
      box(left,i-20,2,1,"#ca3926");
    }
    box(5,-20,5,1,cream);
    box(-5,-3,10,1,"#ffb673");
    const blink = t % 41 === 33;
    face.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const eye = blink && x >= 12 && x <= 14 && y >= 9 && y <= 11;
        const color = eye ? (y === 11 ? navy : skin) : colors[row[x]];
        if (color) box(x, y-40, 1, 1, color);
      }
    });
    limbs(false);
    ctx.restore();
  }
  let tick = 0, timer;
  // Repaint even a paused runner or a static gallery preview, at the same stride.
  const repaint = () => draw(tick);
  repaint();
  document.addEventListener("themechange", repaint);
  const stopRepaint = () => document.removeEventListener("themechange", repaint);
  if (preview) return stopRepaint;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function play(active) {
    clearInterval(timer);
    timer = active ? setInterval(() => draw(++tick), 110) : null;
    control.hidden = false;
    control.classList.toggle("paused", !active);
    control.setAttribute("aria-label", active ? "Pause runner" : "Play runner");
  }
  const reset = () => play(!motion.matches);
  reset();
  motion.addEventListener("change", reset);
  control.onclick = () => play(!timer);
  return () => {
    clearInterval(timer);
    stopRepaint();
    motion.removeEventListener("change", reset);
  };
}

export function render() {
  return `<div class="run-banner">
    <div class="run-bio"><span>${rowArt} Seattle, WA</span>${nameTag}
      <p>Software engineer &amp; engineering leader</p>
    </div>${track}
  </div>
  <div class="visually-hidden" role="status" aria-atomic="true" id="step-status"></div>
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

function records(h, end) {
  const format = n => count.format(n);
  const date = value => dateRange.format(new Date(value+"T00:00:00Z"));
  const target = h.days * 10000;
  const progress = 100 * h.total / target;
  const gap = Math.max(0, target-h.total);
  return `<section class="run-records" aria-label="Step history">
    <div class="record-heading"><h2>Personal records</h2>
      <small>Fitbit + Garmin · Through ${date(end)}</small></div>
    <dl>
      <div><dt>10K streak</dt><dd>${format(h.streak)} days</dd>
        <dd>Longest · ${format(h.longest)} days</dd></div>
      <div><dt>Most steps in a day</dt><dd>${format(h.best)}</dd>
        <dd>${date(h.bestDate)}</dd></div>
      <div><dt>Total steps</dt><dd>${format(h.total)}</dd>
        <dd>Since ${date(h.start)}</dd></div>
    </dl>
    <div class="record-goal">
      <strong>${format(Math.round(h.total/h.days))} steps a day</strong>
      <span>${progress.toFixed(2)}% of 10,000</span>
    </div>
    <div class="record-meter" aria-hidden="true"><div style="width:${Math.min(100,progress)}%"></div></div>
    <p>${gap ? format(gap)+" extra steps to reach a 10K average" : "10K average reached"} across ${format(h.days)} recorded days.</p>
  </section>`;
}

function paint(log, data, demo, preview, status) {
  const { days, total, average, best } = summarizeWeek(data);
  const captions = [`Daily avg · ${count.format(average)}`, `Best · ${count.format(best)}`];
  log.innerHTML = `<div>
    <h2>${demo ? "Sample data" : "Garmin Connect"} / Steps</h2>
    <p class="run-dates">${dateRange.formatRange(days[0].date, days[6].date)}</p>
    <div>
      <small>Week total</small>
      <output aria-live="off">${count.format(total)}</output>
    </div>
    <p class="run-metrics">${captions.join(" &nbsp; / &nbsp; ")}</p>
  </div>
  <div class="run-chart" role="group" aria-label="Daily steps. Select a day again for the weekly total.">
    ${days.map(({date,steps}) => `<button type="button" aria-pressed="false" aria-label="${count.format(steps)} ${weekday.format(date)} · ${monthDay.format(date)} · steps">
      <span class="step-count">${count.format(steps)}</span>
      <i style="--ratio:${steps/Math.max(1,best)}"></i>
      <b>${weekday.format(date)}</b></button>`).join("")}
  </div>`;
  if (data.history) log.insertAdjacentHTML("afterend", records(data.history, data.end));
  if (preview) return;
  const announce = () => {
    const label = log.querySelector("small").textContent;
    const value = log.querySelector("output").textContent;
    status.textContent = label + ", " + value + " steps.";
  };
  announce();
  const buttons = log.querySelectorAll("button");
  buttons.forEach((button,i) => {
    button.onclick = () => {
      const selected = button.getAttribute("aria-pressed") !== "true";
      buttons.forEach(b => b.setAttribute("aria-pressed", selected && b === button));
      log.querySelector("small").textContent = selected ? dayLabel.format(days[i].date) : "Week total";
      log.querySelector("output").textContent = count.format(selected ? days[i].steps : total);
      announce();
    };
  });
}

export function setup({ preview }) {
  const stop = pocketRacer(preview);
  const cancel = loadSteps(preview);
  return () => { stop?.(); cancel?.(); };
}

function loadSteps(preview) {
  const log = document.querySelector(".run-log");
  const status = document.querySelector("#step-status");
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const demo = local && new URLSearchParams(location.search).has("demo");
  if (demo) {
    paint(log, { end: "2026-12-12", steps: [8231, 13200, 6910, 10426, 15990, 8512, 12604] }, true, preview, status);
    return;
  }
  const waiting = () => {
    log.innerHTML = `<div><h2>Step log</h2><p>Waiting for the first Garmin sync.</p></div>`;
    status.textContent = log.querySelector("p").textContent;
  };

  const controller = new AbortController();
  // The data branch updates independently of Pages. Never send the page URL.
  const timeout = setTimeout(() => controller.abort(), 8000);
  fetch(local ? new URL("/steps.json", location.origin) : "https://raw.githubusercontent.com/tpeek/take-another-peek/running-data/steps.json", {
    signal: controller.signal, referrerPolicy: "no-referrer", credentials: "omit",
  })
    .then(response => {
      if (response.status === 404) return null;
      if (!response.ok) throw new Error("Step log unavailable");
      return response.json();
    })
    .then(data => {
      if (data === null) return waiting();
      paint(log, data, false, preview, status);
    })
    .catch(() => {
      if (log.isConnected) {
        log.textContent = "The step log is unavailable right now.";
        status.textContent = log.textContent;
      }
    })
    .finally(() => clearTimeout(timeout));
  return () => controller.abort();
}
