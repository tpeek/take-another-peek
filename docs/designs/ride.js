import { $, sections, body, nameTag } from "../profile.js";

const scene = `<svg class="scene" viewBox="0 0 1200 330" aria-hidden="true">
<circle fill="light-dark(#ffac41, #ffdfa0)" cx="794" cy="138" r="119"/>
<path fill="light-dark(#9ab3a1, #456c73)" d="M0 154L170 70 313 122 461 25 775 201 1010 70 1200 173V330H0"/>
<path fill="light-dark(#48776b, #24515a)" d="M0 101L240 205 460 148 715 232 1200 37V330H0"/>
<path fill="light-dark(#113e38, #092326)" d="M0 190Q450 345 1200 169V330H0"/>
<g transform="translate(600 233) rotate(-3)" stroke="#fff5d7" stroke-width="4" fill="none" stroke-linejoin="round">
<g stroke-linecap="round">
<path class="leg" stroke="light-dark(#9ab3a1, #456c73)" stroke-width="6" d="M-13 -36L3 -18L-10 0h6"/>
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
<circle r="3" fill="light-dark(#113e38, #092326)" stroke-width="2"/>
<path stroke-width="8" d="M-13 -36L8 -61"/>
<path stroke-width="5" d="M8 -61L13 -46L27 -42"/>
<circle cx="17" cy="-70" r="7" fill="#fff5d7"/>
<path class="leg" stroke-width="6" d="M-13 -36L11 -25L10 0h6"/>
</g></g></svg>`;

export const name = "Ride";
export const rowArt = scene;

const journal = [
  {
    "day": "Day 11",
    "quote": "The second time, I was surrounded. Those eerily high pitched yelps and howls came from behind, in front, and to the right side.",
    "url": "https://snakebiked.blogspot.com/2014/07/day-11.html"
  },
  {
    "day": "Day 111",
    "quote": "Even though I had plenty of food, I bought a slice of pizza and powerbars to celebrate.",
    "url": "https://snakebiked.blogspot.com/2014/10/day-111.html"
  },
  {
    "day": "Day 106",
    "quote": "I figured being next to the river meant no more hills- wrong.",
    "url": "https://snakebiked.blogspot.com/2014/10/day-106.html"
  },
  {
    "day": "Day 42",
    "quote": "When I got to the first town, I brilliantly decided to get a half gallon of chocolate milk.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-42.html"
  },
  {
    "day": "Day 16",
    "quote": "From the summit, you could see part of a double rainbow and beautiful mountains.",
    "url": "https://snakebiked.blogspot.com/2014/07/day-16.html"
  },
  {
    "day": "Day 8",
    "quote": "The day was probably the hottest yet, so the ice cream put me in heaven.",
    "url": "https://snakebiked.blogspot.com/2014/07/day-8.html"
  },
  {
    "day": "Day 110",
    "quote": "Since Delaware, if I'm not mistaken, I've gotten a state every day.",
    "url": "https://snakebiked.blogspot.com/2014/10/day-110.html"
  },
  {
    "day": "Day 95",
    "quote": "Google tried to take me down a non-existent trail through the woods, but I found another quick way around.",
    "url": "https://snakebiked.blogspot.com/2014/10/day-95.html"
  },
  {
    "day": "Day 93",
    "quote": "Unfortunately, if you can't build a house, you probably can't pitch a tent.",
    "url": "https://snakebiked.blogspot.com/2014/10/day-93.html"
  },
  {
    "day": "Day 90",
    "quote": "When I finally did get out of my tent, fog had rested over the town.",
    "url": "https://snakebiked.blogspot.com/2014/09/day-90.html"
  },
  {
    "day": "Day 87",
    "quote": "I found a spot for my tent and looked around for anthills and sure enough, there was one right by me.",
    "url": "https://snakebiked.blogspot.com/2014/09/day-87.html"
  },
  {
    "day": "Day 84",
    "quote": "At least I know I'm not what the dogs are barking at.",
    "url": "https://snakebiked.blogspot.com/2014/09/day-84.html"
  },
  {
    "day": "Day 71",
    "quote": "I finally got to a place where I could see for miles, right before the sunset.",
    "url": "https://snakebiked.blogspot.com/2014/09/day-71.html"
  },
  {
    "day": "Day 70",
    "quote": "I don't know if I want to go that long without a shower yet.",
    "url": "https://snakebiked.blogspot.com/2014/09/day-70.html"
  },
  {
    "day": "Day 63",
    "quote": "Awesome, I just popped that front tire.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-63.html"
  },
  {
    "day": "Day 57",
    "quote": "So I decided to just keep on going- I'd figure it out when I had less time until sunset.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-57.html"
  },
  {
    "day": "Day 52",
    "quote": "It's amazing, the random connections you can find with people you just met.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-52.html"
  },
  {
    "day": "Day 48",
    "quote": "As I write this, the outside of my tent is completely surrounded by mosquitoes.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-48.html"
  },
  {
    "day": "Day 41",
    "quote": "I got donuts, sour gummy worms, a chocolate muffin and a burrito.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-41.html"
  },
  {
    "day": "Day 40",
    "quote": "I was sweating when I emerged from my tent, only to freeze because of the wind.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-40.html"
  },
  {
    "day": "Day 39",
    "quote": "This is the third person to stop to give me something- there are some really awesome people out there.",
    "url": "https://snakebiked.blogspot.com/2014/08/day-39.html"
  },
  {
    "day": "Day 37",
    "quote": "They seemed excited for me and wanted a picture with me- awesome, I have fans!",
    "url": "https://snakebiked.blogspot.com/2014/08/day-37.html"
  },
  {
    "day": "Day 17",
    "quote": "No rainbows today, but I did see wild horses.",
    "url": "https://snakebiked.blogspot.com/2014/07/day-17.html"
  },
  {
    "day": "Day 15",
    "quote": "Right after we loaded up my bike, the mountains I used to be heading towards lit up to reveal a rainbow behind it.",
    "url": "https://snakebiked.blogspot.com/2014/07/day-15.html"
  },
  {
    "day": "Day 14",
    "quote": "The wind, both when it is soft or fast, can always sound like an animal pawing at my tent.",
    "url": "https://snakebiked.blogspot.com/2014/07/day-14.html"
  },
  {
    "day": "Day 7",
    "quote": "The sun was setting beautifully as I set up my tent.",
    "url": "https://snakebiked.blogspot.com/2014/07/day-7.html"
  }
];

export function render() {
  const { day, quote, url } = journal[Math.floor(Math.random() * journal.length)];
  const excerpt = `<figure class="journal-note">
    <button type="button" id="shuffleQuote" aria-label="Refresh journal quote" title="Refresh journal quote">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-13.7-4.6M4 13a8 8 0 0 0 13.7 4.6"/>
      </svg>
    </button>
    <blockquote aria-live="polite" aria-atomic="true" cite="${url}">“${quote}”</blockquote>
    <figcaption><a href="${url}">Cycling journal · ${day} ↗</a></figcaption>
  </figure>`;
  return `<section class="land"><div>7,400 MILES &nbsp; / &nbsp; 48 STATES &nbsp; / &nbsp; 111 DAYS</div>${nameTag}${body("about", true)}<div class="ride-scene">${scene}<button type="button" id="playRide" class="scene-motion paused" aria-label="Replay ride" hidden></button></div><section class="trip"><label>Trip progress <output aria-live="off"></output><input aria-label="Trip progress in miles" type="range" min="0" max="7400" step="1" value="7400"></label></section><h2>${sections.ride.title}</h2>${body("ride")}${excerpt}<section class="dayjob"><h2>${sections.work.title}</h2>${body("work", true)}</section><section class="dayjob"><h2>${sections.building.title}</h2>${body("building")}</section></section>`;
}

export function setup({ preview }) {
  const quote = $(".journal-note blockquote");
  const source = $(".journal-note a");
  $("#shuffleQuote").onclick = () => {
    const choices = journal.filter((entry) => entry.url !== quote.cite);
    const next = choices[Math.floor(Math.random() * choices.length)];
    quote.cite = source.href = next.url;
    source.textContent = `Cycling journal · ${next.day} ↗`;
    quote.textContent = `“${next.quote}”`;
  };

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
    slider.setAttribute("aria-valuetext", miles.format(slider.valueAsNumber) + " miles");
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
    button.classList.add("paused");
    const action = slider.valueAsNumber === end ? "Replay" : slider.valueAsNumber ? "Resume" : "Play";
    button.setAttribute("aria-label", action + " ride");
  }
  function play() {
    const from = slider.valueAsNumber === end ? 0 : slider.valueAsNumber;
    const start = performance.now();
    button.classList.remove("paused");
    button.setAttribute("aria-label", "Pause ride");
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
  button.hidden = Boolean(preview);
  if (preview || motion.matches) draw(end);
  else play();
  if (preview) return;
  function motionChanged() {
    if (motion.matches && frame !== null) pause();
  }
  motion.addEventListener("change", motionChanged);
  return () => {
    cancelAnimationFrame(frame);
    motion.removeEventListener("change", motionChanged);
  };
}
