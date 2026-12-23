import { $, sections, topics, body, nameTag } from "../profile.js";

// One track per section, top to bottom. Each row of the default beat is a row of pixels
// spelling PEEK. The letters start on steps 1, 5, 9 and 13, so every one lands on a beat.
// Odds are the chance out of nine that a new beat fills each step.
const tracks = [
  { voice: "Hi-hat", peek: "###.###.###.#.#.", odds: "8385838583858386" },
  { voice: "Snare", peek: "#.#.#...#...#.#.", odds: "0000900100009013" },
  { voice: "Click", peek: "#.#.#...#...#.#.", odds: "0130013001300142" },
  { voice: "Bass", peek: "###.##..##..##..", odds: "7142314271423143" },
  { voice: "Ride", peek: "#...#...#...#.#.", odds: "6060606060606060" },
  { voice: "Kick", peek: "#...#...#...#.#.", odds: "9001900190019020" },
  { voice: "Keys", peek: "#...###.###.#.#.", odds: "5023032050230321" },
];
const length = 16;
const draw = (track) => Array.from(tracks[track].odds, (chance) => Math.random() * 9 < chance);
const beats = {
  Peek: () => tracks.map(({ peek }) => Array.from(peek, (pixel) => pixel === "#")),
  New: () => tracks.map((_, track) => draw(track)),
  Clear: () => tracks.map(() => Array(length).fill(false)),
};
const news = { Peek: "Peek beat loaded.", New: "New beat loaded.", Clear: "All steps cleared." };

// Every step has its own note in A minor, so any pattern stays in key.
const bassNotes = [0, 0, 12, 0, 3, 3, 15, 3, -4, -4, 8, -4, -2, -2, 10, -2];
const keyNotes = [12, 15, 19, 22, 15, 19, 24, 19, 12, 15, 20, 24, 14, 17, 22, 26];
const pitch = (semitones) => 55 * 2 ** (semitones / 12);

// Each kit builds a voice from one or more layers of noise or oscillators.
// There are no samples to download. A layer without a frequency plays the step's note.
const kits = {
  Classic: {
    "Hi-hat": [{ wave: "noise", level: 0.6, decay: 0.05, filter: "highpass", cutoff: 8000 }],
    Snare: [{ wave: "noise", level: 0.42, decay: 0.16, filter: "highpass", cutoff: 1500 },
      { wave: "triangle", frequency: 220, drop: 160, level: 0.4, decay: 0.1 }],
    Click: [{ wave: "square", frequency: 1750, level: 0.6, decay: 0.03, filter: "bandpass", cutoff: 1750 }],
    Bass: [{ wave: "sawtooth", level: 0.6, decay: 0.2, filter: "lowpass", cutoff: 520 }],
    Ride: [{ wave: "noise", level: 0.16, decay: 0.4, filter: "highpass", cutoff: 9000 },
      ...[3130, 4210, 5470].map((frequency) => ({ wave: "square", frequency, level: 0.04, decay: 0.5, filter: "highpass", cutoff: 5000 }))],
    Kick: [{ wave: "sine", frequency: 160, drop: 48, level: 0.85, decay: 0.3 }],
    Keys: [{ wave: "triangle", octave: 1, level: 0.34, decay: 0.32 }, { wave: "sine", octave: 2, level: 0.15, decay: 0.22 }],
  },
  Soft: {
    "Hi-hat": [{ wave: "noise", level: 0.75, decay: 0.07, filter: "bandpass", cutoff: 5200 }],
    Snare: [{ wave: "noise", level: 0.5, decay: 0.2, filter: "bandpass", cutoff: 1300 },
      { wave: "sine", frequency: 190, drop: 140, level: 0.3, decay: 0.12 }],
    Click: [{ wave: "sine", frequency: 900, drop: 700, level: 0.5, decay: 0.05 }],
    Bass: [{ wave: "sine", level: 0.5, decay: 0.32, attack: 0.012 }, { wave: "triangle", octave: 1, level: 0.1, decay: 0.2, attack: 0.012 }],
    Ride: [{ wave: "noise", level: 0.16, decay: 0.5, attack: 0.01, filter: "bandpass", cutoff: 6500 }],
    Kick: [{ wave: "sine", frequency: 110, drop: 45, level: 0.8, decay: 0.26, attack: 0.006 }],
    Keys: [{ wave: "sine", octave: 1, level: 0.36, decay: 0.7, attack: 0.012 }, { wave: "sine", octave: 3, level: 0.05, decay: 0.25 }],
  },
  "8-bit": {
    "Hi-hat": [{ wave: "noise", rate: 0.5, level: 0.5, decay: 0.04 }],
    Snare: [{ wave: "noise", rate: 0.18, level: 0.55, decay: 0.14 }],
    Click: [{ wave: "square", frequency: 1320, level: 0.45, decay: 0.03 }],
    Bass: [{ wave: "triangle", level: 0.6, decay: 0.18 }],
    Ride: [{ wave: "noise", rate: 0.8, level: 0.2, decay: 0.3 }],
    Kick: [{ wave: "square", frequency: 190, drop: 40, level: 0.95, decay: 0.16 }],
    Keys: [{ wave: "square", octave: 1, level: 0.38, decay: 0.16 }],
  },
};

function synth() {
  const context = new AudioContext();
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const limiter = context.createDynamicsCompressor();
  limiter.connect(context.destination);
  let output;

  // Shape one source with a quick attack, a decay and an optional filter.
  function sound(layer, at, note) {
    const { wave, level, decay, attack = 0.003, filter, cutoff, rate = 1, octave = 0 } = layer;
    let source;
    if (wave === "noise") {
      source = context.createBufferSource();
      source.buffer = noise;
      source.playbackRate.value = rate;
    } else {
      const frequency = layer.frequency || pitch(note) * 2 ** octave;
      source = context.createOscillator();
      source.type = wave;
      source.frequency.setValueAtTime(frequency, at);
      source.frequency.exponentialRampToValueAtTime(layer.drop || frequency, at + 0.09);
    }
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    let last = source;
    if (filter) {
      last = context.createBiquadFilter();
      last.type = filter;
      last.frequency.value = cutoff;
      source.connect(last);
    }
    last.connect(gain).connect(output);
    source.start(at);
    source.stop(at + decay);
  }
  return {
    // Browsers hold audio until a visitor presses something. Without a sound device
    // this waits until the design closes, then rejects.
    wake: () => context.resume().catch(() => {}),
    // The wait is in milliseconds.
    play(kit, track, step, wait = 0) {
      if (!output) {
        output = context.createGain();
        output.connect(limiter);
      }
      const { voice } = tracks[track];
      const note = (voice === "Bass" ? bassNotes : keyNotes)[step];
      for (const layer of kits[kit][voice]) sound(layer, context.currentTime + 0.005 + wait / 1000, note);
    },
    // Fade the current output so a queued step cannot sound after Stop.
    hush() {
      output?.gain.setTargetAtTime(0, context.currentTime, 0.015);
      output = undefined;
    },
    close: () => context.close(),
  };
}

// A link holds each track as four hex digits, one bit per step.
const encode = (beat) => beat.map((row) => parseInt(row.map(Number).join(""), 2).toString(16).padStart(4, "0")).join("");
const decode = (code) => code.match(/.{4}/g).map((row) => Array.from(parseInt(row, 16).toString(2).padStart(length, "0"), (bit) => bit === "1"));
const slowest = 70, fastest = 150;
// Read a shared beat, falling back to the defaults for anything missing or malformed.
function shared() {
  const params = new URLSearchParams(location.search);
  const code = params.get("beat") || "";
  const found = /^[\da-f]{28}$/i.test(code);
  const tempo = Number(params.get("tempo"));
  const kit = params.get("kit");
  return {
    found,
    beat: found ? decode(code) : beats.Peek(),
    tempo: Number.isInteger(tempo) && tempo >= slowest && tempo <= fastest ? tempo : 118,
    kit: Object.hasOwn(kits, kit) ? kit : "Classic",
  };
}

// Music tends to move in groups of four bars. Redraw two tracks at a time so the groove
// carries on. Keys carries the melody and gets old first, so it takes every second change.
// Snare and Kick often redraw the same pattern, so they never share a change.
const phrase = 4;
const melody = 6;
const order = [melody, 0, 3, 1, melody, 4, 2, 5];

export const name = "Drum Machine";
export const rowArt = `<svg viewBox="0 0 71 34">${tracks.map(({ peek }, y) => Array.from(peek, (pixel, x) =>
  pixel === "#" ? `<path class="dm-ink-${x >> 2}" d="M${x * 4.5 + 0.5} ${y * 4.8 + 0.5}h4v4.2h-4z"/>` : "").join("")).join("")}</svg>`;

const icon = `<svg aria-hidden="true" viewBox="0 0 20 20"><path class="dm-start" d="M4 2v16l14-8z"/><path class="dm-halt" d="M3 3h14v14H3z"/></svg>`;

export function render() {
  const { found, beat, tempo, kit } = shared();
  const rows = tracks.map(({ voice }, track) => `<button type="button" class="dm-voice" style="--track:${track}" aria-label="${voice} sound">${voice}</button><span class="dm-again" style="--track:${track}" aria-hidden="true">${voice}</span>` +
    beat[track].map((on, step) => `<button type="button" class="dm-pad dm-ink-${step >> 2}${step > 7 ? " dm-late" : ""}" style="--track:${track};--step:${step}"
      aria-label="${voice} ${step + 1}" aria-pressed="${on}" tabindex="${track + step ? -1 : 0}"></button>`).join("")).join("");
  return `<div class="dm">
  <div class="dm-title">${nameTag}<p>Software engineer and engineering leader in Seattle. The Peek beat spells my last name. Press play, then make your own.</p></div>
  <div class="dm-transport">
    <button type="button" class="dm-play">${icon}<span>Play</span></button>
    <label><span>Tempo</span><input type="range" min="${slowest}" max="${fastest}" value="${tempo}" aria-valuetext="${tempo} beats per minute"><output>${tempo}</output></label>
  </div>
  <div class="dm-machine">
    <p class="visually-hidden" id="dm-help">Use the arrow keys to move between steps and tracks. With a mouse or finger, drag across steps to fill or clear them.</p>
    <div class="dm-grid" role="group" aria-label="Beat" aria-describedby="dm-help">${rows}</div>
    <div class="dm-tools">${Object.keys(beats).map((id) => `<button type="button" data-beat="${id}">${id === "Clear" ? id : id + " beat"}</button>`).join("")}
      <button type="button" class="dm-vary" aria-pressed="false"><span class="dm-bars" aria-hidden="true">${"<i></i>".repeat(phrase)}</span>Change every ${phrase} bars</button>
      <label>Sounds <select>${Object.keys(kits).map((id) => `<option${id === kit ? " selected" : ""}>${id}</option>`).join("")}</select></label>
      <button type="button" class="dm-share">Copy link</button>
      <input class="dm-link" readonly hidden aria-label="Link to this beat">
      <span role="status">${found ? "Shared beat loaded. Press Play to hear it." : ""}</span></div>
  </div>
  <div class="dm-notes">${topics.map((id, i) => `<section><h2>${sections[id].title}</h2><span class="dm-chip">${tracks[i].voice}</span>${body(id)}</section>`).join("")}</div>
  </div>`;
}

export function setup({ preview }) {
  if (preview) return;
  const pads = [...document.querySelectorAll(".dm-pad")];
  const chips = [...document.querySelectorAll(".dm-chip")];
  const play = $(".dm-play");
  const tempo = $(".dm-transport input");
  const status = $(".dm-tools [role=status]");
  const grid = $(".dm-grid");
  const kit = $(".dm-tools select");
  const vary = $(".dm-vary");
  const link = $(".dm-link");
  const isOn = (pad) => pad.getAttribute("aria-pressed") === "true";
  let sound, timer, active = 0, turn = 0, stroke, painted, chosen;
  // The Peek beat plays one phrase before the count starts, so the name has time to land.
  let bar = -phrase;
  // An untouched Peek beat turns the changes on by itself. Shared beats stay as they were sent.
  let auto = !shared().found;
  const set = (pad, on) => pad.setAttribute("aria-pressed", on);
  function say(message) {
    // Clear first so repeating a choice is announced again.
    status.textContent = "";
    requestAnimationFrame(() => (status.textContent = message));
  }
  function hear(track, step) {
    sound ??= synth();
    sound.wake();
    sound.play(kit.value, track, step);
  }

  const column = (step) => tracks.map((_, track) => pads[track * length + step]);
  function show(step) {
    pads.forEach((pad, i) => pad.classList.toggle("dm-now", i % length === step));
    chips.forEach((chip, track) => chip.classList.toggle("dm-hit", step >= 0 && isOn(pads[track * length + step])));
  }
  function queue(step, wait) {
    column(step).forEach((pad, track) => isOn(pad) && sound.play(kit.value, track, step, wait));
  }
  const changing = () => isOn(vary);
  // Light a mark for each bar played since the last change.
  function count() {
    [...$(".dm-bars").children].forEach((mark, i) => mark.classList.toggle("dm-lit", Boolean(timer) && changing() && i <= bar));
  }
  // Once a visitor makes the beat their own, undo an automatic start so nothing overwrites it.
  function claim() {
    const undo = auto && changing();
    auto = false;
    if (!undo) return "";
    set(vary, false);
    count();
    return `Change every ${phrase} bars is off.`;
  }
  function evolve() {
    for (let i = 0; i < 2; i++) {
      const track = order[turn++ % order.length];
      const row = pads.slice(track * length, (track + 1) * length);
      let next;
      // Make sure a new melody is different enough to notice.
      do next = draw(track);
      while (track === melody && row.filter((pad, step) => isOn(pad) !== next[step]).length < 3);
      row.forEach((pad, step) => set(pad, next[step]));
    }
  }
  // Show this step while the next one is queued at its exact time on the audio clock.
  // Timers can run late. The sound stays even.
  function advance(step, due) {
    show(step);
    const next = (step + 1) % length;
    if (!step) count();
    if (!next) {
      bar++;
      if (bar === phrase) {
        bar = 0;
        if (changing()) evolve();
      } else if (!bar && auto && !changing()) {
        set(vary, true);
        say(`Change every ${phrase} bars is on.`);
      }
    }
    const now = performance.now();
    const at = Math.max(now, due + 60000 / tempo.valueAsNumber / 4);
    queue(next, at - now);
    timer = setTimeout(advance, at - now, next, at);
  }
  function stop() {
    if (!timer) return;
    clearTimeout(timer);
    timer = undefined;
    sound.hush();
    bar = bar < 0 ? -phrase : 0;
    count();
    show(-1);
    play.lastChild.textContent = "Play";
    play.classList.remove("dm-on");
  }
  play.onclick = () => {
    if (timer) return stop();
    play.lastChild.textContent = "Stop";
    play.classList.add("dm-on");
    sound ??= synth();
    sound.wake();
    // Give the audio clock a moment to start so the first steps stay even.
    timer = setTimeout(() => {
      queue(0, 0);
      advance(0, performance.now());
    }, 80);
  };
  tempo.oninput = () => {
    tempo.nextSibling.textContent = tempo.value;
    tempo.setAttribute("aria-valuetext", tempo.value + " beats per minute");
  };
  document.querySelectorAll(".dm-voice").forEach((button, track) => {
    button.onclick = () => hear(track, 0);
  });
  $(".dm-tools").onclick = ({ target }) => {
    const id = target.dataset.beat;
    if (!id) return;
    beats[id]().flat().forEach((on, i) => set(pads[i], on));
    const change = claim();
    auto = id === "Peek" && !chosen;
    bar = id === "Peek" ? -phrase : 0;
    count();
    say(`${news[id]} ${change}`.trim());
  };
  vary.onclick = () => {
    set(vary, !changing());
    chosen = true;
    auto = false;
    bar = 0;
    count();
  };
  $(".dm-share").onclick = async () => {
    const url = new URL(location.pathname, location.origin);
    url.search = new URLSearchParams({
      ui: "drums",
      beat: encode(tracks.map((_, track) => pads.slice(track * length, (track + 1) * length).map(isOn))),
      tempo: tempo.value,
      kit: kit.value,
    });
    try {
      await navigator.clipboard.writeText(url);
      link.hidden = true;
      say("Link copied.");
    } catch {
      // Some browsers block the clipboard. Offer the link to copy by hand.
      link.value = url;
      link.hidden = false;
      link.focus();
      link.select();
      say("Copy this link to share your beat.");
    }
  };

  // The grid is one Tab stop. Arrow keys move within it.
  function rove(index) {
    pads[active].tabIndex = -1;
    active = index;
    pads[active].tabIndex = 0;
  }
  function fill(pad, on) {
    if (isOn(pad) === on) return;
    set(pad, on);
    const change = claim();
    if (change) say(change);
    const i = pads.indexOf(pad);
    if (on && !timer) hear(Math.floor(i / length), i % length);
  }
  // Drag to repeat the first step's change across others. Nothing happens until the pointer
  // reaches a second step, so taps still toggle and swiping up or down still scrolls.
  grid.onpointerdown = (event) => {
    painted = false;
    const pad = event.target.closest(".dm-pad");
    stroke = pad && !event.button ? { pad, on: !isOn(pad), x: event.clientX, y: event.clientY } : undefined;
  };
  grid.onpointermove = (event) => {
    if (!event.buttons) stroke = undefined;
    if (!stroke) return;
    const { clientX, clientY, pointerId, pointerType } = event;
    // A finger can reach the next track before the browser starts scrolling.
    if (!painted && pointerType === "touch" && Math.abs(clientY - stroke.y) > Math.abs(clientX - stroke.x)) return;
    // Check points along the way so a quick drag does not skip steps.
    const points = Math.ceil(Math.hypot(clientX - stroke.x, clientY - stroke.y) / 8);
    for (let i = 1; i <= points; i++) {
      const pad = document.elementFromPoint(stroke.x + (clientX - stroke.x) * i / points, stroke.y + (clientY - stroke.y) * i / points)?.closest(".dm-pad");
      if (!pad || (!painted && pad === stroke.pad)) continue;
      if (!painted) {
        painted = true;
        grid.setPointerCapture(pointerId);
        fill(stroke.pad, stroke.on);
      }
      fill(pad, stroke.on);
    }
    stroke.x = clientX;
    stroke.y = clientY;
  };
  grid.onpointerup = grid.onpointercancel = () => (stroke = undefined);
  pads.forEach((pad, i) => {
    const track = Math.floor(i / length), step = i % length;
    pad.onfocus = () => rove(i);
    pad.onclick = (event) => {
      // Ending a drag where it began also counts as a click. Keyboard clicks have no detail.
      if (painted && event.detail) return;
      rove(i);
      fill(pad, !isOn(pad));
    };
    pad.onkeydown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = {
        ArrowLeft: [track, Math.max(0, step - 1)],
        ArrowRight: [track, Math.min(length - 1, step + 1)],
        ArrowUp: [Math.max(0, track - 1), step],
        ArrowDown: [Math.min(tracks.length - 1, track + 1), step],
        Home: [track, 0],
        End: [track, length - 1],
      }[event.key];
      if (!target) return;
      event.preventDefault();
      pads[target[0] * length + target[1]].focus();
    };
  });

  // Browsers slow timers in background tabs, which would break the beat.
  const hide = () => document.hidden && stop();
  document.addEventListener("visibilitychange", hide);
  return () => {
    document.removeEventListener("visibilitychange", hide);
    stop();
    sound?.close();
  };
}
