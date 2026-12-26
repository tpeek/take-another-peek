import { $, sections, topics, body, nameTag } from "../profile.js";

const overview = ["about", "work", "ride"].map((id) => body(id, true)).join("");

export const name = "Playground";
export const rowArt = '<b class="shapes"><i></i><i></i><i></i></b>';

export function render() {
  return `<section class="bench"><aside aria-label="Profile controls"><div class="profile-file">Profile.tsx</div><label>Content<select id="topic">
<option value="">Overview</option>
${topics.map((id) => `<option value="${id}">${sections[id].title}</option>`).join("")}
</select></label><div class="accent">
  <label for="accentHex">Accent</label>
  <input id="accentHex" aria-label="Accent hex color" value="#b4ff63" size="7" spellcheck="false"
    autocapitalize="off" autocomplete="off" aria-describedby="accentHint accentError">
  <input id="accentColor" type="color" aria-label="Accent color picker" value="#b4ff63">
  <button id="randomAccent" aria-label="Random accent color" title="Random accent color"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" transform="rotate(-12)"><rect x="3" y="3" width="18" height="18" rx="4" stroke-width="2"/><path d="M8 8h0M12 12h0M16 16h0" stroke-width="3.5"/></svg></button>
</div><small id="accentHint">Use six hex digits, like #b4ff63.</small>
<div id="accentError" role="status" aria-atomic="true"></div><label>Font
<select id="profileFont">
 <option value="Arial, sans-serif">Arial</option>
 <option value="system-ui, sans-serif">System UI</option>
 <option value="Georgia, serif">Georgia</option>
 <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
 <option value="Courier New, monospace">Courier New</option>
 <option value="Palatino, Palatino Linotype, serif">Palatino</option>
</select></label><label>Radius <input type="range" min="0" max="64" value="28"></label><label><input type="checkbox"> Dark card</label>
<div class="nudge" role="group" aria-label="Move profile card">
  <span>Move</span>
  ${["Left", "Up", "Down", "Right"].map((direction, i) =>
    `<button data-move="Arrow${direction}" aria-label="Move ${direction.toLowerCase()}">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
        <path transform="rotate(${[180,270,90,0][i]} 9 9)" fill="none" stroke="currentColor" stroke-width="1.6" d="M2 9h13m-6-6 6 6-6 6"/>
      </svg>
    </button>`).join("")}
</div></aside><div class="sample" role="group" tabindex="0" aria-label="Profile card. Drag the TP badge or use arrow keys to move. Press Escape to reset."><b title="Drag to move">TP</b><button class="reset-card" hidden>Reset position</button>${nameTag}<div id="copy" aria-live="polite">${overview}</div></div></section>`;
}

export function setup({ preview } = {}) {
  const card = $(".sample");
  const dark = $(".bench input[type=checkbox]");
  // Follow the site until the visitor chooses a card style of their own.
  function syncCard() {
    dark.checked = document.documentElement.hasAttribute("data-dark");
    card.classList.toggle("dark", dark.checked);
  }
  syncCard();
  document.addEventListener("themechange", syncCard);
  const stopSync = () => document.removeEventListener("themechange", syncCard);
  if (preview) return stopSync;
  const color = $("#accentColor");
  const hex = $("#accentHex");
  const error = $("#accentError");
  const radius = $(".bench input[type=range]");
  function syncAccent() {
    hex.value = color.value;
    hex.removeAttribute("aria-invalid");
    error.textContent = "";
  }
  function applyAccent() {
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
  }
  color.oninput = () => {
    syncAccent();
    applyAccent();
  };
  function editAccent() {
    const match = /^#?([0-9a-f]{6})$/i.exec(hex.value.trim());
    if (!match) return false;
    color.value = "#" + match[1];
    hex.removeAttribute("aria-invalid");
    error.textContent = "";
    applyAccent();
    return true;
  }
  function commitAccent() {
    if (editAccent()) return syncAccent();
    hex.setAttribute("aria-invalid", "true");
    error.textContent = "Invalid accent. Enter six hex digits or press Escape to restore the color.";
  }
  hex.oninput = editAccent;
  hex.onblur = commitAccent;
  hex.onkeydown = event => {
    if (event.key === "Enter") commitAccent();
    if (event.key === "Escape") syncAccent();
  };
  $("#randomAccent").onclick = () => {
    const previous = parseInt(color.value.slice(1), 16);
    const next =
      (previous + 1 + Math.floor(Math.random() * 0xffffff)) % 0x1000000;
    color.value = "#" + next.toString(16).padStart(6, "0");
    color.oninput();
  };
  const bench = $(".bench");
  const controls = $(".bench aside");
  const reset = $(".reset-card");
  // Keep keyboard order aligned with the card-first layout on narrow screens.
  const narrow = matchMedia("(max-width: 740px)");
  function orderCard() {
    const focused = document.activeElement;
    if (narrow.matches) bench.prepend(card);
    else bench.append(card);
    if (card.contains(focused)) focused.focus();
  }
  orderCard();
  narrow.addEventListener("change", orderCard);
  let offsetX = 0, offsetY = 0, dragStart;
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
  function placeCard(x, y) {
    // Derive the untransformed position so resizing and changing topics stay safe.
    const box = card.getBoundingClientRect();
    const area = bench.getBoundingClientRect();
    const panel = controls.getBoundingClientRect();
    const stacked = narrow.matches;
    const left = box.left - offsetX;
    const top = box.top - offsetY;
    const minLeft = stacked ? 8 : panel.right + 12;
    const maxBottom = stacked ? panel.top - 12 : area.bottom - 8;
    offsetX = clamp(x, Math.min(0, minLeft - left),
      Math.max(0, document.documentElement.clientWidth - box.width - left - 12));
    offsetY = clamp(y, Math.min(0, area.top + 8 - top),
      Math.max(0, maxBottom - box.height - top));
    card.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    reset.hidden = !offsetX && !offsetY;
  }
  reset.onclick = () => {
    placeCard(0, 0);
    card.focus({ preventScroll: true });
  };
  const observer = new ResizeObserver(() => placeCard(offsetX, offsetY));
  for (const element of [bench, controls, card]) observer.observe(element);
  card.onpointerdown = (event) => {
    if (event.button !== 0 || !event.isPrimary || event.target.closest("button, a"))
      return;
    if (event.pointerType !== "mouse" && !event.target.closest(".sample b")) return;
    dragStart = { id: event.pointerId, offsetX, offsetY, x: event.clientX - offsetX, y: event.clientY - offsetY };
    card.setPointerCapture(event.pointerId);
    card.classList.add("dragging");
  };
  card.onpointermove = (event) => {
    if (dragStart?.id !== event.pointerId) return;
    placeCard(event.clientX - dragStart.x, event.clientY - dragStart.y);
  };
  const endDrag = (event) => {
    if (dragStart?.id !== event.pointerId) return;
    if (event.type !== "pointerup") placeCard(dragStart.offsetX, dragStart.offsetY);
    dragStart = undefined;
    card.classList.remove("dragging");
  };
  card.onpointerup = endDrag;
  card.onpointercancel = endDrag;
  card.onlostpointercapture = endDrag;
  function move(key, step) {
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const [x, y] = moves[key];
    placeCard(offsetX + x, offsetY + y);
  }
  for (const button of controls.querySelectorAll("[data-move]")) {
    button.onclick = () => move(button.dataset.move, 10);
  }
  card.onkeydown = (event) => {
    if (event.key === "Escape") return reset.click();
    if (event.target !== card || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    move(event.key, event.shiftKey ? 40 : 10);
  };
  const topic = $("#topic");
  topic.onchange = () => {
    const id = topic.value;
    $("#copy").innerHTML = id
      ? `<h2>${sections[id].title}</h2>${body(id)}`
      : overview;
  };
  const font = $("#profileFont");
  font.onchange = () => ($(".sample").style.fontFamily = font.value);
  radius.oninput = () =>
    ($(".sample").style.borderRadius = radius.value + "px");
  dark.onchange = () => {
    stopSync();
    card.classList.toggle("dark", dark.checked);
  };
  return () => {
    stopSync();
    observer.disconnect();
    narrow.removeEventListener("change", orderCard);
  };
}
