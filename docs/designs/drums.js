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
const beats = {
  Peek: () => tracks.map(({ peek }) => Array.from(peek, (pixel) => pixel === "#")),
  New: () => tracks.map(({ odds }) => Array.from(odds, (chance) => Math.random() * 9 < chance)),
  Clear: () => tracks.map(() => Array(length).fill(false)),
};
const news = { Peek: "Peek beat loaded.", New: "New beat loaded.", Clear: "All steps cleared." };

// Every step has its own note in A minor, so any pattern stays in key.
const bassNotes = [0, 0, 12, 0, 3, 3, 15, 3, -4, -4, 8, -4, -2, -2, 10, -2];
const keyNotes = [12, 15, 19, 22, 15, 19, 24, 19, 12, 15, 20, 24, 14, 17, 22, 26];
const pitch = (semitones) => 55 * 2 ** (semitones / 12);

// Build each sound from oscillators and noise. There are no samples to download.
function synth() {
  const context = new AudioContext();
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const limiter = context.createDynamicsCompressor();
  limiter.connect(context.destination);
  let output;

  // Shape one source with a quick attack, a decay and an optional filter.
  function hit(source, at, { level, decay, filter, cutoff }) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.003);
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
  function hiss(at, shape) {
    const source = context.createBufferSource();
    source.buffer = noise;
    hit(source, at, shape);
  }
  function tone(at, type, frequency, shape, drop = frequency) {
    const source = context.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(frequency, at);
    source.frequency.exponentialRampToValueAtTime(drop, at + 0.09);
    hit(source, at, shape);
  }
  const voices = {
    "Hi-hat": (at) => hiss(at, { level: 0.6, decay: 0.05, filter: "highpass", cutoff: 8000 }),
    Snare(at) {
      hiss(at, { level: 0.42, decay: 0.16, filter: "highpass", cutoff: 1500 });
      tone(at, "triangle", 220, { level: 0.4, decay: 0.1 }, 160);
    },
    Click: (at) => tone(at, "square", 1750, { level: 0.6, decay: 0.03, filter: "bandpass", cutoff: 1750 }),
    Bass: (at, step) => tone(at, "sawtooth", pitch(bassNotes[step]), { level: 0.6, decay: 0.2, filter: "lowpass", cutoff: 520 }),
    Ride(at) {
      hiss(at, { level: 0.16, decay: 0.4, filter: "highpass", cutoff: 9000 });
      for (const frequency of [3130, 4210, 5470])
        tone(at, "square", frequency, { level: 0.04, decay: 0.5, filter: "highpass", cutoff: 5000 });
    },
    Kick: (at) => tone(at, "sine", 160, { level: 0.85, decay: 0.3 }, 48),
    Keys(at, step) {
      tone(at, "triangle", pitch(keyNotes[step] + 12), { level: 0.34, decay: 0.32 });
      tone(at, "sine", pitch(keyNotes[step] + 24), { level: 0.15, decay: 0.22 });
    },
  };
  return {
    // Browsers hold audio until a visitor presses something. Without a sound device
    // this waits until the design closes, then rejects.
    wake: () => context.resume().catch(() => {}),
    // The wait is in milliseconds.
    play(track, step, wait = 0) {
      if (!output) {
        output = context.createGain();
        output.connect(limiter);
      }
      voices[tracks[track].voice](context.currentTime + 0.005 + wait / 1000, step);
    },
    // Fade the current output so a queued step cannot sound after Stop.
    hush() {
      output?.gain.setTargetAtTime(0, context.currentTime, 0.015);
      output = undefined;
    },
    close: () => context.close(),
  };
}

export const name = "Drum Machine";
export const rowArt = `<svg viewBox="0 0 71 34">${tracks.map(({ peek }, y) => Array.from(peek, (pixel, x) =>
  pixel === "#" ? `<path class="dm-ink-${x >> 2}" d="M${x * 4.5 + 0.5} ${y * 4.8 + 0.5}h4v4.2h-4z"/>` : "").join("")).join("")}</svg>`;

const icon = `<svg aria-hidden="true" viewBox="0 0 20 20"><path class="dm-start" d="M4 2v16l14-8z"/><path class="dm-halt" d="M3 3h14v14H3z"/></svg>`;

export function render() {
  const beat = beats.Peek();
  const rows = tracks.map(({ voice }, track) => `<button type="button" class="dm-voice" style="--track:${track}" aria-label="${voice} sound">${voice}</button><span class="dm-again" style="--track:${track}" aria-hidden="true">${voice}</span>` +
    beat[track].map((on, step) => `<button type="button" class="dm-pad dm-ink-${step >> 2}${step > 7 ? " dm-late" : ""}" style="--track:${track};--step:${step}"
      aria-label="${voice} ${step + 1}" aria-pressed="${on}" tabindex="${track + step ? -1 : 0}"></button>`).join("")).join("");
  return `<div class="dm">
  <div class="dm-title">${nameTag}<p>Software engineer and engineering leader in Seattle. The Peek beat spells my last name. Press play, then make your own.</p></div>
  <div class="dm-transport">
    <button type="button" class="dm-play">${icon}<span>Play</span></button>
    <label><span>Tempo</span><input type="range" min="70" max="150" value="118" aria-valuetext="118 beats per minute"><output>118</output></label>
  </div>
  <div class="dm-machine">
    <p class="visually-hidden" id="dm-help">Use the arrow keys to move between steps and tracks.</p>
    <div class="dm-grid" role="group" aria-label="Beat" aria-describedby="dm-help">${rows}</div>
    <div class="dm-tools">${Object.keys(beats).map((id) => `<button type="button" data-beat="${id}">${id === "Clear" ? id : id + " beat"}</button>`).join("")}
      <span class="visually-hidden" role="status"></span></div>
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
  const isOn = (pad) => pad.getAttribute("aria-pressed") === "true";
  let sound, timer, active;
  function hear(track, step) {
    sound ??= synth();
    sound.wake();
    sound.play(track, step);
  }

  const column = (step) => tracks.map((_, track) => pads[track * length + step]);
  function show(step) {
    pads.forEach((pad, i) => pad.classList.toggle("dm-now", i % length === step));
    chips.forEach((chip, track) => chip.classList.toggle("dm-hit", step >= 0 && isOn(pads[track * length + step])));
  }
  function queue(step, wait) {
    column(step).forEach((pad, track) => isOn(pad) && sound.play(track, step, wait));
  }
  // Show this step while the next one is queued at its exact time on the audio clock.
  // Timers can run late. The sound stays even.
  function advance(step, due) {
    show(step);
    const next = (step + 1) % length;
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
    beats[id]().flat().forEach((on, i) => pads[i].setAttribute("aria-pressed", on));
    // Clear first so repeating a choice is announced again.
    status.textContent = "";
    requestAnimationFrame(() => (status.textContent = news[id]));
  };

  // The grid is one Tab stop. Arrow keys move within it.
  function rove(index) {
    pads[active].tabIndex = -1;
    active = index;
    pads[active].tabIndex = 0;
  }
  active = 0;
  pads.forEach((pad, i) => {
    const track = Math.floor(i / length), step = i % length;
    pad.onfocus = () => rove(i);
    pad.onclick = () => {
      rove(i);
      pad.setAttribute("aria-pressed", !isOn(pad));
      if (!timer && isOn(pad)) hear(track, step);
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
