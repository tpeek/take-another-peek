import { $, sections, topics, body, nameTag } from "../profile.js";

const overview = ["about", "work", "ride"].map((id) => body(id, true)).join("");

export const name = "Playground";
export const rowArt = '<b class="shapes"><i></i><i></i><i></i></b>';

export function render() {
  return `<section class="bench"><aside><h2>Profile.tsx</h2><label>Content<select id="topic">
<option value="">Overview</option>
${topics.map((id) => `<option value="${id}">${sections[id].title}</option>`).join("")}
</select></label><div class="accent"><label for="accentColor">Accent</label><input id="accentColor" type="color" value="#b4ff63"><button id="randomAccent" aria-label="Random accent color" title="Random accent color"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" transform="rotate(-12)"><rect x="3" y="3" width="18" height="18" rx="4" stroke-width="2"/><path d="M8 8h0M12 12h0M16 16h0" stroke-width="3.5"/></svg></button></div><label>Font
<select id="profileFont">
 <option value="Arial, sans-serif">Arial</option>
 <option value="system-ui, sans-serif">System UI</option>
 <option value="Georgia, serif">Georgia</option>
 <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
 <option value="Courier New, monospace">Courier New</option>
 <option value="Palatino, Palatino Linotype, serif">Palatino</option>
</select></label><label>Radius <input type="range" min="0" max="64" value="28"></label><label><input type="checkbox"> Dark mode</label></aside><div class="sample" tabindex="0" aria-label="Profile card. Drag the TP badge or use arrow keys to move. Press Escape to reset."><b title="Drag to move">TP</b><button class="reset-card" hidden>Reset position</button>${nameTag}<div id="copy" aria-live="polite">${overview}</div></div></section>`;
}

export function setup({ preview } = {}) {
  if (preview) return;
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
  const card = $(".sample");
  const bench = $(".bench");
  const controls = $(".bench aside");
  const reset = $(".reset-card");
  let offsetX = 0, offsetY = 0, dragStart;
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
  function placeCard(x, y) {
    // Derive the untransformed position so resizing and changing topics stay safe.
    const box = card.getBoundingClientRect();
    const area = bench.getBoundingClientRect();
    const panel = controls.getBoundingClientRect();
    const stacked = getComputedStyle(bench).flexDirection === "column-reverse";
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
    dragStart = { id: event.pointerId, x: event.clientX - offsetX, y: event.clientY - offsetY };
    card.setPointerCapture(event.pointerId);
    card.classList.add("dragging");
  };
  card.onpointermove = (event) => {
    if (dragStart?.id !== event.pointerId) return;
    placeCard(event.clientX - dragStart.x, event.clientY - dragStart.y);
  };
  const endDrag = (event) => {
    if (dragStart?.id !== event.pointerId) return;
    dragStart = undefined;
    card.classList.remove("dragging");
  };
  card.onpointerup = endDrag;
  card.onpointercancel = endDrag;
  card.onlostpointercapture = endDrag;
  card.onkeydown = (event) => {
    if (event.key === "Escape") return reset.click();
    if (event.target !== card) return;
    const step = event.shiftKey ? 40 : 10;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (!moves[event.key]) return;
    event.preventDefault();
    placeCard(offsetX + moves[event.key][0], offsetY + moves[event.key][1]);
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
  dark.onchange = () => $(".sample").classList.toggle("dark", dark.checked);
  return () => observer.disconnect();
}
