import { $, sections, topics, body, nameTag } from "../profile.js";

// Each section adds its own shapes. Draw them around the origin, about 20 units wide.
const leaf = (x, y) => `<path fill="#2f8f4e" d="M${x} ${y}q1-6 8-6-1 6-8 6z"/>`;
const spokes = Array.from({ length: 6 }, (_, i) => `<path d="M-9 0H9" transform="rotate(${i * 30})"/>`).join("");
const shapes = {
  // Mountains
  about: `<path fill="#2d6fa8" d="M-12 9 0-11 12 9z"/><path fill="#fff" d="M-4.8-3 0-11l4.8 8L2-1 0-4l-2 3z"/>`,
  // Interface components
  work: `<rect x="-11" y="-8" width="22" height="16" rx="8" fill="#f2a900"/><circle cx="3" r="5.5" fill="#fff"/>`,
  // Code
  story: `<path fill="none" stroke="#0d8f83" stroke-width="4.5" stroke-linejoin="round" d="M-5-9-12 0l7 9M5-9l7 9-7 9M2-9-2 9"/>`,
  // Small things that compound
  beliefs: `<circle r="12" fill="#c2185b"/><circle r="8" fill="#ffb3c7"/><circle r="4" fill="#c2185b"/>`,
  // Wheels
  ride: `<circle r="10.5" fill="#fff" fill-opacity=".5" stroke="#1d1a1c" stroke-width="3"/><g stroke="#e4502a" stroke-width="1.4">${spokes}</g><circle r="2.6" fill="#1d1a1c"/>`,
  // Fruit from the garden
  life: `<circle cx="-5" cy="3" r="7" fill="#d0202e"/><circle cx="7" cy="5" r="5.5" fill="#5e2a84"/>${leaf(-5, -4)}${leaf(6, -1)}`,
  // Sparks
  building: `<path fill="#ff7a1a" d="M0-13 3.4-3.4 13 0 3.4 3.4 0 13-3.4 3.4-13 0-3.4-3.4z"/><circle r="2.5" fill="#fff"/>`,
};

// Scatter pieces evenly over the chamber with the golden angle, dealing one section at a time.
const chamber = { x: 52, y: 14, radius: 64 };
const count = 42;
const spot = (n, total) => {
  const angle = n * 137.5, r = chamber.radius * Math.sqrt((n + 0.5) / total);
  return [chamber.x + r * Math.cos(angle * Math.PI / 180), chamber.y + r * Math.sin(angle * Math.PI / 180), angle];
};
const place = ([x, y, angle], shape, scale) =>
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle % 360}) scale(${scale})">${shape}</g>`;
const pieces = (id, i) => Array.from({ length: count / topics.length }, (_, n) =>
  place(spot(n * topics.length + i, count), shapes[id], [1, 0.7, 1.25][n % 3])).join("");
// Colored glass stays in the tube so there is always a pattern.
const tints = ["#f6c453", "#8fd0c8", "#f08a7e", "#a9c4ec", "#e7a3c8", "#b9d77a"];
const glass = Array.from({ length: 18 }, (_, n) =>
  place(spot(n, 18), `<path fill="${tints[n % 6]}" fill-opacity=".8" d="M-15 8-3-16 16 11z"/>`, 1.2)).join("");

// Twelve wedges, every other one a mirror image, all drawn from the same chamber.
// Each reaches slightly past its edges to hide the seams.
const wedges = Array.from({ length: 12 }, (_, i) =>
  `<g transform="rotate(${30 * (i + i % 2)}) scale(1 ${i % 2 ? -1 : 1})" clip-path="url(#kl-wedge)"><use href="#kl-chamber"/></g>`).join("");
const ticks = Array.from({ length: 24 }, (_, i) => `<path d="M0-104v${i % 6 ? 4 : 8}" transform="rotate(${i * 15})"/>`).join("");

export const name = "Kaleidoscope";
const petals = (path, fill, turn) => Array.from({ length: 6 }, (_, i) => `<path fill="${fill}" d="${path}" transform="rotate(${i * 60 + turn})"/>`).join("");
export const rowArt = `<svg viewBox="-32 -32 64 64"><circle r="31" fill="#fff4dc"/>${petals("M0 0-9-18 0-30 9-18z", "#e4502a", 0)}${petals("M0-4-5-17 0-27 5-17z", "#2d6fa8", 30)}${petals("M0 0-4-10 0-16 4-10z", "#f6c453", 0)}</svg>`;

export function render() {
  return `<div class="kl">
  <div class="kl-top">${nameTag}<p>Software engineer and engineering leader in Seattle. Each section you open drops its pieces into the kaleidoscope.</p></div>
  <div class="kl-view">
    <div class="kl-stage"><svg class="kl-scope" aria-hidden="true" viewBox="-110 -110 220 220">
      <defs><clipPath id="kl-wedge"><path d="M0-.4H100A100 100 0 0 1 86.4 50.3L-.2.35Z"/></clipPath>
        <g id="kl-chamber"><g class="kl-tube" transform="rotate(0 ${chamber.x} ${chamber.y})">${glass}
          ${topics.map((id, i) => `<g data-pieces="${id}"${i ? ' display="none"' : ""}>${pieces(id, i)}</g>`).join("")}</g></g></defs>
      <circle r="109" fill="#d9a441"/><g class="kl-ring" stroke="#5b1020" stroke-width="1.6">${ticks}</g>
      <circle r="100" fill="light-dark(#fff4dc, #231934)"/>${wedges}<circle r="100" fill="none" stroke="#5b1020" stroke-width="1.5"/>
    </svg></div>
    <div class="kl-tools"><button type="button" data-turn="-45">Turn left</button><button type="button" data-turn="45">Turn right</button><button type="button" class="kl-all">Open all</button></div>
  </div>
  <div class="kl-list">${topics.map((id, i) => `<details data-id="${id}"${i ? "" : " open"}><summary><svg aria-hidden="true" viewBox="-15 -15 30 30"><circle r="15" fill="#fff4dc"/><g transform="scale(.8)">${shapes[id]}</g></svg><h2>${sections[id].title}</h2></summary>${body(id)}</details>`).join("")}</div>
  </div>`;
}

export function setup({ preview }) {
  if (preview) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const scope = $(".kl-scope");
  const tube = $(".kl-tube");
  const ring = $(".kl-ring");
  const all = $(".kl-all");
  const panels = [...document.querySelectorAll(".kl details")];
  let angle = 0, target = 0, frame, held;

  function show(at) {
    angle = at;
    tube.setAttribute("transform", `rotate(${at.toFixed(2)} ${chamber.x} ${chamber.y})`);
    ring.setAttribute("transform", `rotate(${at.toFixed(2)})`);
  }
  function turn(by) {
    cancelAnimationFrame(frame);
    target += by;
    if (motion.matches) return show(target);
    const from = angle, to = target, start = performance.now();
    const move = (now) => {
      const t = Math.min(1, Math.max(0, now - start) / 900);
      show(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
  }
  const finish = () => turn(0);

  panels.forEach((panel) => {
    const set = tube.querySelector(`[data-pieces="${panel.dataset.id}"]`);
    panel.ontoggle = () => {
      const changed = panel.open === set.hasAttribute("display");
      if (panel.open) set.removeAttribute("display");
      else set.setAttribute("display", "none");
      all.textContent = panels.every(({ open }) => open) ? "Close all" : "Open all";
      // Browsers also report the section that starts open.
      if (changed) turn(30);
    };
  });
  all.onclick = () => {
    const open = panels.some((panel) => !panel.open);
    for (const panel of panels) panel.open = open;
  };
  for (const button of document.querySelectorAll("[data-turn]"))
    button.onclick = () => turn(Number(button.dataset.turn));

  // Drag around the center to turn the tube by hand.
  const bearing = ({ clientX, clientY }) => {
    const { left, top, width, height } = scope.getBoundingClientRect();
    return Math.atan2(clientY - top - height / 2, clientX - left - width / 2) * 180 / Math.PI;
  };
  scope.onpointerdown = (event) => {
    if (event.button) return;
    cancelAnimationFrame(frame);
    scope.setPointerCapture(event.pointerId);
    held = bearing(event);
    target = angle;
  };
  scope.onpointermove = (event) => {
    if (!scope.hasPointerCapture(event.pointerId)) return;
    const now = bearing(event);
    // Take the short way around where the angle wraps.
    target = angle + ((now - held + 540) % 360) - 180;
    held = now;
    show(target);
  };
  // Measure how much of the pattern has scrolled away so phones can shrink it to fit.
  const stage = $(".kl-stage");
  const fit = () => scope.style.setProperty("--hidden", Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / scope.clientHeight)).toFixed(4));
  fit();
  addEventListener("scroll", fit, { passive: true });
  addEventListener("resize", fit);
  motion.addEventListener("change", finish);
  return () => {
    removeEventListener("scroll", fit);
    removeEventListener("resize", fit);
    motion.removeEventListener("change", finish);
    cancelAnimationFrame(frame);
  };
}
