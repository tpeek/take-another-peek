import { $, sections, topics, body, nameTag } from "../profile.js";

// One chart line per section, from the largest letters to 20/20.
const acuity = [200, 100, 70, 50, 40, 30, 20];
const last = topics.length - 1;
const label = (i) => `20/${acuity[i]}`;
// How far a line sits from the point of focus, from 0 (sharp) to 1 (softest).
const softness = (line, focus) => Math.min(1, Math.abs(line - focus) / 3).toFixed(3);
const page = (i) => `<h2>${sections[topics[i]].title}</h2>${body(topics[i])}`;

export const name = "Eye Exam";
export const rowArt = `<svg viewBox="0 0 60 60"><path fill="light-dark(#141414, #eaf0ee)" d="M12 4h36v9H22v8h22v9H22v8h26v9H12z"/><path fill="light-dark(#0b7a4b, #62dda6)" d="M12 50h36v3H12z"/><path fill="light-dark(#d3202f, #ff717c)" d="M12 55h36v3H12z"/></svg>`;

const frames = `<svg aria-hidden="true" viewBox="0 0 64 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="18" cy="13" r="9"/><circle cx="46" cy="13" r="9"/><path d="M27 11q5-4 10 0M9 11 2 7m53 4 7-4"/></svg>`;

export function render() {
  const lines = topics.map((id, i) => `<li><button type="button" class="ex-line" style="--soft:${softness(i, 0)}"${i ? "" : ' aria-current="true"'}><span>${sections[id].title}</span></button><small aria-hidden="true">${label(i)}</small></li>`).join("");
  return `<div class="ex">
  <div class="ex-chart">${nameTag}
    <ol aria-label="Chart lines">${lines}</ol>
  </div>
  <div class="ex-room">
    <div class="ex-tools">
      <label><span>Focus</span><input type="range" min="0" max="${last}" step="0.02" value="0" aria-valuetext="${sections.about.title}, ${label(0)}"></label>
      <button type="button" class="ex-glasses" aria-pressed="false">${frames}<span>Glasses</span></button>
    </div>
    <section class="ex-copy" aria-label="Section in focus" style="--soft:0">${page(0)}</section>
  </div>
  </div>`;
}

export function setup({ preview }) {
  if (preview) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const lines = [...document.querySelectorAll(".ex-line")];
  const dial = $(".ex input");
  const copy = $(".ex-copy");
  const glasses = $(".ex-glasses");
  // Gallery previews skip this and stay still.
  $(".ex").classList.add("ex-opening");
  let focus = 0, target = 0, shown = 0, frame;

  function look(at) {
    focus = at;
    dial.value = at;
    const nearest = Math.round(at);
    lines.forEach((line, i) => line.style.setProperty("--soft", softness(i, at)));
    // The text is softest halfway between two lines, where one section replaces another.
    copy.style.setProperty("--soft", (Math.abs(at - nearest) * 2).toFixed(3));
    if (nearest === shown) return;
    lines[shown].removeAttribute("aria-current");
    lines[nearest].setAttribute("aria-current", "true");
    dial.setAttribute("aria-valuetext", `${sections[topics[nearest]].title}, ${label(nearest)}`);
    copy.innerHTML = page(nearest);
    shown = nearest;
  }
  // Pull focus to a line and settle there, so the text always ends up sharp.
  function pull(line) {
    cancelAnimationFrame(frame);
    target = line;
    if (motion.matches) return look(line);
    const from = focus, start = performance.now();
    const time = 260 + 70 * Math.abs(line - from);
    const move = (now) => {
      const t = Math.min(1, Math.max(0, now - start) / time);
      look(from + (line - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
  }

  lines.forEach((line, i) => {
    line.onclick = () => pull(i);
  });
  dial.oninput = () => {
    cancelAnimationFrame(frame);
    target = Math.round(dial.valueAsNumber);
    look(motion.matches ? target : dial.valueAsNumber);
  };
  dial.onchange = () => pull(target);
  dial.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (!step) return;
    // Move a whole line per key press instead of a sliver of focus.
    event.preventDefault();
    pull(Math.min(last, Math.max(0, target + step)));
  };
  glasses.onclick = () => {
    const worn = $(".ex").classList.toggle("ex-worn");
    glasses.setAttribute("aria-pressed", worn);
  };
  const settle = () => pull(target);
  motion.addEventListener("change", settle);
  return () => {
    motion.removeEventListener("change", settle);
    cancelAnimationFrame(frame);
  };
}
