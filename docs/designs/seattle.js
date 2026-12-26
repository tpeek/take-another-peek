import { enableMotion, motionButton } from "../scenery.js";
import { body, nameTag, sections, topics } from "../profile.js";

export const name = "Seattle";
const needle = `<g fill="light-dark(#103e42, #091a29)">
  <path d="M0 0l3 41 14 6 3 5 19 5-14 5-6 9H9q-5 81 17 159h-7Q1 158 2 71h-4q1 87-17 159h-7Q-4 152-9 71h-10l-6-9-14-5 19-5 3-5 14-6Z"/>
  <path d="M-5 70h10v160H-5zM-15 164h30v6h-30z"/>
  <path stroke="#ffe7b1" stroke-width="3" d="M-23 61h46M-14 51h28"/>
</g>`;
export const rowArt = `<svg viewBox="-65 0 130 140"><circle cy="70" r="62" fill="light-dark(#fa6843, #ffe4a5)"/>${needle}</svg>`;

function skyline() {
  const towers = [47,67,42,90,112,80,95,147,126,77,169,200,164,112,139,92,68];
  // Floors counted from each roof, above the waterfront and wheel.
  const floors = [
    [], [1], [1], [1, 4], [3, 7], [1, 4], [2, 6], [2, 5],
    [1, 3], [], [2, 5, 8], [1, 6, 12], [3, 7, 10], [2, 6],
    [1, 5, 8], [2, 4], [1, 3],
  ];
  const count = floors.flat().length;
  let pane = 0;
  function windowLight(floor) {
    // Spread neighboring windows across the cycle. About 22% are dark.
    const phase = (pane++ * 13) % count;
    return `<rect class="pane" x="${phase % 2 ? 6 : 12}" y="${floor * 10}"
      width="2" height="4" fill="light-dark(#175457, #152d46)" opacity="0"
      style="animation-delay:-${53 * phase / count}s"/>`;
  }
  return towers.map((h,i) => `<g transform="translate(${795+i*25} ${302-h})">
    <path fill="light-dark(#175457, #152d46)" d="M0 0h26v${h}H0z"/>
    <path fill="light-dark(#103e42, #091a29)" d="M17 0h9v${h}h-9zM4 0v-5h13v5z"/>
    <path fill="url(#windows)" d="M3 4h13v${h-5}H3z"/>
    ${floors[i].map(windowLight).join("")}
  </g>`).join("");
}

function bay() {
  return `<svg class="bay" aria-hidden="true" viewBox="0 0 1200 400">
    <defs>
      <pattern id="windows" width="6" height="10" patternUnits="userSpaceOnUse">
        <path fill="light-dark(#ffc580, #ffce7f)" d="M0 0h2v4H0z"/>
      </pattern>
      <pattern id="ripples" width="190" height="29" patternUnits="userSpaceOnUse">
        <path stroke="light-dark(#80c5ae, #548ea5)" stroke-width="2" d="M0 3h35m10 0h8m57 10h53M69 21h28"/>
      </pattern>
    </defs>
    <circle cx="880" cy="155" r="125" fill="light-dark(#fa6843, #ffe4a5)"/>
    <path fill="light-dark(#7caf9f, #49618a)" d="M428 300l195-72 67-44 29-7 56-47 34-10 23 3 16-3 36 20 28 32 131 77 157 30v31Z"/>
    <path fill="light-dark(#fff6d9, #c9dcf7)" d="M632 223l58-39 29-7 56-47 34-10 23 3 16-3 36 20 28 32-53-24 19 29-60-40 13 26-29-15-43 43 20-38-55 42 14-14Z"/>
    <path fill="light-dark(#418681, #293e64)" d="M0 237l85 18 67-6 140 34 174-16 83-22 61 6 58-17 84 32 96-41 352 54v39H0Z"/>
    ${skyline()}
    <g transform="translate(704 15) scale(1.24)">${needle}</g>
    <g stroke="light-dark(#103e42, #091a29)" fill="none" stroke-width="3">
      <circle cx="1012" cy="267" r="44" fill="#f6b979"/>
      <g class="spokes">
        ${Array.from({length:12},(_,i)=>`<path transform="rotate(${30*i} 1012 267)" d="M1012 267v-44h4v4h-8v-4h4" stroke-width="2"/>`).join("")}
      </g>
      <path d="M995 308l17-41 17 41"/>
      <g class="gulls" stroke="light-dark(#103e42, #b1c6e6)">
        <path d="M539 54q10-6 20 4 6-13 18-12"/>
        <path d="M501 71q8-5 14 2 4-9 13-8"/>
      </g>
    </g>
    <path fill="light-dark(#103e42, #091a29)" d="M0 256l130 26 87-6 117 22 197-20 92 14 97-13 24 4v-21h26v16h12v-36h37v37h31v-12h55v18h51v12h120v-31h54v-12h70v60H0Z"/>
    <path fill="light-dark(#126264, #103451)" d="M0 310h1200v90H0z"/>
    <g fill="url(#ripples)">
      <path class="swell" d="M-25 310h1250v29H-25zm0 58h1250v32H-25z"/>
      <path class="swell" d="M-25 339h1250v29H-25z"/>
    </g>
    <g class="ferry">
      <path fill="#fff3cf" d="M0 349h31v-22h12v-10h25v8h36v-8h25v10h10v22h27l-19 12H18Z"/>
      <path fill="light-dark(#103e42, #091a29)" d="M0 349h166l-17 14H18zm38-17h94v9H38zm36-20h9v13h-9zm14 0h9v13h-9z"/>
      <path stroke="#fff3cf" stroke-width="3" stroke-dasharray="3 6" d="M40 337h90" />
      <path stroke="light-dark(#fa6843, #ffe4a5)" stroke-width="4" d="M40 317h31m30 0h31"/>
      <path stroke="#fff3cf" stroke-width="2" d="M-18 364h187M7 371h66m9 0h23"/>
    </g>
  </svg>`;
}

const labels = ["About", "Work", "My story", "Beliefs", "Bike trip", "Life", "Projects"];
function chapter(id) {
  return `<h2>${sections[id].title}</h2><div>${body(id)}</div>`;
}

export function render() {
  return `<div class="sound">
    <div class="greeting"><span>Greetings from Seattle, WA</span>${nameTag}
    <p>Software engineer &amp; engineering leader</p></div>
    ${bay()}
    ${motionButton}
  </div>
  <div class="crossings" role="group" aria-label="Profile sections">
    ${topics.map((id,i)=>`<button aria-pressed="${i===0}">${labels[i]}</button>`).join("")}
  </div>
  <section aria-live="polite">${chapter("about")}</section>`;
}

export function setup({ preview }) {
  if (preview) return;
  const scene = document.querySelector(".sound");
  enableMotion(scene);
  const ferry = scene.querySelector(".ferry");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const stopSpacing = 150;
  const msPerStop = 550;
  let crossing;
  // The destination is already set underneath the temporary travel animation.
  function stopCrossing() {
    crossing?.cancel();
  }
  reducedMotion.addEventListener("change", stopCrossing);

  function sailTo(index) {
    // Read the current position before cancelling an unfinished crossing.
    const x = new DOMMatrixReadOnly(getComputedStyle(ferry).transform).m41;
    const destination = 65 + stopSpacing * index;
    crossing?.cancel();
    ferry.style.transform = `translateX(${destination}px)`;
    if (reducedMotion.matches || x === destination) return;
    crossing = ferry.animate(
      [{ transform: `translateX(${x}px)` }, { transform: ferry.style.transform }],
      { duration: Math.abs(destination - x) / stopSpacing * msPerStop, easing: "linear" },
    );
  }

  const stops = document.querySelectorAll(".crossings button");
  stops.forEach((stop, i) => {
    stop.onclick = () => {
      stops.forEach(button => button.setAttribute("aria-pressed", button === stop));
      sailTo(i);
      document.querySelector(".seattle section").innerHTML = chapter(topics[i]);
    };
  });
  return () => {
    reducedMotion.removeEventListener("change", stopCrossing);
    stopCrossing();
  };
}
