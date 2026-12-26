import { analyticsPath, draw, goatCounterSite, routes } from "./core.mjs";
import * as ride from "./designs/ride.js";
import * as terminal from "./designs/terminal.js";
import * as editorial from "./designs/editorial.js";
import * as swiss from "./designs/swiss.js";
import * as playground from "./designs/playground.js";
import * as seattle from "./designs/seattle.js";
import * as running from "./designs/running.js";
import * as alaska from "./designs/alaska.js";
import * as hiking from "./designs/hiking.js";
import * as boardgame from "./designs/boardgame.js";
import * as drums from "./designs/drums.js";
import * as eyes from "./designs/eyes.js";
import * as kaleidoscope from "./designs/kaleidoscope.js";
const { home, isGallery } = routes(import.meta.url, location);
const entries = {
  trail: ride,
  terminal,
  press: editorial,
  swiss,
  lab: playground,
  seattle,
  running,
  alaska,
  hiking,
  boardgame,
  drums,
  eyes,
  kaleidoscope,
};
const $ = (s) => document.querySelector(s),
  ids = Object.keys(entries);
let current, cleanup;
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
function setFavicon(id) {
  if (preview) return;
  const path = ["trail", "terminal", "lab", "press", "seattle", "running", "alaska", "hiking", "boardgame", "drums", "eyes", "kaleidoscope"].includes(id)
    ? "icons/" + id
    : "favicon";
  // Replace the whole link so browsers re-evaluate it on in-page shuffles.
  for (const rel of ["icon", "apple-touch-icon"]) {
    const link = document.createElement("link");
    link.rel = rel;
    link.type = "image/png";
    link.href =
      home +
      (rel === "icon"
        ? path + ".png?v=2"
        : path === "favicon"
          ? "apple-touch-icon.png"
          : path + "-touch.png");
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
  const design = entries[id];
  document.title = design.name + " — " + title;
  $("main").setAttribute("aria-label", design.name + " design");
  $("main").innerHTML = design.render();
  $("#edition").textContent = design.name + " UI";
  cleanup = design.setup?.({ preview });
}
const preview = new URLSearchParams(location.search).has("preview");
const title = "Tyler Peek — Take Another Peek";
const views = $("#views");
views.innerHTML = `Gallery<span> (${ids.length})</span>`;
let galleryView = "list";
function gallery() {
  setFavicon("gallery");
  try {
    current = sessionStorage.active;
  } catch {}
  document.body.className = "gallery";
  $("main").setAttribute("aria-label", "Design gallery");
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
        ? `<div class="thumb"><iframe loading="lazy" inert tabindex="-1" aria-hidden="true" title="${entries[id].name} preview" src="${home}?ui=${id}&preview"></iframe></div>`
        : "";
    link.innerHTML =
      thumbnail +
      `<div class="caption"><span>${String(index + 1).padStart(2, "0")}</span>${entries[id].name}${id === current ? "<small>Current</small>" : ""}</div>`;
    if (galleryView === "list") {
      link.dataset.theme = id;
      link.insertAdjacentHTML(
        "beforeend",
        '<div class="motif" aria-hidden="true">' +
          (entries[id].rowArt || "") +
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
  history.replaceState({ design: current }, "", url);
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
function load(restored) {
  cleanup?.();
  cleanup = undefined;
  rollDie();
  pinButton.hidden = preview || isGallery();
  views.removeAttribute("aria-current");
  if (isGallery()) return gallery();
  const pin = new URLSearchParams(location.search).get("ui");
  showPin(ids.includes(pin));
  // Restore Back/Forward without consuming a shuffle. Reload still draws anew.
  const id = ids.includes(pin) ? pin : restored;
  render(ids.includes(id) ? id : shuffle());
  if (!preview) history.replaceState({ design: current }, "");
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
// Skip without creating a fragment history entry that would reload the design.
$(".skip").onclick = (event) => {
  event.preventDefault();
  $("main").focus();
  $("main").scrollIntoView();
};
window.onpopstate = (event) => {
  load(event.state?.design);
  $("main").focus({ preventScroll: true });
};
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

// Run once per document, outside load() so shuffles and navigation don't count.
const entry = analyticsPath(new URL(location.href), window !== window.top, isGallery());
if (goatCounterSite && entry && !navigator.globalPrivacyControl && navigator.doNotTrack !== "1") {
  const pixel = new Image();
  pixel.fetchPriority = "low";
  pixel.referrerPolicy = "no-referrer";
  const params = new URLSearchParams({ p: entry, rnd: String(Math.random()) });
  pixel.src = `https://${goatCounterSite}.goatcounter.com/count?${params}`;
}
