import { $, sections, topics, body, nameTag } from "../profile.js";

// Seven sections make one hex island: a start tile and one tile for each side of the die.
const board = { width: 324, height: 320, x: 162, y: 156 };
const tile = { width: 100, height: 115.47 };
// The last spot stays empty until someone wins.
const spots = [[0, 0], [-0.5, -1], [0.5, -1], [1, 0], [0.5, 1], [-0.5, 1], [-1, 0], [0, 2]]
  .map(([x, y]) => ({ x: board.x + x * 103, y: board.y + y * 89.2 }));
const hex = "M50 0 100 28.87V86.6L50 115.47 0 86.6V28.87Z";
// Measure both from the board's width so tiles hold still when the board grows taller.
const percent = ({ x, y }) => `left:${(x / board.width) * 100}cqw;top:${(y / board.width) * 100}cqw`;

// Draw every scene on a ground line at y = 62, leaving the label and the pawn clear.
const tree = (x, crown, fruit) => `<path fill="#6d4431" d="M${x - 1.5} 50h3v12h-3z"/>
  <circle cx="${x}" cy="44" r="9.5" fill="${crown}"/>
  <g fill="${fruit}"><circle cx="${x - 4}" cy="42" r="2"/><circle cx="${x + 3}" cy="39.5" r="2"/><circle cx="${x + 2}" cy="47.5" r="2"/></g>`;
const block = (x, y, color, shape) => `<path fill="${color}" d="M${x} ${y}h15v15h-15z"/>
  <path fill="#fff6df" d="M${x} ${y}${shape}"/>`;
const round = "m3.5 7.5a4 4 0 0 1 8 0 4 4 0 0 1-8 0", square = "m4 4h7v7h-7z", triangle = "m7.5 3 5 8.5h-10z";
const art = {
  about: ["#9ad8d8", "#dcebb4", `<path fill="#fff6df" d="M45 62 63 38l18 24z"/>
    <path fill="#6aa9b5" d="m55 49 8-11 8 11-4 3-4-3-4 3z"/>
    <path fill="#2b1733" d="M29.5 62c2-7 2.5-14 2.5-21h4c0 7 .5 14 2.5 21h-3.2L34 52l-1.3 10zM24 37h20l-5 4.5H29zM28 34h12l2 2.5H26zM33.3 25h1.4v9h-1.4z"/>
    <path fill="#c81e5b" d="M46 53l7-6 7 6v9H46z"/><path fill="#fff6df" d="M51 56h4v6h-4z"/>`],
  work: ["#c4b4ef", "#e9e1fb", block(19, 47, "#c81e5b", round) + block(35, 47, "#1f7f86", square) + block(51, 47, "#2b1733", triangle) +
    block(27, 31, "#e58a12", triangle) + block(43, 31, "#3c8a50", round)],
  story: ["#f7a98b", "#ffe0cc", ["#1f7f86", "#fff6df", "#c81e5b", "#e58a12", "#3c8a50"].map((color, i) =>
    `<path fill="${color}" d="M${[16, 18, 15, 19, 17][i]} ${57 - i * 5}h24v5h-24z"/>`).join("") +
    `<path fill="#fff6df" d="M46 35h28v21H46zM52 58h16v4H52z"/><path fill="#2b1733" d="M49 38h22v15H49z"/>
     <path fill="none" stroke="#8fe3a4" stroke-width="2" d="m52.5 42 3.5 3-3.5 3M58 49h6"/>`],
  beliefs: ["#93bff0", "#dbe9fb", `<path fill="#ffe27a" d="m40 31 60-13v24zM40 31 0 22v17z"/>
    <path fill="#fff6df" d="M36 36h10l3 26H33z"/><path fill="#c81e5b" d="M35.2 43h11.6l.8 6.5H34.4zM33.7 56h14.6l.7 6H33z"/>
    <path fill="#2b1733" d="M34 34h14v2.5H34zM37 28h8v6h-8zM35.5 28 41 23l5.5 5z"/><path fill="#ffe27a" d="M39 29.5h4V33h-4z"/>
    <path fill="#5a6f93" d="M22 62c3-6 8-5 11-3h16c4-2 9-2 12 3z"/>`],
  ride: ["#f8df80", "#f1efbd", `<circle cx="66" cy="36" r="8" fill="#f07f3c"/>
    <g fill="none" stroke="#2b1733" stroke-width="2"><circle cx="27" cy="52.5" r="8.5"/><circle cx="55" cy="52.5" r="8.5"/></g>
    <path fill="none" stroke="#c81e5b" stroke-width="2.6" stroke-linejoin="round" d="M27 52.5 34 40h16L40 52.5zM32 36l8 16.5M55 52.5 49 35"/>
    <path fill="none" stroke="#2b1733" stroke-width="2.6" stroke-linecap="round" d="M28.5 36H35M49 35h5.5"/>
    <path fill="#1f7f86" d="M17 41h10v8H17z"/>`],
  life: ["#aee0b6", "#e4f2c8", tree(17, "#3c8a50", "#e0322f") + tree(35, "#2f7560", "#ff9db4") + tree(53, "#4d9a48", "#6d3aa0") + tree(71, "#35805a", "#4a2440")],
  building: ["#f7b8cb", "#fde4ea", `<path fill="#fff6df" d="M46 47h26v15H46z"/><path fill="#1f7f86" d="M49 50h5v5h-5zM57 50h5v5h-5zM65 50h4v5h-4z"/>
    <path fill="none" stroke="#2b1733" stroke-width="2" stroke-linejoin="round" d="M24 62V27h6v35M24 55l6-7-6-7 6-7-6-7M17 31h55M27 23 17 31M27 23l38 8M60 31v6"/>
    <path fill="#e58a12" d="M54 37h12v7H54z"/>`],
  games: ["#3fc4b1", "#cdf5ec", `<path fill="#2b1733" d="M54 44h18v18H54z"/><path fill="#fff6df" stroke="#2b1733" stroke-width="1.5" stroke-linejoin="round" d="m64 50 11 5-5 1.5-2 5z"/>
    <path fill="#c81e5b" d="M36 25h8v13h-8zM36 51h8v11h-8z"/><path fill="#fff6df" d="M28 41h7v7h-7z"/><path fill="#2b1733" d="M32 43h2v2h-2z"/>
    <path fill="#1d6b45" d="M16 47h3v15h-3zM10 53h6v3h-6zM19 56h5v3h-5z"/><path fill="#ffe27a" d="M13 36h9v3h3v6h-3v3h-9v-3h-3v-6h3z"/><path fill="#c81e5b" d="M15.5 40h4v4h-4z"/>`],
};
// Sky and ground run far past the left edge so a card can use the scene as its banner.
const scene = (id) => `<path fill="${art[id][0]}" d="M-900 0H100v63H-900z"/>${art[id][2]}<path fill="${art[id][1]}" d="M-900 62H100v54H-900z"/>`;

// Winning the game opens a tile for more of them. Keep the copy in step with the projects page.
const prize = topics.length;
const games = `<p>Grow a pixel garden, slip through walls, or erase a black box one click at a time.</p>
  <p>Save any game as a single HTML file to play offline.</p><a href="https://games.tylerpeek.com/">Play my games</a>`;
const ids = [...topics, "games"];
const titles = [...topics.map((id) => sections[id].title), "Games"];

const faces = ["4", "08", "048", "0268", "02468", "023568"];
// Pips sit on a grid from -1 to 1 so the tokens and the die share them.
const pips = (n) => Array.from(faces[n - 1], (i) => `<circle cx="${(i % 3) - 1}" cy="${Math.floor(i / 3) - 1}" r=".36"/>`).join("");
const star = "m0-5.5 1.6 3.6 3.9.4-2.9 2.6.8 3.9L0 3-3.4 5l.8-3.9-2.9-2.6 3.9-.4z";
const trophy = "M-3.2-5h6.4v1h2v1.6A2.8 2.8 0 0 1 2.7.4 3.2 3.2 0 0 1 .8 1.7V3.4h2V5h-5.6V3.4h2V1.7A3.2 3.2 0 0 1-2.7.4 2.8 2.8 0 0 1-5.2-2.4V-4h2z";
const token = (n, sides = n > 0 && n < 7) => `<g class="tb-token" transform="translate(50 14)"><rect x="-7.5" y="-7.5" width="15" height="15" rx="3.5"/>
  <g transform="scale(${sides ? 4.2 : 1})">${sides ? pips(n) : `<path d="${n ? trophy : star}"/>`}</g></g>`;

// Turn a point around the y axis, then the x axis, in degrees.
function spin([x, y, z], [down, across]) {
  const a = (across * Math.PI) / 180, b = (down * Math.PI) / 180;
  const side = x * Math.cos(a) + z * Math.sin(a), depth = z * Math.cos(a) - x * Math.sin(a);
  return [side, y * Math.cos(b) - depth * Math.sin(b), y * Math.sin(b) + depth * Math.cos(b)];
}
// How far to turn the die to bring each number to the front.
const turns = [[0, 0], [-90, 0], [0, -90], [0, 90], [90, 0], [0, 180]];
// Draw the visible sides as flat shapes, which every browser renders the same way.
const cube = (angle) => turns.map(([down, across], i) => {
  const [right, below, out] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((axis) =>
    spin(spin(spin(axis, [-down, -across]), angle), [-16, 20]));
  if (out[2] <= 0) return "";
  const matrix = [...right.slice(0, 2), ...below.slice(0, 2), ...out.slice(0, 2)].map((n) => n.toFixed(4));
  return `<g transform="matrix(${matrix.join(" ")})"><path fill="#d9bd85" d="M-1-1h2v2h-2z"/>
    <rect x="-.97" y="-.97" width="1.94" height="1.94" rx=".3" fill="#fff6df"/><g fill="#2b1733" transform="scale(.52)">${pips(i + 1)}</g>
    <path fill="#8a5a1c" opacity="${((1 - out[2]) * 0.3).toFixed(3)}" d="M-1-1h2v2h-2z"/></g>`;
}).join("");

const figure = "M20 2c-5 0-8 3.6-8 8 0 2 .8 3.6 1.8 5C8 17 2 20 2 24c0 3 3 3.5 8 3.5C9 31 5 35.5 5 38c0 1 .8 1.5 2 1.5h8.5c1 0 1.4-.4 1.8-1.2L20 32.5l2.7 5.8c.4.8.8 1.2 1.8 1.2H33c1.2 0 2-.5 2-1.5 0-2.5-4-7-5-10.5 5 0 8-.5 8-3.5 0-4-6-7-11.8-9 1-1.4 1.8-3 1.8-5 0-4.4-3-8-8-8z";
const pawn = `<svg aria-hidden="true" viewBox="0 0 40 44"><path fill="#7d0f37" d="${figure}" transform="translate(0 3.5)"/><path fill="#d8286a" d="${figure}"/></svg>`;

const card = (i) => `<div class="tb-banner" style="background:${art[ids[i]][0]}"><h2>${titles[i]}</h2>
  <svg aria-hidden="true" viewBox="0 18 100 52">${scene(ids[i])}</svg></div><div class="tb-copy">${i === prize ? games : body(ids[i])}</div>`;
const intro = "Roll or pick a tile.";
const progress = (count) => `${count} of ${topics.length} explored`;

export const name = "Board Game";
export const rowArt = pawn;

export function render() {
  const tiles = ids.map((id, i) => `<button type="button" class="tb-tile" style="${percent(spots[i])}"${i ? "" : ' aria-current="true"'}${i === prize ? " hidden" : ""}>
    <svg aria-hidden="true" viewBox="0 0 100 115.47">${scene(id)}<g class="tb-ring"><path d="${hex}"/><path d="${hex}" transform="translate(50 57.7) scale(.89) translate(-50 -57.7)"/></g>${token(i)}</svg>
    <span>${titles[i]}</span><span class="visually-hidden tb-note"></span></button>`).join("");
  const island = spots.map(({ x, y }, i) => `<path${i === prize ? ' class="tb-plot"' : ""} d="${hex}" transform="translate(${x - 50} ${y - tile.height / 2})"/>`).join("");
  return `<div class="tb">${nameTag}
  <div class="tb-board" role="group" aria-label="Board tiles">
    <svg class="tb-island" aria-hidden="true" viewBox="0 0 ${board.width} ${board.height}"><g class="tb-edge" transform="translate(0 7)">${island}</g><g>${island}</g></svg>
    ${tiles}<div class="tb-pawn" style="${percent(stand(0))}">${pawn}</div>
  </div>
  <section class="tb-card" aria-label="Current card">${card(0)}</section>
  <div class="tb-play"><button type="button" class="tb-roll"><svg class="tb-die" aria-hidden="true" viewBox="-1.5 -1.5 3 3">${cube(turns[0])}</svg><span class="tb-verb">Roll</span></button>
    <p role="status"><span class="tb-news">${intro} Explore all seven to unlock one more.</span> <span class="tb-count">${progress(1)}</span></p></div>
  </div>`;
}

// The pawn's feet, right of each scene.
function stand(index) {
  return { x: spots[index].x + 33, y: spots[index].y + 9 };
}

export function setup({ preview } = {}) {
  if (preview) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const tiles = [...document.querySelectorAll(".tb-tile")];
  const piece = $(".tb-pawn"), die = $(".tb-die"), dealt = $(".tb-card"), verb = $(".tb-verb");
  const layout = $(".tb");
  const explored = new Set([0]);
  // True from winning the prize until someone looks at it.
  let waiting = false;
  let position = 0, angle = turns[0], rolling;

  const found = () => topics.filter((_, i) => explored.has(i)).length;
  const won = () => found() === topics.length;
  const unlocked = () => layout.classList.contains("tb-won");
  function unlock() {
    layout.classList.add("tb-won");
    tiles[prize].hidden = false;
  }
  function say(news) {
    $(".tb-news").textContent = news;
    $(".tb-count").textContent = progress(found());
  }
  function mark() {
    tiles.forEach((button, i) => {
      button.toggleAttribute("data-explored", explored.has(i));
      button.querySelector(".tb-note").textContent = explored.has(i) ? ", explored" : "";
      if (i === position) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    verb.textContent = waiting ? "New tile" : won() ? "Play again" : "Roll";
  }
  function hop(from) {
    const to = piece.getBoundingClientRect();
    const x = from.left - to.left, y = from.top - to.top;
    const height = to.height * 1.3;
    piece.animate([
      { translate: `${x}px ${y}px`, easing: "cubic-bezier(.2,.6,.4,1)" },
      { translate: `${x / 2}px ${y / 2 - height}px`, scale: 1.2, easing: "cubic-bezier(.6,0,.8,.4)" },
      { translate: "0 0" },
    ], 480);
    dealt.animate([{ transform: "perspective(1200px) rotateY(-85deg)" }, { transform: "perspective(1200px) rotateY(0)" }],
      { duration: 380, delay: 180, fill: "backwards", easing: "cubic-bezier(.2,.8,.3,1)" });
  }
  function move(index, news) {
    const from = piece.getBoundingClientRect();
    const changed = index !== position, before = won();
    position = index;
    explored.add(index);
    piece.style.cssText = percent(stand(index));
    dealt.innerHTML = card(index);
    if (index === prize) waiting = false;
    else if (won() && !before) {
      news = titles[index] + ". You win" + (unlocked() ? "!" : " a new tile!");
      if (!unlocked()) {
        waiting = true;
        layout.classList.add("tb-unlocking");
        unlock();
        try {
          sessionStorage.boardgame = "won";
        } catch {}
      }
    }
    mark();
    say(news);
    if (changed && !motion.matches) hop(from);
  }
  function stop() {
    cancelAnimationFrame(rolling);
    rolling = undefined;
    die.innerHTML = cube(angle);
  }
  function roll() {
    if (rolling) return;
    // Bring the board back into view for anyone rolling from further down the card.
    if ($(".tb-board").getBoundingClientRect().top < 0)
      scrollTo({ top: 0, behavior: motion.matches ? "instant" : "smooth" });
    if (waiting) return move(prize, "Games. Thanks for playing!");
    if (won()) {
      explored.clear();
      return move(0, "New game. " + intro);
    }
    const number = 1 + Math.floor(Math.random() * 6);
    // Skip past explored tiles so every roll finds something new.
    let target = number;
    while (explored.has(target)) target = (target % 6) + 1;
    const title = titles[target];
    const news = target === number ? `You rolled a ${number}. ${title}.`
      : `${number} is explored. On to ${title}.`;
    const settle = () => {
      stop();
      move(target, news);
    };
    const from = angle;
    angle = turns[number - 1];
    if (motion.matches) return settle();
    let start;
    rolling = requestAnimationFrame(function tumble(now) {
      start ??= now;
      const left = Math.max(0, 1 - (now - start) / 850) ** 3;
      if (!left) return settle();
      die.innerHTML = cube(angle.map((to, i) => to - (to + 360 - from[i]) * left));
      rolling = requestAnimationFrame(tumble);
    });
  }
  tiles.forEach((button, i) => {
    button.onclick = () => {
      stop();
      move(i, titles[i] + ".");
    };
  });
  $(".tb-roll").onclick = roll;
  // Keep the prize on the board for the rest of the visit.
  try {
    if (sessionStorage.boardgame === "won") {
      unlock();
      $(".tb-news").textContent = intro;
    }
  } catch {}
  mark();
  return stop;
}
