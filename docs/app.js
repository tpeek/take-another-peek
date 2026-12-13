import { draw, routes } from "./core.mjs";
const { home, isGallery } = routes(import.meta.url, location);
const work =
  "I lead the team building UI libraries used by 100+ production apps at IQVIA.";
const code = "I still write code with React and MUI.";
const ride = "I biked 7,400 miles across 48 states in 111 days.";
const nameTag = "<h1>Tyler Peek</h1>";
const monogram = `<svg class="monogram" viewBox="0 0 220 200" aria-hidden="true">
 <path fill="currentColor" d="M0 0H150V44H97V200H49V44H0Z"/>
 <path fill="#f5390a" fill-rule="evenodd" d="M105 52H166A54 54 0 0 1 166 160H153V200H105Z M153 88V124H165A18 18 0 0 0 165 88Z"/>
</svg>`;
const scene = `<svg class="scene" viewBox="0 0 1200 330" aria-hidden="true">
<circle fill="#ffac41" cx="794" cy="138" r="119"/>
<path fill="#9ab3a1" d="M0 154L170 70 313 122 461 25 775 201 1010 70 1200 173V330H0"/>
<path fill="#48776b" d="M0 101L240 205 460 148 715 232 1200 37V330H0"/>
<path fill="#113e38" d="M0 190Q450 345 1200 169V330H0"/>
<g transform="translate(600 233) rotate(-3)" stroke="#fff5d7" stroke-width="4" fill="none" stroke-linejoin="round">
<g stroke-linecap="round">
<path class="leg" stroke="#9ab3a1" stroke-width="6" d="M-13 -36L3 -18L-10 0h6"/>
${[-34, 34]
  .map(
    (cx) => `<g transform="translate(${cx} 0)">
<circle r="23" stroke-width="3"/>
<g class="spokes" stroke-width="1.6">
<path d="M-22 0H22M0 -22V22M-15.6 -15.6L15.6 15.6M-15.6 15.6L15.6 -15.6"/>
<path d="M17 -15A23 23 0 0 1 23 0" stroke="#ffac41" stroke-width="4"/>
</g></g>`,
  )
  .join("")}
<path stroke-width="3.5" d="M-34 0L-12 -31H22L0 0H-34M0 0L-16 -40H-24M34 0L18 -41H30"/>
<path class="crank" d="M-10 0H10" stroke="#ffac41"/>
<circle r="3" fill="#113e38" stroke-width="2"/>
<path stroke-width="8" d="M-13 -36L8 -61"/>
<path stroke-width="5" d="M8 -61L13 -46L27 -42"/>
<circle cx="17" cy="-70" r="7" fill="#fff5d7"/>
<path class="leg" stroke-width="6" d="M-13 -36L11 -25L10 0h6"/>
</g></g></svg>`;
const entries = {
  trail: [
    "Ride",
    () =>
      `<section class="land"><div>48 STATES &nbsp; / &nbsp; 111 DAYS</div>${nameTag}<p>${ride}</p>${scene}<section class="trip"><button id="playRide">Replay</button><label>Trip progress <output aria-live="off"></output><input aria-label="Miles into trip" type="range" min="0" max="7400" step="1" value="7400"></label></section><p>${work} ${code}</p></section>`,
  ],
  terminal: [
    "Terminal",
    () =>
      `<section class="console"><b>tyler@peek ~ % whoami</b>${nameTag}<div id="log" aria-live="polite"></div><form><label>~ % <input aria-label="Command" autocomplete="off" placeholder="Type help"></label></form><div id="keys"></div></section>`,
  ],
  press: [
    "Editorial",
    () =>
      `<article><center>IN PROFILE &nbsp; / &nbsp; ENGINEERING & CYCLING</center>${nameTag}<div class="columns"><section><i>At the keyboard</i><p>${work} ${code}</p></section><section><i>On two wheels</i><p>${ride}</p></section></div></article>`,
  ],
  swiss: [
    "Swiss",
    () => `<section class="poster"><div>${nameTag}<p>${work}</p></div>${monogram}</section>
 <details><summary>At work <small>React & MUI</small></summary><p>${work} ${code}</p></details>
 <details><summary>On the bike <small>7,400 miles</small></summary><p>${ride}</p></details>`,
  ],
  lab: [
    "Playground",
    () => `<section class="bench"><aside><h2>Profile.tsx</h2><div class="accent"><label for="accentColor">Accent</label><input id="accentColor" type="color" value="#b4ff63"><button id="randomAccent" aria-label="Random accent color" title="Random accent color"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" transform="rotate(-12)"><rect x="3" y="3" width="18" height="18" rx="4" stroke-width="2"/><path d="M8 8h0M12 12h0M16 16h0" stroke-width="3.5"/></svg></button></div><label>Font
<select id="profileFont">
 <option value="Arial, sans-serif">Arial</option>
 <option value="system-ui, sans-serif">System UI</option>
 <option value="Georgia, serif">Georgia</option>
 <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
 <option value="Courier New, monospace">Courier New</option>
 <option value="Palatino, Palatino Linotype, serif">Palatino</option>
</select></label><label>Radius <input type="range" min="0" max="64" value="28"></label><label><input type="checkbox"> Dark mode</label></aside><div class="sample"><b>TP</b>${nameTag}<p>${work} ${code}</p><p>${ride}</p></div></section>`,
  ],
};
const $ = (s) => document.querySelector(s),
  ids = Object.keys(entries);
let current;
function shuffle() {
  let deck = [];
  try {
    deck = JSON.parse(sessionStorage.deck || "[]");
    current = current || sessionStorage.last;
  } catch {}
  const { id, remaining } = draw(ids, current, deck);
  try {
    sessionStorage.deck = JSON.stringify(remaining);
    sessionStorage.last = id;
  } catch {}
  return id;
}
function setupRide() {
  const slider = $(".trip input"),
    output = $(".trip output"),
    bike = $(".land .scene g");
  const button = $("#playRide"),
    end = Number(slider.max);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const miles = new Intl.NumberFormat("en-US");
  const wheels = bike.querySelectorAll(".spokes");
  const legs = bike.querySelectorAll(".leg");
  const crank = bike.querySelector(".crank");
  // Accumulate hill length in SVG units so wheels roll consistently in either direction.
  const slope = (x) =>
    (310 - 662 * ((Math.sqrt(810000 + 1200 * x) - 900) / 600)) /
    Math.sqrt(810000 + 1200 * x);
  const distance = [0];
  for (let i = 0; i < 1040; i++)
    distance.push(distance[i] + Math.hypot(1, slope(80 + i + 0.5)));
  function pedal(offset) {
    const i = Math.min(1039, Math.floor(offset));
    const travel = distance[i] + (offset - i) * (distance[i + 1] - distance[i]);
    const rotation = travel / 23;
    for (const wheel of wheels)
      wheel.setAttribute(
        "transform",
        "rotate(" + (rotation * 180) / Math.PI + ")",
      );
    const phase = rotation / 1.5;
    crank.setAttribute("transform", "rotate(" + (phase * 180) / Math.PI + ")");
    legs.forEach((leg, index) => {
      const side = index ? 1 : -1;
      const px = side * 10 * Math.cos(phase),
        py = side * 10 * Math.sin(phase);
      // Intersect two 25-unit leg segments, choosing the forward-facing knee.
      const dx = px + 13,
        dy = py + 36;
      const bend = Math.sqrt(625 / (dx * dx + dy * dy) - 0.25);
      const kx = -13 + dx / 2 + dy * bend,
        ky = -36 + dy / 2 - dx * bend;
      leg.setAttribute("d", `M-13 -36L${kx} ${ky}L${px} ${py}h6`);
    });
  }
  let frame = null;
  function draw(value) {
    slider.value = Math.round(value);
    output.textContent = miles.format(slider.valueAsNumber) + " mi";
    // Invert the foreground quadratic and align the bike with its tangent.
    const x = 80 + (1040 * value) / end;
    const t = (Math.sqrt(810000 + 1200 * x) - 900) / 600;
    const angle = Math.atan2(310 - 662 * t, 900 + 600 * t);
    pedal(x - 80);
    const y = 190 + 310 * t - 331 * t * t - 23 / Math.cos(angle);
    bike.setAttribute(
      "transform",
      "translate(" + x + " " + y + ") rotate(" + (angle * 180) / Math.PI + ")",
    );
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = null;
    button.textContent =
      slider.valueAsNumber === end
        ? "Replay"
        : slider.valueAsNumber
          ? "Resume"
          : "Play";
  }
  function play() {
    const from = slider.valueAsNumber === end ? 0 : slider.valueAsNumber;
    const start = performance.now();
    button.textContent = "Pause";
    draw(from);
    function tick(now) {
      if (!slider.isConnected) return;
      const progress = Math.min(
        1,
        Math.max(0, (now - start) / 4800 + from / end),
      );
      draw(end * progress);
      if (progress === 1) pause();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  button.onclick = () => (frame === null ? play() : pause());
  slider.onpointerdown = pause;
  slider.oninput = () => {
    pause();
    draw(slider.valueAsNumber);
  };
  slider.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowDown", "ArrowUp", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      slider.valueAsNumber += ["ArrowLeft", "ArrowDown"].includes(e.key)
        ? -100
        : 100;
      slider.oninput();
    }
  };
  if (preview || motion.matches) draw(end);
  else play();
}
function setFavicon(id) {
  if (preview) return;
  const path = ["trail", "terminal", "lab", "press"].includes(id)
    ? "icons/" + id
    : "favicon";
  // Replace the whole link so browsers re-evaluate it on in-page shuffles.
  for (const rel of ["icon", "apple-touch-icon"]) {
    const link = document.createElement("link");
    link.rel = rel;
    link.type = "image/png";
    link.href = home + (rel === "icon" ? path + ".png?v=2" :
      path === "favicon" ? "apple-touch-icon.png" : path + "-touch.png");
    document.head.querySelector(`link[rel="${rel}"]`)?.remove();
    document.head.append(link);
  }
}

function render(id) {
  setFavicon(id);
  current = id;
  if (!preview) {
    try {
      sessionStorage.active = id;
    } catch {}
  }
  document.body.className = id;
  $("main").innerHTML = entries[id][1]();
  $("#edition").textContent = entries[id][0] + " UI";
  if (id === "terminal") {
    const commands = {
      work: work + " " + code,
      ride,
      help: "Commands: work, ride, clear, help",
      clear: "",
    };
    function run(input) {
      const cmd = input.trim().toLowerCase();
      if (!cmd) return;
      const log = $("#log");
      if (cmd === "clear") log.replaceChildren();
      else {
        const line = document.createElement("p");
        const prompt = document.createElement("b");
        prompt.textContent = "~ % " + input;
        const reply =
          cmd === "rm -rf /"
            ? "Nice try"
            : Object.hasOwn(commands, cmd)
              ? commands[cmd]
              : "Unknown command. Try help.";
        line.append(prompt, reply);
        log.append(line);
        log.scrollTop = log.scrollHeight;
      }
    }
    for (const cmd of Object.keys(commands)) {
      const btn = document.createElement("button");
      btn.textContent = cmd;
      btn.onclick = () => run(cmd);
      $("#keys").append(btn);
    }
    run("work");
    run("ride");
    $("form").onsubmit = (e) => {
      e.preventDefault();
      run($("input").value);
      $("input").value = "";
    };
  }
  if (id === "trail") setupRide();
  if (id === "lab") {
    const [color, radius, dark] = document.querySelectorAll("input");
    color.oninput = () => {
      const badge = $(".sample b");
      badge.style.background = color.value;
      const [r, g, b] = color.value
        .slice(1)
        .match(/../g)
        .map((hex) => {
          const c = parseInt(hex, 16) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
      badge.style.color =
        0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "black" : "white";
    };
    $("#randomAccent").onclick = () => {
      const previous = parseInt(color.value.slice(1), 16);
      const next =
        (previous + 1 + Math.floor(Math.random() * 0xffffff)) % 0x1000000;
      color.value = "#" + next.toString(16).padStart(6, "0");
      color.oninput();
    };
    const font = $("#profileFont");
    font.onchange = () => ($(".sample").style.fontFamily = font.value);
    radius.oninput = () =>
      ($(".sample").style.borderRadius = radius.value + "px");
    dark.onchange = () => $(".sample").classList.toggle("dark", dark.checked);
  }
}
const preview = new URLSearchParams(location.search).has("preview");
const title = "Tyler Peek — Take Another Peek";
const views = $("#views");
views.textContent = "Gallery (" + ids.length + ")";
let galleryView = "list";
function gallery() {
  setFavicon("gallery");
  try {
    current = sessionStorage.active;
  } catch {}
  document.body.className = "gallery";
  document.title = "Design Gallery — Take Another Peek";
  views.setAttribute("aria-current", "page");
  $("#edition").textContent = "Tyler Peek";
  $("main").innerHTML = `<div class="gallery-head"><h1>Design Gallery</h1>
  <div class="switch" role="group" aria-label="Gallery view">
   <button data-view="list"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M0 3h2m2 0h12M0 8h2m2 0h12M0 13h2m2 0h12" stroke="currentColor" stroke-width="2"/></svg>List</button>
   <button data-view="grid"><svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg>Grid</button>
  </div></div><div id="designs"></div>`;
  $(".switch").onclick = (e) => {
    const button = e.target.closest("button");
    if (!button || galleryView === button.dataset.view) return;
    galleryView = button.dataset.view;
    drawDesigns();
  };
  drawDesigns();
}
const rowArt = {
  swiss: monogram,
  terminal: '<b class="prompt">&gt; <i></i></b>',
  press: '<b class="flourish">&amp;</b>',
  trail: scene,
  lab: '<b class="shapes"><i></i><i></i><i></i></b>',
};
function drawDesigns() {
  const designs = $("#designs");
  designs.replaceChildren();
  designs.className = galleryView;
  for (const button of document.querySelectorAll("[data-view]")) {
    button.setAttribute("aria-pressed", button.dataset.view === galleryView);
  }
  ids.forEach((id, index) => {
    const link = document.createElement("a");
    link.href = home + "?ui=" + id;
    const thumbnail =
      galleryView === "grid"
        ? `<div class="thumb"><iframe loading="lazy" inert tabindex="-1" aria-hidden="true" title="${entries[id][0]} preview" src="${home}?ui=${id}&preview"></iframe></div>`
        : "";
    link.innerHTML =
      thumbnail +
      `<div class="caption"><span>${String(index + 1).padStart(2, "0")}</span>${entries[id][0]}${id === current ? "<small>Current</small>" : ""}</div>`;
    if (galleryView === "list") {
      link.dataset.theme = id;
      link.insertAdjacentHTML(
        "beforeend",
        '<div class="motif" aria-hidden="true">' +
          (rowArt[id] || "") +
          "</div>",
      );
    }
    designs.append(link);
  });
}
const pinButton = $("#pin");
function showPin(pinned) {
  pinButton.setAttribute("aria-pressed", String(pinned));
  pinButton.title = pinned
    ? "Unpin to shuffle on refresh"
    : "Pin to keep this design on refresh";
}
pinButton.onclick = () => {
  const url = new URL(location.href);
  const pinned = url.searchParams.get("ui") === current;
  if (pinned) {
    url.searchParams.delete("ui");
    try {
      sessionStorage.last = current;
    } catch {}
  } else url.searchParams.set("ui", current);
  history.replaceState(null, "", url);
  showPin(!pinned);
};
const dieFaces = ["4", "08", "048", "0268", "02468", "023568"];
let lastRoll = -1;
if (!preview) {
  try {
    lastRoll = Number(sessionStorage.getItem("dieFace") ?? -1);
  } catch {}
}
function rollDie() {
  const options = dieFaces.filter((_, index) => index !== lastRoll);
  const face = options[Math.floor(Math.random() * options.length)];
  lastRoll = dieFaces.indexOf(face);
  if (!preview) {
    try {
      sessionStorage.setItem("dieFace", lastRoll);
    } catch {}
  }
  const pips = Array.from(
    face,
    (n) => "M" + (7 + 5 * (n % 3)) + " " + (7 + 5 * Math.floor(n / 3)) + "h0",
  );
  $("#mix svg path").setAttribute("d", pips.join(""));
}
function load() {
  rollDie();
  pinButton.hidden = preview || isGallery();
  views.removeAttribute("aria-current");
  if (isGallery()) return gallery();
  document.title = title;
  const pin = new URLSearchParams(location.search).get("ui");
  showPin(ids.includes(pin));
  render(ids.includes(pin) ? pin : shuffle());
}
document.addEventListener("click", (e) => {
  const link = e.target.closest("#views,#designs a");
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)
    return;
  e.preventDefault();
  if (link.href !== location.href) history.pushState(null, "", link.href);
  load();
  $("main").focus();
  scrollTo(0, 0);
});
window.onpopstate = load;
window.onpageshow = (e) => {
  if (e.persisted && document.body.classList.contains("gallery")) gallery();
};
function shuffleDesign() {
  if (document.body.classList.contains("gallery"))
    history.pushState(null, "", home);
  else if (location.search) history.replaceState(null, "", home);
  load();
  $("main").focus();
  scrollTo(0, 0);
}
load();

$("#mix").onclick = shuffleDesign;
$("#peek").onclick = shuffleDesign;
