import { $, body, nameTag, sections, topics } from "../profile.js";

export const name = "Hiking";
export const rowArt = `<svg viewBox="0 0 100 60" fill="none" stroke="light-dark(#9a6430, #ae945e)" stroke-width="2">
  <path fill="light-dark(#fbfcf4, #354743)" d="M30 30C29 14 46 8 60 11S85 22 80 36 60 51 48 49 31 44 30 30Z"/>
  <path d="M41 30C41 20 50 16 59 18S73 26 70 34 59 43 51 41 41 38 41 30ZM14 33C10 8 34-3 62 1S98 18 94 40"/>
  <path stroke="light-dark(#b92f1a, #ff855e)" stroke-width="3.5" stroke-dasharray="6 4" d="M4 56C22 58 22 42 34 43S46 36 54 31"/>
  <path fill="light-dark(#24351f, #edf5d9)" stroke="none" d="M57 20 66 34H48Z"/></svg>`;

// The map is imaginary. Every contour, label and elevation comes from one height function.
const width = 600, height = 660;
// The ground continues south of the frame, under the elevation strip on phones.
const ground = 770;
const summit = { x: 392, y: 214 };
const lake = { x: 486, y: 418, level: 2090 };
const creekX = y => lake.x - 18 + 26 * Math.sin((y - lake.y) / 38);
const bump = (x, y, cx, cy, rx, ry, angle = 0) => {
  const dx = x - cx, dy = y - cy;
  const u = (dx * Math.cos(angle) + dy * Math.sin(angle)) / rx;
  const v = (dy * Math.cos(angle) - dx * Math.sin(angle)) / ry;
  return Math.exp(-(Math.hypot(u, v) ** 1.45));
};
// 1 in the middle of the lake, falling to 0 beyond the shore.
const shore = (x, y) => {
  const dx = x - lake.x, dy = y - lake.y;
  const radius = 34 + 7 * Math.sin(2 * Math.atan2(dy, dx) + .6) + 4 * Math.sin(3 * Math.atan2(dy, dx));
  return 1 / (1 + (Math.hypot(dx, dy * 1.25) / radius) ** 8);
};
function terrain(x, y) {
  // Spurs radiate from the summit, with gullies between them.
  const around = Math.atan2(y - summit.y, x - summit.x);
  const spurs = 1 + .17 * Math.cos(3 * around + .5) + .09 * Math.cos(5 * around - 1);
  const land = 2.5 * bump(x, y, summit.x, summit.y, 125 * spurs, 108 * spurs)
    + 2 * bump(x, y, summit.x - 20, summit.y - 20, 400, 370)
    + 1.5 * bump(x, y, 300, 296, 190, 58, -.75)
    + 1.1 * bump(x, y, 505, 120, 170, 60, -.7)
    + 1.5 * bump(x, y, 120, 356, 88, 70, .5)
    + .9 * bump(x, y, 60, 120, 90, 110, .3)
    + .09 * Math.sin(x / 31 + y / 47) + .07 * Math.sin(y / 23 - x / 41);
  const valley = y > lake.y ? (.42 + (y - lake.y) / 700) * Math.exp(-(((x - creekX(y)) / 34) ** 2)) : 0;
  return land - valley;
}
const highest = terrain(summit.x, summit.y);
function elevation(x, y) {
  const feet = 900 + 6500 * terrain(x, y) / highest;
  const water = shore(x, y);
  return feet * (1 - water) + lake.level * water;
}

// Trace each level as closed loops, keeping higher ground on the same side.
const step = 10;
const columns = width / step + 5, rows = ground / step + 5;
function sample(field) {
  return Array.from({ length: columns * rows }, (_, index) => {
    const i = index % columns, j = Math.floor(index / columns);
    const edge = !i || !j || i === columns - 1 || j === rows - 1;
    // Sink the border outside the frame so every loop closes out of sight.
    return edge ? -1 : field((i - 2) * step, (j - 2) * step);
  });
}
function contour(samples, level) {
  const next = new Map(), points = new Map();
  for (let k = 0; k < columns * (rows - 1); k++) {
    if (k % columns === columns - 1) continue;
    const corners = [k, k + 1, k + 1 + columns, k + columns];
    const crossings = [];
    corners.forEach((from, side) => {
      const to = corners[(side + 1) % 4];
      const climbs = samples[from] < level;
      if (climbs === samples[to] < level) return;
      const low = Math.min(from, to), high = Math.max(from, to);
      const key = low * 2 + (high - low === 1 ? 0 : 1);
      const t = (level - samples[low]) / (samples[high] - samples[low]);
      const x = low % columns - 2, y = Math.floor(low / columns) - 2;
      points.set(key, high - low === 1 ? [(x + t) * step, y * step] : [x * step, (y + t) * step]);
      crossings.push({ key, climbs });
    });
    crossings.forEach(({ key, climbs }, i) => {
      if (climbs) next.set(key, crossings[(i + 1) % crossings.length].key);
    });
  }
  let path = "";
  while (next.size) {
    const loop = [];
    let key = next.keys().next().value;
    while (next.has(key)) {
      loop.push(points.get(key));
      const following = next.get(key);
      next.delete(key);
      key = following;
    }
    // Skip specks smaller than a couple of grid squares.
    if (loop.length < 8) continue;
    // Curve through the midpoints so the grid does not show.
    const middle = i => {
      const a = loop[i % loop.length], b = loop[(i + 1) % loop.length];
      return Math.round((a[0] + b[0]) / 2) + " " + Math.round((a[1] + b[1]) / 2);
    };
    path += "M" + middle(0) + loop.map((_, i) => {
      const [x, y] = loop[(i + 1) % loop.length];
      return `Q${Math.round(x)} ${Math.round(y)} ${middle(i + 1)}`;
    }).join("") + "Z";
  }
  return path;
}

// One stop per profile section, joined by switchbacks. Labels sit on the open side.
const stops = [
  { x: 70, y: 606 },
  { x: 214, y: 566 },
  { x: 356, y: 590, side: "below" },
  { x: 404, y: 470, side: "left" },
  { x: 236, y: 436, side: "left" },
  { x: 274, y: 318, side: "left" },
  { ...summit },
];
const bends = [
  [[116, 572], [168, 598]],
  [[262, 530], [304, 566]],
  [[410, 566], [372, 516]],
  [[366, 432], [318, 468], [284, 424]],
  [[196, 392], [262, 384], [222, 346]],
  [[322, 336], [300, 282], [352, 284], [336, 240]],
];
const route = [];
stops.forEach((stop, i) => {
  route.push([stop.x, stop.y], ...(bends[i] || []));
});
const trail = [];
route.slice(0, -1).forEach((b, i) => {
  const a = route[i - 1] || b, c = route[i + 1], d = route[i + 2] || c;
  for (let t = 0; t < 1; t += .1) {
    trail.push([0, 1].map(n => (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t
      + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3) / 2));
  }
});
trail.push([summit.x, summit.y]);
const walked = [0];
for (let i = 1; i < trail.length; i++) {
  walked.push(walked[i - 1] + Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1]));
}
const length = walked.at(-1);
for (const stop of stops) {
  stop.distance = walked[trail.findIndex(([x, y]) => Math.hypot(x - stop.x, y - stop.y) < .01)] / length;
}
function locate(distance) {
  const i = Math.max(1, walked.findIndex(total => total >= distance * length - .001));
  const t = (distance * length - walked[i - 1]) / (walked[i] - walked[i - 1]);
  return [0, 1].map(n => trail[i - 1][n] + (trail[i][n] - trail[i - 1][n]) * t);
}
const line = points => "M" + points.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L");

function topography() {
  const samples = sample(elevation);
  const minor = [], index = [], labels = [];
  for (let level = 800; level < 7400; level += 200) {
    (level % 1000 ? minor : index).push(contour(samples, level));
    // Lower labels would run into the name.
    if (level % 1000 || level < 4000) continue;
    // Walk away from the summit until the ground drops to this line.
    let reach = 10;
    const at = () => [summit.x - reach * .82, summit.y - reach * .57];
    while (elevation(...at()) > level) reach += 2;
    const [x, y] = at();
    labels.push(`<text ${level > 5400 ? 'class="hk-high" ' : ""}transform="translate(${x} ${y}) rotate(-55)" dy="4">${level}</text>`);
  }
  const creek = Array.from({ length: 34 }, (_, i) => {
    const y = lake.y + 26 + i * 10;
    return [creekX(y), y];
  });
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    <path class="hk-alpine" d="${contour(samples, 5400)}"/>
    <path class="hk-contours" d="${minor.join("")}"/>
    <path class="hk-contours hk-index" d="${index.join("")}"/>
    <path class="hk-creek" d="${line(creek)}"/>
    <path class="hk-lake" d="${contour(sample(shore), .5)}"/>
    <g class="hk-names">
      <g class="hk-levels">${labels.join("")}</g>
      <g class="hk-water"><text x="${lake.x}" y="${lake.y - 2}">Elsewhere<tspan x="${lake.x}" dy="1.1em">Lake</tspan></text>
        <text transform="translate(${creekX(548) + 16} 560) rotate(84)">Five Minors Creek</text></g>
      <text class="hk-ridge" transform="translate(120 352) rotate(28)">Code Review Ridge</text>
      <text x="${summit.x + 22}" y="${summit.y + 22}" class="hk-spot">7400</text>
    </g>
    <path class="hk-trail" d="${line(trail)}"/>
    <path class="hk-walked" pathLength="1" d="${line(trail)}"/>
  </svg>`;
}

// Plot the same trail from the side.
const climb = distance => 60 - 56 * (elevation(...locate(distance)) - 1200) / 6200;
function profile() {
  const slope = line(Array.from({ length: 121 }, (_, i) => [i * 5, climb(i / 120)])) + "V64H0Z";
  return `<svg viewBox="0 0 600 64" preserveAspectRatio="none">
    <clipPath id="hk-progress"><rect width="0" height="64"/></clipPath>
    <path class="hk-ground" d="${slope}"/>
    <path class="hk-climbed" clip-path="url(#hk-progress)" d="${slope}"/>
  </svg>`;
}

const marker = `<div class="hk-hiker" aria-hidden="true"><svg viewBox="0 0 24 24">
  <circle cx="12.6" cy="4" r="2.3"/><rect x="5.6" y="7.2" width="4.6" height="7" rx="1.6"/>
  <path d="M12 8.4 11.6 14 15 17v4.6M11.6 14 10 18l-3 3.6M12.4 9.2l4 3M17.4 9l1.4 12.6"/>
</svg></div>`;
const at = ({ x, y }) => `left:${x / width * 100}%;top:${y / height * 100}%`;

export function render() {
  return `<div class="hk">
    <div class="hk-sheet">
      <div class="hk-map">
        ${nameTag}
        <div class="hk-camera">
        ${topography()}
        <div role="group" aria-label="Trail stops">${stops.map((stop, i) =>
          `<button type="button" class="hk-stop hk-${stop.side || "right"}" style="${at(stop)}">${i + 1}
            <span>${sections[topics[i]].title}</span></button>`).join("")}</div>
        ${marker}
        </div>
      </div>
      <div class="hk-profile" aria-hidden="true">
        <div class="hk-reading"><b></b><output></output></div>
        ${profile()}
      </div>
    </div>
    <div class="hk-log">${topics.map((id, i) =>
      `<section><h2 tabindex="-1"><span aria-hidden="true">${i + 1}</span>${sections[id].title}</h2>${body(id)}</section>`).join("")}</div>
  </div>`;
}

export function setup({ preview }) {
  const buttons = [...document.querySelectorAll(".hk-stop")];
  const headings = [...document.querySelectorAll(".hk-log h2")];
  const sheet = $(".hk-sheet"), map = $(".hk-map"), camera = $(".hk-camera"), hiker = $(".hk-hiker");
  const progress = $("#hk-progress rect");
  const place = $(".hk-profile b"), feet = $(".hk-profile output");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // On phones the map sticks with only its lower edge showing. This is how far it slides up first.
  const slide = () => Math.max(0, -parseFloat(getComputedStyle(sheet).top)) || 0;

  // Zoom from the whole map to the hiker while the map slides away. x and y are in map widths.
  function zoom(x, y) {
    const distance = slide();
    const view = map.clientWidth;
    // Place names keep a readable size on screen however far the map is zoomed.
    const label = (size, near) => {
      map.style.setProperty("--near", near);
      map.style.setProperty("--label", (10.5 + 1.5 * near) * width / size + "px");
    };
    if (!distance) {
      camera.removeAttribute("style");
      label(view, 0);
      return;
    }
    const depth = map.clientHeight;
    const hidden = Math.max(0, -sheet.getBoundingClientRect().top);
    const start = sheet.parentElement.getBoundingClientRect().top + scrollY;
    const progress = Math.min(1, Math.max(0, scrollY / (start + distance)));
    // Ease both ends. With reduced motion, switch views once instead.
    const near = motion.matches ? Math.floor(progress) : progress * progress * (3 - 2 * progress);
    const size = view + (Math.max(width, view * 1.3) - view) * near;
    const mix = (from, to) => from + (to - from) * near;
    // Keep the hiker in the clear part of the view without showing past the edges of the map.
    const left = Math.min(0, Math.max(view - size, mix(x * view, view / 2) - x * size));
    const top = Math.min(hidden, Math.max(depth - size * ground / width, mix(y * view, distance + 68) - y * size));
    camera.style.width = size + "px";
    camera.style.translate = left + "px " + top + "px";
    label(size, near);
  }

  // Whole numbers are stops. Fractions are the trail between them.
  function hikeTo(position) {
    const last = Math.floor(position);
    const from = stops[last].distance, to = (stops[last + 1] || stops[last]).distance;
    const distance = from + (to - from) * (position - last);
    const [x, y] = locate(distance);
    if (!preview) zoom(x / width, y / width);
    hiker.style.left = x / width * 100 + "%";
    hiker.style.top = y / height * 100 + "%";
    $(".hk-walked").style.strokeDashoffset = 1 - distance;
    progress.setAttribute("width", distance * 600);
    place.textContent = last + 1 + " · " + sections[topics[last]].title;
    feet.textContent = (Math.round(elevation(x, y) / 10) * 10).toLocaleString("en-US") + " ft";
    buttons.forEach((button, i) => {
      if (i === last) button.setAttribute("aria-current", "location");
      else button.removeAttribute("aria-current");
    });
  }
  if (preview) return hikeTo(4.5);

  // Scroll offsets that put the hiker at each stop. Short final sections share the end of the page.
  function offsets() {
    const end = document.documentElement.scrollHeight - innerHeight;
    // Leave room for the part of the map that stays on screen.
    const lead = slide() ? sheet.clientHeight - slide() + 24 : 110;
    const marks = headings.map(heading => heading.getBoundingClientRect().top + scrollY - lead);
    for (let i = marks.length - 1, limit = end; i >= 0; i--, limit -= 60) {
      marks[i] = Math.max(0, Math.min(marks[i], limit));
    }
    marks[0] = 0;
    return marks;
  }
  function follow() {
    const marks = offsets();
    // Browsers can stop a fraction of a pixel short of the requested offset.
    const last = marks.findLastIndex(mark => mark <= Math.max(0, scrollY) + 1);
    const ahead = marks[last + 1];
    const between = ahead === undefined || motion.matches ? 0
      : Math.max(0, (scrollY - marks[last]) / (ahead - marks[last]));
    hikeTo(last + between);
  }
  buttons.forEach((button, i) => {
    button.onclick = () => {
      headings[i].focus({ preventScroll: true });
      scrollTo({ top: offsets()[i], behavior: motion.matches ? "instant" : "smooth" });
    };
  });
  // Zoomed in, most stops are out of view. Show the whole map to anyone tabbing back to them.
  camera.addEventListener("focusin", ({ target }) => {
    if (!slide() || !target.matches(":focus-visible")) return;
    scrollTo({ top: 0, behavior: "instant" });
    follow();
  });
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
  motion.addEventListener("change", follow);
  follow();
  return () => {
    removeEventListener("scroll", follow);
    removeEventListener("resize", follow);
    motion.removeEventListener("change", follow);
  };
}
