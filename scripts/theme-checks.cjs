const assert = require("node:assert/strict");

// Start in the gallery and use normal in-page navigation between scenarios.
async function open(page, id) {
  await page.locator(`#designs a[href$="?ui=${id}"]`).press("Enter");
  assert.equal(await page.getAttribute("body", "class"), id);
}

async function terminal(page) {
  await page.clock.install();
  await open(page, "terminal");
  const log = page.getByRole("log");
  const input = page.getByRole("textbox", { name: "Command" });
  assert.equal(await log.getAttribute("aria-busy"), "true");
  await page.clock.runFor(400);
  assert.equal(await log.locator("h1").textContent(), "Tyler Peek");
  await input.press("Escape");
  assert.equal(await log.getAttribute("aria-busy"), null);
  assert.deepEqual(await log.locator("b").allTextContents(), ["~ % whoami", "~ % work", "~ % ride"]);

  async function submit(text) {
    await input.fill(text);
    await input.press("Enter");
    assert.equal(await input.inputValue(), "");
    assert(await input.evaluate(el => el === document.activeElement));
    return log.locator(":scope > div:last-child > div").textContent();
  }
  const status = page.locator('.console [role="status"]');
  assert.equal(await status.textContent(), "");
  const help = await submit("  HeLP  ");
  assert.equal(await status.textContent(), help.replace("whoami", "w h o a m i"));
  const spoken = await status.textContent();
  assert.equal(await submit("help"), help);
  assert.equal(await status.textContent(), "Again. " + spoken);
  assert.match(help, /^Commands: whoami, .*help, clear$/);
  const before = await log.textContent();
  await submit("   ");
  assert.equal(await log.textContent(), before);
  assert.equal(await submit("<em>oops</em>"), "Unknown command. Try help.");
  assert.equal(await log.locator("b em").count(), 0);
  // This string is input to the simulated terminal only.
  assert.equal(await submit("rm -rf /"), "Nice try");
  await submit("whoami");
  assert.equal(await log.locator("h2").last().textContent(), "Tyler Peek");
  const key = name => page.getByRole("button", { name, exact: true });
  await key("clear").press("Space");
  assert.equal(await status.textContent(), "Command history cleared.");
  assert.equal(await log.textContent(), "Tyler Peek");
  assert.equal(await log.locator("h1").count(), 1);
  await key("about").click();
  assert.match(await log.textContent(), /Seattle/);
  await page.click("#views");

  await open(page, "terminal");
  await page.clock.runFor(20000);
  assert.equal(await log.getAttribute("aria-busy"), null);
  assert.equal(await log.locator("b").count(), 3);
  await page.click("#views");
  await open(page, "terminal");
  await page.click("#views");
  await page.clock.runFor(100);
  assert.equal(await log.count(), 0);

  // A queued keystroke on a detached console must not start another reply.
  await open(page, "terminal");
  const prompts = await page.evaluate(() => {
    const consoleView = document.querySelector(".console");
    document.querySelector("#views").click();
    consoleView.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    return consoleView.querySelectorAll("#log b").length;
  });
  assert.equal(prompts, 1);
}

async function running(page) {
  const week = { end: "2020-01-07", steps: [0, 2000, 3000, 4000, 5000, 6000, 8000] };
  const history = page.getByRole("region", { name: "Step history" });
  const log = page.getByRole("region", { name: "Step log" });
  const output = log.locator("output");
  const days = log.getByRole("button");
  const endpoint = new URL("/steps.json", page.url()).href;
  async function scenario(reply, check) {
    await page.route(endpoint, reply);
    try {
      await open(page, "running");
      await check();
      assert.equal(await history.count(), 0);
      await page.click("#views");
    } finally {
      await page.unroute(endpoint, reply);
    }
  }

  // Older snapshots contain a week without an all-time summary.
  await scenario(route => route.fulfill({ json: week }), async () => {
    await output.waitFor();
    assert.match(await log.innerText(), /2020/);
    assert.equal(await page.textContent("#step-status"), "Week total, 28,000 steps.");
    assert.equal(await output.innerText(), "28,000");
    assert.equal(await days.count(), 7);
    await days.first().press("Enter");
    assert.match(await page.textContent("#step-status"), /Wednesday.*0 steps/);
    assert.equal(await output.innerText(), "0");
    assert.match(await log.locator("small").textContent(), /Wednesday/);
    await days.last().press("Space");
    assert.equal(await output.innerText(), "8,000");
    assert.equal(await days.first().getAttribute("aria-pressed"), "false");
    assert.equal(await days.last().getAttribute("aria-pressed"), "true");
    await days.last().click();
    assert.equal(await page.textContent("#step-status"), "Week total, 28,000 steps.");
    assert.equal(await output.innerText(), "28,000");
    assert.equal(await log.locator("small").textContent(), "Week total");
    assert.equal(await log.locator('[aria-pressed="true"]').count(), 0);
  });

  const unavailable = "The step log is unavailable right now.";
  for (const [reply, message] of [
    [route => route.fulfill({ status: 404 }), "Waiting for the first Garmin sync."],
    [route => route.fulfill({ status: 503 }), unavailable],
    [route => route.abort(), unavailable],
    [route => route.fulfill({ json: { ...week, steps: [1] } }), unavailable],
    [route => route.fulfill({ json: { ...week, end: "2020-02-31" } }), unavailable],
  ]) {
    await scenario(reply, async () => {
      await log.getByText(message, { exact: true }).waitFor();
      assert.equal(await page.textContent("#step-status"), message);
      assert.equal(await days.count(), 0);
      assert.equal(await output.count(), 0);
    });
  }

  // Recover using the checkout's real snapshot after removing all routes.
  await open(page, "running");
  await history.waitFor();
  const snapshot = require("../docs/steps.json");
  assert((await history.textContent()).includes(snapshot.history.best.toLocaleString("en-US")));
  await output.waitFor();
  const frame = () => page.locator(".run-scene canvas").evaluate(el => el.toDataURL());
  const initial = await frame();
  await page.clock.runFor(4000);
  assert.notEqual(await frame(), initial);
  await page.getByRole("button", { name: "Pause runner" }).press("Enter");
  const paused = await frame();
  await page.clock.runFor(500);
  assert.equal(await frame(), paused);
  await page.click("#theme");
  assert.notEqual(await frame(), paused);
  await page.click("#theme");
  assert.equal(await frame(), paused);
  await page.click("#views");
}

async function controls(page) {
  await open(page, "lab");
  const card = page.locator(".sample");
  await card.locator("h1").tap();
  assert.equal(await card.getAttribute("class"), "sample");
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  assert(await page.locator(".reset-card").isVisible());
  await page.locator(".reset-card").click();
  await card.press("ArrowRight");
  assert(await page.locator(".reset-card").isVisible());
  await card.press("Escape");
  await page.selectOption("#topic", "work");
  await page.selectOption("#topic", "");
  assert.equal(await page.locator("#copy h2").count(), 0);
  const color = page.locator("#accentColor");
  const field = page.getByRole("textbox", { name: "Accent hex color" });
  await page.locator("#topic").press("Tab");
  assert(await field.evaluate(el => el === document.activeElement));
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("123ABC");
  await page.keyboard.press("Enter");
  assert.equal(await field.inputValue(), "#123abc");
  assert.equal(await color.inputValue(), "#123abc");
  assert.equal(await card.locator("b").evaluate(el => el.style.backgroundColor), "rgb(18, 58, 188)");
  await field.fill("#oops");
  await field.press("Tab");
  assert.equal(await field.getAttribute("aria-invalid"), "true");
  assert.equal(await color.inputValue(), "#123abc");
  await page.keyboard.press("Shift+Tab");
  assert(await field.evaluate(el => el === document.activeElement));
  await field.press("Escape");
  assert.equal(await field.inputValue(), "#123abc");
  assert.equal(await page.textContent("#accentError"), "");
  for (const [hex, ink] of [["#000000", "white"], ["#ffffff", "black"]]) {
    await color.evaluate((el, value) => {
      el.value = value;
      el.dispatchEvent(new Event("input"));
    }, hex);
    assert.equal(await field.inputValue(), hex);
    assert.equal(await card.locator("b").evaluate(el => el.style.color), ink);
  }
  await page.click("#randomAccent");
  assert.notEqual(await color.inputValue(), "#ffffff");
  assert.equal(await field.inputValue(), await color.inputValue());
  await page.selectOption("#profileFont", { label: "Georgia" });
  assert.match(await card.evaluate(el => el.style.fontFamily), /Georgia/);
  await page.locator(".bench input[type=range]").press("End");
  assert.equal(await card.evaluate(el => el.style.borderRadius), "64px");
  await page.click("#theme");
  assert(await page.getByLabel("Dark card").isChecked());
  await page.getByLabel("Dark card").uncheck();
  assert.equal(await page.getAttribute("#theme", "aria-pressed"), "true");
  await page.click("#theme");
  await page.getByLabel("Dark card").check();
  assert(await card.evaluate(el => el.classList.contains("dark")));
  await page.click("#views");

  await open(page, "trail");
  const quote = page.locator(".journal-note blockquote");
  const previous = await quote.getAttribute("cite");
  await page.click("#shuffleQuote");
  assert.notEqual(await quote.getAttribute("cite"), previous);
  assert.equal(await quote.getAttribute("cite"), await page.getAttribute(".journal-note a", "href"));
  const slider = page.locator(".trip input");
  await slider.press("Home");
  assert.equal(await slider.inputValue(), "0");
  await page.getByRole("button", { name: "Play ride", exact: true }).waitFor();
  await slider.press("End");
  await slider.press("ArrowLeft");
  assert.equal(await slider.inputValue(), "7300");
  await slider.press("ArrowRight");
  assert.equal(await slider.inputValue(), "7400");
  await page.getByRole("button", { name: "Replay ride" }).press("Enter");
  await page.getByRole("button", { name: "Pause ride" }).press("Enter");
  await page.locator("#playRide").press("Enter");
  await page.clock.runFor(5000);
  assert.equal(await slider.inputValue(), "7400");
  await page.getByRole("button", { name: "Replay ride" }).waitFor();
  // If the trip controls disappear mid-frame, playback must stop updating.
  const distance = await page.evaluate(() => {
    document.querySelector("#playRide").click();
    document.querySelector(".trip input").remove();
    return document.querySelector(".trip output").textContent;
  });
  await page.clock.runFor(250);
  assert.equal(await page.textContent(".trip output"), distance);
  await page.click("#views");

  await open(page, "seattle");
  const stops = page.locator(".crossings button");
  const chapter = page.locator("main section h2");
  const about = await chapter.textContent();
  await stops.nth(1).press("Enter");
  assert.notEqual(await chapter.textContent(), about);
  assert.equal(await stops.nth(1).getAttribute("aria-pressed"), "true");
  await stops.nth(2).press("Enter");
  assert.equal(await stops.nth(1).getAttribute("aria-pressed"), "false");
  assert.equal(await stops.nth(2).getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator(".ferry").evaluate(el => el.getAnimations()
    .filter(animation => animation.playState === "running").length), 1);
  // Start a fresh scene so a cancelled crossing cannot affect the motion check.
  await page.click("#views");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  await open(page, "seattle");
  const ferry = page.locator(".ferry");
  const position = () => ferry.evaluate(el => getComputedStyle(el).transform);
  const start = await position();
  await stops.nth(1).press("Space");
  assert.notEqual(await position(), start);
  assert.equal(await ferry.evaluate(el => el.getAnimations().length), 0);
  await stops.first().press("Space");
  assert.equal(await chapter.textContent(), about);
  assert.equal(await stops.nth(1).getAttribute("aria-pressed"), "false");
  assert.equal(await position(), start);
  await page.click("#views");
}

async function hiking(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "hiking");
  const stops = page.getByRole("group", { name: "Trail stops" }).getByRole("button");
  const headings = page.locator("main h2");
  const feet = page.locator(".hk-profile output");
  const hiker = page.locator(".hk-hiker");
  const sheet = page.locator(".hk-sheet");
  const mapWidth = () => page.locator(".hk-camera").evaluate(el => Math.round(el.getBoundingClientRect().width));
  const camera = () => page.locator(".hk-camera").evaluate(el => el.style.translate);
  const position = () => hiker.evaluate(el => el.style.left + el.style.top);
  const current = index => page.waitForFunction(i => {
    const marked = [...document.querySelectorAll(".hk-stop")].map(stop => stop.hasAttribute("aria-current"));
    return marked.indexOf(true) === i && marked.lastIndexOf(true) === i;
  }, index);
  await current(0);
  assert.equal(await stops.count(), await headings.count());
  const trailhead = await feet.textContent();
  // The whole map fills the width before anyone scrolls.
  const whole = await page.evaluate(() => document.body.offsetWidth);
  assert.equal(await mapWidth(), whole);
  // Place names are drawn in map units. Check their size on screen.
  const names = await page.locator(".hk-ridge, .hk-water").evaluateAll((nodes, scale) =>
    nodes.map(el => ({ size: parseFloat(getComputedStyle(el).fontSize) * scale, opacity: getComputedStyle(el).opacity })), whole / 600);
  assert.equal(names.length, 2);
  for (const { size, opacity } of names) assert(size >= 10 && opacity === "1", "Place names should be readable on the whole map");
  for (const index of [3, 6, 1]) {
    await stops.nth(index).press("Enter");
    await current(index);
    assert(await headings.nth(index).evaluate(el => el === document.activeElement));
    const top = await headings.nth(index).evaluate(el => el.getBoundingClientRect().top);
    // A strip of the zoomed map stays on screen with the hiker inside it.
    assert.equal(await mapWidth(), 600);
    const view = await sheet.evaluate(el => ({ bottom: el.getBoundingClientRect().bottom, width: innerWidth }));
    assert(view.bottom > 100 && top >= view.bottom && top < 800, "Stop " + (index + 1) + " should be in view");
    const marker = await hiker.boundingBox();
    assert(marker.x >= 0 && marker.x + marker.width <= view.width && marker.y >= 0 && marker.y + marker.height <= view.bottom,
      "The map should show the hiker at stop " + (index + 1));
    if (index === 6) assert.equal(await feet.textContent(), "7,400 ft");
  }

  // With reduced motion the hiker waits at a stop until the next one is reached.
  const nudge = () => page.evaluate(() => new Promise(resolve => {
    addEventListener("scroll", () => resolve(), { once: true });
    scrollBy({ top: 60, behavior: "instant" });
  }));
  const waiting = await position();
  const still = await camera();
  await nudge();
  assert.equal(await position(), waiting);
  assert.equal(await camera(), still);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(before => {
    const { left, top } = document.querySelector(".hk-hiker").style;
    return left + top !== before;
  }, waiting);
  const moving = await position();
  const panned = await camera();
  await nudge();
  assert.notEqual(await position(), moving);
  assert.notEqual(await camera(), panned);
  // Moving focus back to the stops brings the whole map into view.
  await stops.nth(1).press("Enter");
  await current(1);
  await stops.last().focus();
  await current(0);
  for (const stop of await stops.all()) {
    const { y, height } = await stop.boundingBox();
    assert(y >= 0 && y + height <= 800, "Every stop should be on screen");
  }
  await stops.nth(2).click();
  await current(2);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await current(0);
  assert.equal(await feet.textContent(), trailhead);

  // The map zooms to the hiker in small steps as it slides away.
  const steps = await page.evaluate(async () => {
    const frames = [];
    for (let y = 0; y <= 480; y += 10) {
      const scrolled = y && new Promise(resolve => addEventListener("scroll", resolve, { once: true }));
      scrollTo({ top: y, behavior: "instant" });
      await scrolled;
      const { left, top } = document.querySelector(".hk-hiker").getBoundingClientRect();
      frames.push({ left, top, width: document.querySelector(".hk-camera").getBoundingClientRect().width });
    }
    return frames;
  });
  assert.equal(Math.round(steps[0].width), whole);
  assert.equal(Math.round(steps.at(-1).width), 600);
  steps.slice(1).forEach((step, i) => {
    assert(step.width >= steps[i].width, "The map should only zoom in");
    assert(step.width - steps[i].width < 15 && Math.hypot(step.left - steps[i].left, step.top - steps[i].top) < 25,
      "The map should not jump at " + (i + 1) * 10 + "px");
  });

  // A tall window fits the whole climb. Every stop remains usable.
  const size = page.viewportSize();
  await page.setViewportSize({ width: 1440, height: 4000 });
  await current(6);
  assert.equal(await page.locator(".hk-camera").getAttribute("style"), null);
  await page.setViewportSize(size);
  await current(0);
  await page.click("#views");
  await page.evaluate(() => dispatchEvent(new Event("scroll")));
  assert.equal(await hiker.count(), 0);
}

async function boardGame(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "boardgame");
  const tiles = page.getByRole("group", { name: "Board tiles" }).getByRole("button");
  const roll = page.locator(".tb-roll");
  const news = page.locator(".tb-news");
  const count = page.locator(".tb-count");
  const title = page.locator(".tb-card h2");
  const here = () => tiles.evaluateAll(nodes => nodes.flatMap((el, i) => el.hasAttribute("aria-current") ? [i] : []));
  const titles = await page.locator(".tb-tile > span:not(.visually-hidden)").allTextContents();
  // Choose each roll. The page reads one random number per throw.
  const load = number => page.evaluate(n => {
    const { random } = Math;
    Math.random = () => {
      Math.random = random;
      return (n - .5) / 6;
    };
  }, number);
  const onTile = async index => {
    assert.deepEqual(await here(), [index]);
    assert.equal(await title.textContent(), titles[index]);
    const [pawn, tile] = await Promise.all([page.locator(".tb-pawn").boundingBox(), tiles.nth(index).boundingBox()]);
    assert(pawn.x >= tile.x && pawn.x + pawn.width <= tile.x + tile.width && pawn.y >= tile.y && pawn.y + pawn.height <= tile.y + tile.height,
      "The pawn should stand on tile " + index);
  };
  // The prize stays off the board until someone wins.
  assert.equal(titles.length, 8);
  assert.equal(await tiles.count(), 7);
  await onTile(0);

  await load(5);
  await roll.press("Enter");
  await onTile(5);
  assert.equal(await news.textContent(), "You rolled a 5. Outside of work.");
  // The front of the die is drawn last for a 5 and matches the roll.
  assert.equal(await page.locator(".tb-die > g").evaluateAll(sides =>
    sides.reduce((front, side) => side.getCTM().a * side.getCTM().d > front.getCTM().a * front.getCTM().d ? side : front)
      .querySelectorAll("circle").length), 5);
  // Explored tiles are skipped, going around from six to one.
  await tiles.nth(6).press("Enter");
  assert.equal(await count.textContent(), "3 of 7 explored");
  await load(5);
  await roll.press("Enter");
  await onTile(1);
  assert.equal(await news.textContent(), "5 is explored. On to What I do.");
  // Returning to a tile shows its card again without adding to the count.
  await tiles.nth(5).press("Enter");
  await onTile(5);
  assert.equal(await count.textContent(), "4 of 7 explored");

  // Rolling from further down the page brings the board back.
  await tiles.nth(3).press("Enter");
  await page.evaluate(() => scrollTo({ top: 400, behavior: "instant" }));
  assert(await page.evaluate(() => scrollY > 200));
  await roll.evaluate(el => el.click());
  assert.equal(await page.evaluate(() => scrollY), 0);
  await roll.press("Enter");
  assert.equal(await count.textContent(), "7 of 7 explored");
  assert.match(await news.textContent(), /You win a new tile!$/);
  assert.equal(await tiles.count(), 8);
  assert.equal(await roll.innerText(), "New tile");
  await roll.press("Enter");
  await onTile(7);
  assert.equal(await page.locator(".tb-card a").getAttribute("href"), "https://games.tylerpeek.com/");
  assert.equal(await count.textContent(), "7 of 7 explored");
  assert.equal(await roll.innerText(), "Play again");
  await roll.press("Enter");
  await onTile(0);
  // The prize stays for later games and return visits. It never counts toward a win.
  await tiles.nth(7).press("Enter");
  assert.equal(await count.textContent(), "1 of 7 explored");
  for (let i = 1; i < 7; i++) await tiles.nth(i).press("Enter");
  assert.match(await news.textContent(), /You win!$/);
  assert.equal(await roll.innerText(), "Play again");
  await page.click("#views");
  await open(page, "boardgame");
  assert.equal(await tiles.count(), 8);
  await onTile(0);
  assert.equal(await count.textContent(), "1 of 7 explored");
  assert.equal(await roll.innerText(), "Roll");

  // With motion the die tumbles before the pawn moves. One throw counts at a time.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const still = await page.locator(".tb-die").innerHTML();
  await load(3);
  await roll.press("Enter");
  await roll.press("Enter");
  await page.waitForFunction(before => document.querySelector(".tb-die").innerHTML !== before, still);
  await page.waitForFunction(() => document.querySelector(".tb-count").textContent === "2 of 7 explored");
  assert.deepEqual(await here(), [3]);
  // Picking a tile during a throw wins over the die.
  await load(1);
  await roll.press("Enter");
  await tiles.nth(2).press("Enter");
  assert.deepEqual(await here(), [2]);
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 1000)));
  assert.deepEqual(await here(), [2]);
  assert.equal(await count.textContent(), "3 of 7 explored");
  // Leaving mid-throw stops the die.
  await roll.press("Enter");
  await page.click("#views");
  assert.equal(await page.locator(".tb").count(), 0);
}

async function drums(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Record when each sound starts, and mute it so running the tests stays silent.
  await page.evaluate(() => {
    window.contexts = [];
    window.starts = [];
    const { AudioContext, AudioScheduledSourceNode } = window;
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        window.contexts.push(this);
        this.muted = this.createGain();
        this.muted.gain.value = 0;
        this.muted.connect(super.destination);
      }
      get destination() {
        return this.muted;
      }
      // Without a sound device, closing rejects a resume that is still waiting.
      resume() {
        super.resume().catch(() => {});
        return Promise.reject(new Error("Closed before resume completed"));
      }
    };
    const { start } = AudioScheduledSourceNode.prototype;
    for (const type of [OscillatorNode, AudioBufferSourceNode])
      type.prototype.start = function (at) {
        window.starts.push(at);
        return start.call(this, at);
      };
  });
  const heard = () => page.evaluate(() => window.starts.splice(0).length);
  await open(page, "drums");
  const pads = page.locator(".dm-pad");
  const pad = name => page.getByRole("button", { name, exact: true });
  const play = page.locator(".dm-play");
  const status = page.locator('.dm [role="status"]');
  const pattern = () => pads.evaluateAll(nodes => Array.from({ length: 7 }, (_, row) =>
    nodes.slice(row * 16, row * 16 + 16).map(el => el.getAttribute("aria-pressed") === "true" ? "#" : ".").join("")));
  const step = () => pads.evaluateAll(nodes => nodes.findIndex(el => el.classList.contains("dm-now")));
  const peek = [
    "###.###.###.#.#.",
    "#.#.#...#...#.#.",
    "#.#.#...#...#.#.",
    "###.##..##..##..",
    "#...#...#...#.#.",
    "#...#...#...#.#.",
    "#...###.###.#.#.",
  ];
  assert.deepEqual(await pattern(), peek);
  // Each half stacks on a phone. Every step stays on screen.
  const [first, ninth] = await Promise.all([pad("Hi-hat 1").boundingBox(), pad("Hi-hat 9").boundingBox()]);
  assert.equal(first.x, ninth.x);
  assert(ninth.y > first.y);
  // Nothing plays or loads audio until a visitor asks.
  assert.equal(await page.evaluate(() => window.contexts.length), 0);

  // One Tab stop, with arrow keys that hold at each edge.
  const focused = () => page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  await pads.first().focus();
  for (const [key, label] of [["ArrowLeft", "Hi-hat 1"], ["ArrowUp", "Hi-hat 1"], ["ArrowRight", "Hi-hat 2"],
    ["ArrowDown", "Snare 2"], ["End", "Snare 16"], ["ArrowRight", "Snare 16"], ["Home", "Snare 1"],
    ["Control+ArrowRight", "Snare 1"], ["a", "Snare 1"]]) {
    await page.keyboard.press(key);
    assert.equal(await focused(), label, key);
  }
  assert.equal(await page.locator('.dm-pad[tabindex="0"]').count(), 1);
  await pad("Keys 1").focus();
  await page.keyboard.press("ArrowDown");
  assert.equal(await focused(), "Keys 1");

  // Turning a step on plays it. Turning it off is silent.
  assert.equal(await heard(), 0);
  await pad("Kick 2").press("Space");
  assert.equal(await pad("Kick 2").getAttribute("aria-pressed"), "true");
  assert.equal(await heard(), 1);
  await pad("Kick 2").click();
  assert.equal(await pad("Kick 2").getAttribute("aria-pressed"), "false");
  assert.equal(await heard(), 0);
  for (const voice of await page.locator(".dm-voice").all()) {
    await voice.press("Enter");
    assert(await heard() > 0, await voice.textContent() + " should sound");
  }

  // Choose a beat and hear it announced, including the same one twice.
  const load = async (name, message) => {
    await pad(name).press("Enter");
    await status.getByText(message).waitFor();
  };
  await page.locator(".dm-tools").evaluate(el => el.click());
  assert.deepEqual(await pattern(), peek);
  await load("New beat", "New beat loaded.");
  const fresh = await pattern();
  assert.notDeepEqual(fresh, peek);
  await load("New beat", "New beat loaded.");
  assert.notDeepEqual(await pattern(), fresh);
  await load("Clear", "All steps cleared.");
  assert(!(await pattern()).join("").includes("#"));

  // Drag to fill steps, starting with the first. Dragging from a filled step clears.
  await page.locator(".dm-grid").scrollIntoViewIfNeeded();
  const middle = async name => {
    const { x, y, width, height } = await pad(name).boundingBox();
    return [x + width / 2, y + height / 2];
  };
  const drag = async (...names) => {
    await page.mouse.move(...await middle(names[0]));
    await page.mouse.down();
    for (const name of names.slice(1)) await page.mouse.move(...await middle(name));
    await page.mouse.up();
  };
  const row = async index => (await pattern())[index];
  await heard();
  // One quick move still fills the steps in between.
  await drag("Snare 2", "Snare 7");
  assert.equal(await row(1), ".######.........");
  assert(await heard() > 0);
  // Coming back to the first step does not toggle it again.
  await drag("Snare 4", "Snare 6", "Snare 4");
  assert.equal(await row(1), ".##...#.........");
  assert.equal(await heard(), 0);
  // The next click and key press still work.
  await pad("Snare 2").press("Space");
  await pad("Snare 3").click();
  await pad("Snare 7").click();
  assert(!(await pattern()).join("").includes("#"));
  // Other buttons, gaps and drags let go outside the grid do nothing.
  await page.mouse.move(...await middle("Click 1"));
  await page.mouse.down({ button: "right" });
  await page.mouse.move(...await middle("Click 4"));
  await page.mouse.up({ button: "right" });
  await drag("Click sound", "Click 4");
  await page.mouse.move(...await middle("Keys 9"));
  await page.mouse.down();
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await page.mouse.move(...await middle("Keys 12"));
  assert(!(await row(2)).includes("#"));
  // A finger moving mostly up or down is scrolling. Sideways fills steps.
  const swipe = (from, to) => page.evaluate(([start, end]) => {
    const grid = document.querySelector(".dm-grid");
    // Synthetic pointers cannot be captured.
    grid.setPointerCapture = () => {};
    const send = (type, [clientX, clientY], buttons) => document.elementFromPoint(clientX, clientY)
      .dispatchEvent(new PointerEvent(type, { clientX, clientY, buttons, pointerType: "touch", bubbles: true }));
    send("pointerdown", start, 1);
    send("pointermove", end, 1);
    send("pointercancel", end, 0);
    delete grid.setPointerCapture;
  }, [from, to]);
  await swipe(await middle("Ride 3"), await middle("Click 4"));
  assert(!(await pattern()).join("").includes("#"));
  await swipe(await middle("Ride 3"), await middle("Ride 5"));
  assert.equal(await row(4), "..###...........");
  // Some browsers also send a click when a drag ends where it began.
  await pad("Ride 3").dispatchEvent("click", { detail: 1 });
  assert.equal(await row(4), "..###...........");
  await load("Clear", "All steps cleared.");

  // Every kit plays every voice.
  const kit = page.getByRole("combobox", { name: "Sounds" });
  for (const name of ["Soft", "8-bit", "Classic"]) {
    await kit.selectOption(name);
    await heard();
    for (const voice of await page.locator(".dm-voice").all()) {
      await voice.press("Enter");
      assert(await heard() > 0, name + " " + await voice.textContent() + " should sound");
    }
  }

  // Playback moves one step at a time and wraps around the bar.
  await pad("Click 1").press("Enter");
  await heard();
  const tempo = page.getByRole("slider", { name: "Tempo" });
  await tempo.fill("150");
  assert.equal(await tempo.getAttribute("aria-valuetext"), "150 beats per minute");
  assert.equal(await page.textContent(".dm-transport output"), "150");
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await play.press("Enter");
  assert.equal(await play.innerText(), "Stop");
  await page.clock.runFor(80);
  assert.equal(await step(), 0);
  assert.equal(await page.locator(".dm-hit").count(), 1);
  assert.equal(await heard(), 1);
  await page.clock.runFor(100);
  assert.equal(await step(), 1);
  assert.equal(await page.locator(".dm-hit").count(), 0);
  await page.clock.runFor(1400);
  assert.equal(await step(), 15);
  // The next bar is queued one step ahead.
  assert.equal(await heard(), 1);
  await page.clock.runFor(100);
  assert.equal(await step(), 0);
  // Changing a step during playback waits for its turn.
  await pad("Click 3").press("Enter");
  assert.equal(await heard(), 0);
  await page.clock.runFor(100);
  assert.equal(await heard(), 1);
  await play.press("Enter");
  assert.equal(await play.innerText(), "Play");
  assert.equal(await step(), -1);
  await page.clock.runFor(500);
  assert.equal(await step(), -1);
  assert.equal(await heard(), 0);

  // Two tracks change after every fourth bar and the others carry on.
  const vary = pad("Change every 4 bars");
  const lit = () => page.locator(".dm-lit").count();
  await pad("Peek beat").press("Enter");
  await page.clock.runFor(50);
  assert.equal(await status.textContent(), "Peek beat loaded.");
  await vary.press("Enter");
  assert.equal(await vary.getAttribute("aria-pressed"), "true");
  assert.equal(await lit(), 0);
  await play.press("Enter");
  await page.clock.runFor(80);
  assert.equal(await lit(), 1);
  await page.clock.runFor(1600 * 3);
  assert.equal(await lit(), 4);
  assert.deepEqual(await pattern(), peek);
  await page.clock.runFor(1600);
  assert.equal(await lit(), 1);
  const varied = await pattern();
  assert.deepEqual(varied.flatMap((line, i) => line === peek[i] ? [] : [i]), [0, 6]);
  // Turning it off keeps the beat as it is.
  await vary.press("Enter");
  assert.equal(await lit(), 0);
  await page.clock.runFor(1600 * 5);
  assert.deepEqual(await pattern(), varied);
  await play.press("Enter");

  // Copy a link to the beat, or show it when the clipboard is blocked.
  const clipboard = blocked => page.evaluate(fail => Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: async text => {
      if (fail) throw Error("Blocked");
      window.copied = String(text);
    } },
  }), blocked);
  const link = page.locator(".dm-link");
  await kit.selectOption("Soft");
  await clipboard(true);
  await pad("Copy link").press("Enter");
  await link.waitFor();
  assert(await link.evaluate(el => el === document.activeElement && el.selectionEnd === el.value.length));
  await clipboard(false);
  await pad("Copy link").press("Enter");
  await link.waitFor({ state: "hidden" });
  const address = new URL(await page.evaluate(() => window.copied));
  assert.equal(address.href, await link.inputValue());
  assert.equal(address.searchParams.get("tempo"), "150");
  // Follow links within this document. Anything malformed falls back to the default.
  const visit = search => page.evaluate(to => {
    history.pushState(null, "", to);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, address.pathname + search);
  await visit(address.search);
  assert.deepEqual(await pattern(), varied);
  assert.equal(await tempo.inputValue(), "150");
  assert.equal(await kit.inputValue(), "Soft");
  assert.match(await status.textContent(), /^Shared beat loaded/);
  // A shared beat never starts changing by itself.
  const bars = count => page.clock.runFor(1600 * count);
  await play.press("Enter");
  await bars(9);
  assert.equal(await vary.getAttribute("aria-pressed"), "false");
  assert.deepEqual(await pattern(), varied);
  for (const search of ["&beat=xyz&tempo=999&kit=toString", "&beat=" + "f".repeat(29) + "&tempo=90.5&kit="]) {
    await visit("?ui=drums" + search);
    assert.deepEqual(await pattern(), peek);
    assert.equal(await tempo.inputValue(), "118");
    assert.equal(await kit.inputValue(), "Classic");
    assert.equal(await status.textContent(), "");
  }
  // An untouched Peek beat turns the changes on after four bars, then changes after eight.
  const isVarying = async () => await vary.getAttribute("aria-pressed") === "true";
  const press = async name => {
    await pad(name).press("Enter");
    await page.clock.runFor(50);
  };
  await tempo.fill("150");
  await play.press("Enter");
  await bars(3);
  // Stopping starts the wait again.
  await play.press("Enter");
  await play.press("Enter");
  await page.clock.runFor(100);
  await bars(3);
  assert(!await isVarying());
  await bars(1);
  assert(await isVarying());
  assert.equal(await lit(), 1);
  assert.equal(await status.textContent(), "Change every 4 bars is on.");
  await bars(3);
  assert.deepEqual(await pattern(), peek);
  await bars(1);
  assert.notDeepEqual(await pattern(), peek);
  // Keys gets a noticeably new pattern every second change.
  for (let turn = 2; turn <= 9; turn++) {
    const before = await row(6);
    await bars(4);
    const after = await row(6);
    const moved = [...after].filter((on, i) => on !== before[i]).length;
    assert(turn % 2 ? moved >= 3 : moved === 0, `Keys moved ${moved} steps on change ${turn}`);
  }
  // Peek beat brings the name back for another eight bars.
  await press("Peek beat");
  assert(!await isVarying());
  await bars(7);
  assert.deepEqual(await pattern(), peek);
  assert(await isVarying());
  await bars(1);
  assert.notDeepEqual(await pattern(), peek);
  // Making the beat your own turns an automatic start off again.
  await press("Kick 2");
  assert(!await isVarying());
  assert.equal(await status.textContent(), "Change every 4 bars is off.");
  const mine = await pattern();
  await bars(9);
  assert(!await isVarying());
  assert.deepEqual(await pattern(), mine);
  await press("Peek beat");
  await bars(5);
  assert(await isVarying());
  await press("Clear");
  assert.equal(await status.textContent(), "All steps cleared. Change every 4 bars is off.");
  await bars(9);
  assert(!(await pattern()).join("").includes("#"));
  // Once a visitor uses the button, only they change it.
  await press("Change every 4 bars");
  await press("Kick 2");
  await press("Peek beat");
  assert(await isVarying());
  await press("Change every 4 bars");
  await press("Peek beat");
  await bars(9);
  assert(!await isVarying());
  assert.deepEqual(await pattern(), peek);
  await play.press("Enter");
  await heard();

  // The beat still plays after loading from a link.
  await pad("Kick sound").press("Enter");

  // A background tab stops the beat. Leaving the design releases its audio.
  await play.press("Enter");
  await page.clock.runFor(100);
  await page.evaluate(() => {
    document.dispatchEvent(new Event("visibilitychange"));
    if (!document.querySelector(".dm-on")) throw Error("A visible tab should keep playing");
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
  });
  assert.equal(await play.innerText(), "Play");
  await play.press("Enter");
  await page.click("#views");
  await heard();
  await page.clock.runFor(500);
  assert.equal(await heard(), 0);
  await page.clock.resume();
  await page.waitForFunction(() => window.contexts.length === 3 && window.contexts.every(context => context.state === "closed"));
  // Leaving without playing never creates any audio.
  await open(page, "drums");
  await page.click("#views");
  assert.equal(await page.evaluate(() => window.contexts.length), 3);
}

async function eyeExam(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "eyes");
  const lines = page.locator(".ex-line");
  const dial = page.getByRole("slider", { name: "Focus" });
  const copy = page.locator(".ex-copy");
  const glasses = page.getByRole("button", { name: "Glasses" });
  const softness = locator => locator.evaluate(el => Number(el.style.getPropertyValue("--soft")));
  const blur = locator => locator.evaluate(el => getComputedStyle(el).filter);
  const titles = await lines.allTextContents();
  const inFocus = async index => {
    assert.deepEqual(await lines.evaluateAll(nodes => nodes.flatMap((el, i) => el.hasAttribute("aria-current") ? [i] : [])), [index]);
    assert.equal(await copy.locator("h2").textContent(), titles[index]);
    assert((await dial.getAttribute("aria-valuetext")).startsWith(titles[index] + ", 20/"));
    assert.equal(Number(await dial.inputValue()), index);
    assert.equal(await softness(copy), 0);
    assert.equal(await softness(lines.nth(index)), 0);
  };
  assert.equal(titles.length, 7);
  await inFocus(0);
  // With reduced motion, lines change at once and the dial only rests on whole lines.
  await lines.nth(4).press("Enter");
  await inFocus(4);
  assert(await softness(lines.first()) > await softness(lines.nth(3)));
  await dial.press("ArrowDown");
  await inFocus(3);
  await dial.press("Home");
  await inFocus(0);
  await dial.press("ArrowLeft");
  await inFocus(0);
  await dial.press("Control+ArrowRight");
  await dial.press("End");
  await inFocus(6);
  await dial.press("ArrowRight");
  await inFocus(6);
  const drag = value => dial.evaluate((el, at) => {
    el.value = at;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
  await drag(2.4);
  await inFocus(2);

  // With motion, dragging softens the text between lines. Letting go settles on the nearest.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  await page.clock.runFor(1000);
  await drag(2.4);
  assert.equal(await softness(copy), 0.8);
  assert.equal(await copy.locator("h2").textContent(), titles[2]);
  await drag(2.6);
  assert.equal(await copy.locator("h2").textContent(), titles[3]);
  await dial.dispatchEvent("change");
  await page.clock.runFor(1000);
  await inFocus(3);
  // Quick key presses add up instead of restarting from the line on screen.
  await dial.press("ArrowRight");
  await dial.press("ArrowRight");
  await page.clock.runFor(1000);
  await inFocus(5);

  // Glasses sharpen every line and come off again.
  await page.locator("h1").hover();
  assert.notEqual(await blur(lines.first().locator("span")), "none");
  await glasses.press("Space");
  assert.equal(await glasses.getAttribute("aria-pressed"), "true");
  for (const line of await lines.locator("span").all()) assert.equal(await blur(line), "none");
  await glasses.press("Space");
  assert.equal(await glasses.getAttribute("aria-pressed"), "false");
  assert.notEqual(await blur(lines.first().locator("span")), "none");

  // Turning on reduced motion mid-pull finishes it. Leaving stops one.
  await lines.first().press("Enter");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => document.querySelector(".ex input").value === "0");
  await inFocus(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  await lines.last().press("Enter");
  await page.click("#views");
  await page.clock.runFor(1000);
  assert.equal(await copy.count(), 0);
}

async function kaleidoscope(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "kaleidoscope");
  const panels = page.locator(".kl details");
  const button = name => page.getByRole("button", { name, exact: true });
  const angle = () => page.locator(".kl-ring").evaluate(el => {
    const tube = document.querySelector(".kl-tube").getAttribute("transform");
    const [turn] = (el.getAttribute("transform") || "rotate(0)").match(/-?[\d.]+/);
    if (Number(tube.match(/-?[\d.]+/)[0]) !== Number(turn)) throw Error("The ring and pieces should turn together");
    return Number(turn);
  });
  const settled = degrees => page.waitForFunction(at =>
    document.querySelector(".kl-ring").getAttribute("transform") === "rotate(" + at.toFixed(2) + ")", degrees);
  // Each open section shows its own pieces and no others.
  const matched = open => page.waitForFunction(expected => {
    const state = [...document.querySelectorAll(".kl details")].map(el => el.open);
    const drawn = [...document.querySelectorAll("[data-pieces]")].map(el => !el.hasAttribute("display"));
    return state.join() === expected && drawn.join() === expected;
  }, open.join());
  const only = (...indexes) => Array.from({ length: 7 }, (_, i) => indexes.includes(i));
  assert.equal(await panels.count(), 7);
  await matched(only(0));
  // The section that starts open does not turn the tube.
  assert.equal(await angle(), 0);

  await panels.nth(4).locator("summary").press("Enter");
  await matched(only(0, 4));
  await settled(30);
  // With reduced motion, the lower part of the pattern stays in view on a phone.
  await panels.nth(6).locator("summary").scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  const stage = await page.locator(".kl-stage").boundingBox();
  const pinned = stage.y + stage.height;
  assert(stage.y < 0 && pinned > 200 && pinned < 250, "The pattern should stay in view, not " + pinned + "px of it");
  await panels.first().locator("summary").press("Enter");
  await matched(only(4));
  await settled(60);
  await button("Turn left").press("Enter");
  assert.equal(await angle(), 15);
  await button("Turn right").press("Space");
  assert.equal(await angle(), 60);
  await button("Open all").press("Enter");
  await matched(Array(7).fill(true));
  await settled(240);
  await button("Close all").press("Enter");
  await matched(only());
  await settled(450);
  await button("Open all").waitFor();

  // Drag a quarter turn around the center, across the point where the angle wraps.
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const box = await page.locator(".kl-scope").boundingBox();
  const at = degrees => [box.x + box.width / 2 + 120 * Math.cos(degrees * Math.PI / 180),
    box.y + box.height / 2 + 120 * Math.sin(degrees * Math.PI / 180)];
  await page.mouse.move(...at(135));
  assert.equal(await angle(), 450);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(...at(150));
  await page.mouse.up({ button: "right" });
  assert.equal(await angle(), 450);
  await page.mouse.move(...at(135));
  await page.mouse.down();
  for (const degrees of [165, 195, 225]) await page.mouse.move(...at(degrees));
  await page.mouse.up();
  const dragged = await angle();
  assert(Math.abs(dragged - 540) < 2, "A quarter-turn drag should turn the tube 90 degrees, not " + (dragged - 450));
  await page.mouse.move(...at(300));
  assert.equal(await angle(), dragged);

  // With motion the tube eases round, and quick presses add up.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  await page.clock.runFor(1000);
  // The whole pattern shrinks to fit the space that stays, then grows back.
  const fits = (scroll, expected) => page.waitForFunction(([top, size]) => {
    scrollTo({ top, behavior: "instant" });
    const box = document.querySelector(".kl-scope").getBoundingClientRect();
    return Math.abs(box.height - size) < 2 && Math.abs(box.width - size) < 2 && box.top > -2;
  }, [scroll, expected]);
  await fits(5000, pinned - 8);
  await fits(0, box.height);
  await button("Turn right").press("Enter");
  await page.clock.runFor(200);
  const turning = await angle();
  assert(turning > dragged && turning < dragged + 45);
  await button("Turn right").press("Enter");
  await page.clock.runFor(1000);
  assert(Math.abs(await angle() - dragged - 90) < .02);
  // Reduced motion finishes a turn. Leaving stops one.
  await button("Turn left").press("Enter");
  // Firefox can report the new setting before it tells the page, so wait for the event.
  await page.evaluate(() => {
    window.reduced = new Promise(resolve =>
      matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", resolve, { once: true }));
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.reduced.then(() => {}));
  assert(Math.abs(await angle() - dragged - 45) < .02);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  await button("Turn left").press("Enter");
  await page.click("#views");
  await page.clock.runFor(1000);
  assert.equal(await panels.count(), 0);
}

async function withoutStorage(page) {
  // A blocked preference store still allows in-page changes and shuffles.
  await page.evaluate(() => {
    for (const key of ["sessionStorage", "localStorage"]) {
      Object.defineProperty(window, key, {
        configurable: true,
        get() { throw new DOMException("Storage disabled", "SecurityError"); },
      });
    }
    window.dispatchEvent(new Event("pageshow"));
  });
  await page.locator("#theme").press("Space");
  await page.locator('[data-view="list"]').press("Enter");
  await open(page, "swiss");
  assert.equal(await page.getAttribute("#theme", "aria-pressed"), "true");
  await page.locator("#pin").press("Enter");
  assert.equal(await page.getAttribute("#pin", "aria-pressed"), "false");
  await page.click("#views");
  await page.locator("#mix").press("Enter");
  assert.equal(await page.locator("main h1").count(), 1);
  assert.equal(new URL(page.url()).search, "");
  await page.goBack();
  assert.equal(await page.getAttribute("body", "class"), "gallery");
  // The Board Game prize still unlocks.
  await open(page, "boardgame");
  const tiles = page.locator(".tb-tile:visible");
  assert.equal(await tiles.count(), 7);
  for (let i = 1; i < 7; i++) await tiles.nth(i).press("Enter");
  assert.equal(await tiles.count(), 8);
}

module.exports = async function checkThemes(page) {
  await terminal(page);
  await running(page);
  await controls(page);
  await hiking(page);
  await boardGame(page);
  await drums(page);
  await eyeExam(page);
  await kaleidoscope(page);
  await withoutStorage(page);
};
