import { enableMotion, motionButton } from "../scenery.js";
import { body, nameTag, sections, topics } from "../profile.js";

export const name = "Alaska";
export const rowArt = `<svg viewBox="0 0 100 60"><circle cx="74" cy="18" r="13" fill="#ffce87"/>
  <path fill="#90f5d4" d="M0 55 39 5 60 36 72 24 100 55Z"/>
  <path fill="#123450" d="M39 5 30 31 41 26 36 42 53 32Z"/></svg>`;

// Repeatable scenery keeps the gallery and screenshot tests in sync.
function landscape() {
  let seed = 49;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
  const stars = repeat(145, () =>
    `<circle cx="${Math.floor(random()*1200)}" cy="${Math.floor(random()*290)}" r="${random() > .9 ? 1.6 : .8}"/>`);
  const trees = repeat(100, i => {
    const x = i < 50 ? i*7 : 1200 - (i-50)*6;
    const h = Math.round((25 + random()*145) * (1 - i%50/51));
    return `<use href="#ak-fir" transform="translate(${x} 0) scale(${h/100})"/>`;
  });
  const ripples = repeat(100, () =>
    `M${Math.floor(random()*1200)} ${385+Math.floor(random()*115)}h${Math.floor(random()*70)}`);
  return `<div class="ak-scene" aria-hidden="true">
  <svg viewBox="0 0 1200 500" preserveAspectRatio="none">
    <defs>
      <linearGradient id="ak-sky" x2="0" y2="1">
        <stop stop-color="var(--sky)"/><stop offset="1" stop-color="var(--horizon)"/>
      </linearGradient>
      <linearGradient id="ak-light" x2="0" y2="1">
        <stop stop-color="#636aff" stop-opacity="0"/><stop offset=".68" stop-color="#30edbd" stop-opacity=".45"/>
        <stop offset="1" stop-color="#afffd3"/>
      </linearGradient>
      <linearGradient id="ak-water" x2="0" y2="1">
        <stop stop-color="var(--horizon)"/><stop offset="1" stop-color="var(--ridge)"/>
      </linearGradient>
      <linearGradient id="ak-fade">
        <stop offset=".18" stop-color="white" stop-opacity="0"/>
        <stop offset=".46" stop-color="white"/>
      </linearGradient>
      <mask id="ak-curtain" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="380">
        <rect width="1200" height="380" fill="url(#ak-fade)"/>
      </mask>
      <path id="ak-fir" d="M0-100 -10-64 -5-67 -16-40 -9-43 -22-14 -14-18 -24 1H24L14-18 22-14 9-43 16-40 5-67 10-64Z"/>
      <g id="ak-range">
        <path fill="var(--ridge)" d="M0 202 134 274 210 245 345 324 456 263 516 282 665 181 710 217 762 188 810 210 920 84 957 131 975 124 1070 221 1121 190 1200 245V380H0Z"/>
        <path fill="var(--snow)" d="M456 263 516 282 665 181 710 217 762 188 810 210 920 84 957 131 975 124 1070 221 1121 190 1200 245 1120 210 1089 250 1045 221 1024 222 975 146 986 186 935 141 920 84 889 171 896 164 834 254 847 211 799 246 762 188 731 244 738 219 690 268 665 181 648 226 622 231 590 276 602 245 517 305Z"/>
        <path fill="var(--facet)" d="M920 84 889 171 896 164 834 254 775 310 895 253 918 194 946 226 930 168 978 230 956 166 935 141Z M665 181 648 226 622 231 590 276 543 321 674 263Z"/>
        <path fill="var(--hill)" d="M0 258 172 301 246 299 426 361 556 331 624 341 758 282 806 298 998 239 1090 276 1200 251V380H0Z"/>
        <path fill="var(--ink)" d="M0 280 203 342 330 352 510 380H0ZM1200 285 1035 331 950 332 750 380H1200Z"/>
      </g>
    </defs>
    <path fill="url(#ak-sky)" d="M0 0H1200V380H0Z"/>
    <g class="ak-night">
      <g fill="white" opacity=".7">${stars}</g>
      <g class="ak-aurora" fill="url(#ak-light)" mask="url(#ak-curtain)">
        <path d="M160-90H1280V90C960-220 985 170 751 103S590 121 160 280Z"/>
        <path opacity=".7" d="M210-30H1250V162C1030 39 884 184 775 143S663 177 210 245Z"/>
      </g>
    </g>
    <linearGradient id="ak-shade">
      <stop offset=".22" stop-color="#061830" stop-opacity=".87"/>
      <stop offset=".58" stop-color="#061830" stop-opacity="0"/>
    </linearGradient>
    <path class="ak-night" fill="url(#ak-shade)" d="M0 0H1200V380H0Z"/>
  </svg>
  <div class="ak-sun"></div>
  <svg viewBox="0 0 1200 500" preserveAspectRatio="none">
    <g class="ak-birds" fill="none" stroke="var(--hill)" stroke-width="2.5" stroke-linecap="round">
      <path d="M580 135q9-2 14 5 3-9 13-11"/>
      <path d="M613 151q7-2 11 4 3-7 10-8"/>
      <path d="M551 160q6-2 10 4 3-7 10-8"/>
    </g>
    <use href="#ak-range"/>
    <path fill="url(#ak-water)" d="M0 380H1200V500H0Z"/>
    <use href="#ak-range" transform="translate(0 570) scale(1 -.5)" opacity=".56"/>
    <path class="ak-ripples" stroke="var(--snow)" opacity=".42" stroke-width="2" d="${ripples}"/>
    <g fill="var(--ink)" transform="translate(0 430)">
      ${trees}
      <path d="M0-23 279-5 393 17 213 23 0 72ZM1200-18 955-8 846 9 1010 17 1200 61Z"/>
      <path d="M933 0V-44L966-73H1020L1052-44H1043V0Z"/>
      <path fill="var(--snow)" d="M922-42 965-78H1022L1057-42H1007L966-70 931-42Z"/>
      <g class="ak-smoke" fill="none" stroke="#d1f3f2" stroke-linecap="round">
        <path opacity=".38" stroke-width="5" d="M1004-90c-8-16 21-17 12-33s16-21 23-31"/>
        <path opacity=".22" stroke-width="8" d="M1004-90c0-19 25-16 19-33s21-19 29-39"/>
      </g>
      <path d="M997-62v-26h-3v-6h20v6h-3v26Z"/>
      <path fill="var(--facet)" d="M1006-88h5v26h-5Z"/>
      <path class="ak-windows" fill="#ffcc74" d="M948-37h12v16h-12zM965-37h12v16h-12zM1014-34h16v12h-16z"/>
    </g>
  </svg></div>`;
}

export function render() {
  return `<div class="ak-postcard">
    ${landscape()}
    <div class="ak-title"><span>Alaska &nbsp; / &nbsp; 49th state</span>${nameTag}
    <div role="radiogroup" aria-label="Alaska sky">
      <label><input type="radio" name="sky" checked>Northern lights</label>
      <label><input type="radio" name="sky">Midnight sun</label>
    </div></div>
    ${motionButton}
  </div>
  <div class="ak-notes"><div>${body("about")}</div>
    <div>${topics.filter(id => id !== "about").map(id =>
      `<details><summary>${sections[id].title}</summary>${body(id)}</details>`).join("")}</div>
  </div>`;
}

export function setup({ preview }) {
  if (!preview) enableMotion(document.querySelector(".ak-postcard"));
}
