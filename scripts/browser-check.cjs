// Serve docs locally first. Only loopback requests are allowed.
const assert = require("node:assert/strict");
const { chromium, firefox, webkit } = require("playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8475/";
const origin = new URL(base).origin;
assert(["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname));
const engines = {
  chrome: [chromium, { channel: "chrome" }],
  edge: [chromium, process.env.EDGE_PATH
    ? { executablePath: process.env.EDGE_PATH }
    : { channel: "msedge" }],
  chromium: [chromium],
  firefox: [firefox],
  webkit: [webkit],
};

async function check(name) {
  const coverage = process.argv.includes("--coverage");
  if (coverage) {
    assert.equal(name, "chromium");
    assert(process.env.NODE_V8_COVERAGE, "Use npm run coverage:combined");
  }
  const [engine, options] = engines[name];
  const browser = await engine.launch(options);
  let diagnostics;
  try {
    await require("./loading-checks.cjs")(browser, base);
    if (name === "chromium") await require("./load-budget.cjs")(browser, base);
    const page = await browser.newPage({
      viewport: { width: 375, height: 800 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    diagnostics = await require("./diagnostics.cjs").diagnostics(page, name);
    await page.route("**/*", route =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    // V8 loses the previous document's counters on full navigation.
    const entries = [];
    async function navigate(target) {
      if (coverage) {
        if (page.url() !== "about:blank")
          entries.push(...await page.coverage.stopJSCoverage());
        await page.coverage.startJSCoverage({ resetOnNavigation: false });
      }
      if (target) await page.goto(target);
      else await page.reload();
    }
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(10000);
    // Repeat the same shuffle and control choices on every run.
    await page.addInitScript(() => {
      let seed = 42;
      Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    });
    const design = () => page.getAttribute("body", "class");
    await navigate(base + "projects/");
    const search = page.getByRole("searchbox");
    const projects = page.locator("article:visible");
    await search.fill("distributed computing");
    assert.equal(await projects.count(), 1);
    await search.fill("volunteer computing");
    assert.equal(await projects.locator("h2 a").getAttribute("href"), "https://distributed-computing.tylerpeek.com/");
    await search.fill("  ELSEWHERE ");
    assert.equal(await projects.count(), 1);
    await search.fill("Meanwhile");
    assert.equal(await projects.locator("h2 a").getAttribute("href"), "https://elsewhere.tylerpeek.com/");
    await search.fill("jokebench");
    assert.equal(await projects.locator("h2 a").getAttribute("href"), "https://jokes.tylerpeek.com/");
    await search.fill("procedural earth");
    assert.equal(await projects.locator("h2 a").getAttribute("href"), "https://procedural-earth.tylerpeek.com/");
    await search.fill("no such project");
    assert.equal(await projects.count(), 0);
    assert.match(await page.getByRole("status").innerText(), /No projects found/);
    await search.clear();
    assert.equal(await projects.count(), 7);
    const theme = page.getByRole("button", { name: "Dark mode" });
    const initialTheme = await theme.getAttribute("aria-pressed");
    await theme.press("Space");
    await navigate();
    assert.equal(await theme.getAttribute("aria-pressed"), String(initialTheme !== "true"));
    // A Projects override follows visitors into the portfolio and gallery.
    await navigate(base + "?ui=swiss");
    assert.equal(await theme.getAttribute("aria-pressed"), "true");
    const section = page.locator("details").first();
    await section.locator("summary").press("Enter");
    await theme.click();
    assert(await section.evaluate(el => el.open));
    assert.equal(await theme.getAttribute("aria-pressed"), "false");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.locator("html[data-dark]").waitFor();
    await page.click("#views");
    assert.equal(await theme.getAttribute("aria-pressed"), "true");
    await page.emulateMedia({ colorScheme: "light" });
    await page.locator("html:not([data-dark])").waitFor();

    await navigate(base);
    const original = await design();
    const originalTitle = await page.title();
    await page.click("#views");
    await page.goBack();
    assert.equal(await design(), original);
    assert.equal(await page.title(), originalTitle);
    await page.goForward();
    assert.equal(await page.title(), "Design Gallery — Take Another Peek");
    assert.equal(await design(), "gallery");
    await page.goBack();
    await navigate();
    assert.notEqual(await design(), original);

    await navigate(base + "?ui=lab");
    await page.locator(".skip").press("Enter");
    assert(await page.locator("main:focus").count());
    await page.locator("#mix").press("Enter");
    const shuffled = await design();
    assert.notEqual(shuffled, "lab");
    assert(await page.locator("main:focus").count());
    assert.equal(new URL(page.url()).search, "");
    await page.locator("#pin").press("Space");
    assert.equal(new URL(page.url()).searchParams.get("ui"), shuffled);
    await navigate();
    assert.equal(await design(), shuffled);
    assert.equal(await page.getAttribute("#pin", "aria-pressed"), "true");

    await navigate(base + "?ui=lab");
    await page.click("#pin");
    await page.click("#views");
    await page.goBack();
    assert.equal(await design(), "lab");
    assert.equal(await page.getAttribute("#pin", "aria-pressed"), "false");
    const card = page.locator(".sample");
    const reset = page.locator(".reset-card");
    await page.selectOption("#topic", "story");
    assert.equal(await card.evaluate(el => getComputedStyle(el).touchAction), "auto");
    assert.equal(await card.locator("b").evaluate(el => getComputedStyle(el).touchAction), "none");
    await card.locator("h1").click();
    assert.equal(await card.getAttribute("class"), "sample");
    const initial = (await card.boundingBox()).x;
    for (let i = 0; i < 10; i++) await card.press("Shift+ArrowLeft");
    assert((await card.boundingBox()).x >= 0);
    assert(await reset.isVisible());
    await card.press("Escape");
    assert.equal((await card.boundingBox()).x, initial);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.waitForSelector(".bench > .sample:first-child");
    assert(await card.evaluate(el => document.activeElement === el));
    await card.press("Shift+ArrowRight");
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await reset.click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => scrollTo(0, 0));
    const badge = await card.locator("b").boundingBox();
    await page.mouse.move(badge.x + 10, badge.y + 10);
    // Engines assign different IDs to the mouse pointer.
    const pointer = await card.evaluateHandle(el => ({ id: new Promise(resolve =>
      el.addEventListener("pointerdown", event => resolve(event.pointerId), { once: true })) }));
    await page.mouse.down();
    await page.mouse.move(1439, 850);
    assert(await reset.isVisible());
    await card.dispatchEvent("pointercancel", { pointerId: await pointer.evaluate(p => p.id) });
    await pointer.dispose();
    await page.mouse.up();
    assert(await reset.isHidden());
    await page.mouse.move(badge.x + 10, badge.y + 10);
    await page.mouse.down();
    await page.mouse.move(1439, 850);
    await page.mouse.up();
    assert.equal(await card.getAttribute("class"), "sample");
    assert(await reset.isVisible());
    await page.setViewportSize({ width: 375, height: 800 });
    await page.waitForFunction(() => {
      const box = document.querySelector(".sample").getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth;
    });
    await reset.click();

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await navigate(base + "?ui=trail");
    await page.waitForFunction(() => document.querySelector(".trip input").valueAsNumber > 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Resume ride", exact: true }).waitFor();
    const stopped = await page.innerText("output");
    await page.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    assert.equal(await page.innerText("output"), stopped);
    await page.click("#playRide");
    assert.equal(await page.getAttribute("#playRide", "aria-label"), "Pause ride");

    await navigate(base + "?ui=alaska&preview");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const scenery = page.locator(".ak-scene");
    const states = () => scenery.evaluate(el =>
      el.getAnimations({ subtree: true }).map(animation => animation.playState));
    assert.deepEqual(await states(), []);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await navigate(base + "?ui=alaska");
    const sun = page.locator(".ak-sun");
    const night = page.getByRole("radio", { name: "Northern lights" });
    const day = page.getByRole("radio", { name: "Midnight sun" });
    assert(await day.isChecked());
    assert(await sun.isVisible());
    await theme.press("Space");
    assert(await night.isChecked());
    assert(await sun.isHidden());
    assert.deepEqual(await states(), []);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    assert((await states()).length >= 3);
    await page.getByRole("button", { name: "Pause scenery" }).press("Enter");
    assert((await states()).every(state => state === "paused"));
    await night.press("ArrowRight");
    assert.equal(await theme.getAttribute("aria-pressed"), "false");
    assert(await sun.isVisible());
    assert(await page.locator(".ak-smoke").isVisible());
    const summerScene = page.locator(".ak-plane, .ak-family, .ak-head");
    assert.equal(await summerScene.filter({ visible: true }).count(), 3);
    // Sample the paused timeline before, during and after the shoreline stop.
    const [walking, arrival, resting, returning] = await page.locator(".ak-family").evaluate(el =>
      [8, 11, 15, 18].map(seconds => {
        for (const animation of el.getAnimations({ subtree: true })) animation.currentTime = seconds * 1000;
        return [el, ...el.querySelectorAll(".ak-stride")].map(node => getComputedStyle(node).transform);
      }));
    assert.deepEqual(arrival, resting);
    assert.notEqual(resting[0], returning[0]);
    for (let i = 1; i <= 4; i++) assert.notEqual(walking[i], resting[i]);
    const summer = await states();
    assert(summer.length >= 3 && summer.every(state => state === "paused"));
    await page.getByRole("button", { name: "Play scenery" }).press("Space");
    assert((await states()).every(state => state === "running"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    const disk = await sun.boundingBox();
    assert(Math.abs(disk.width - disk.height) < 1);
    await page.locator(".ak-title label").first().click();
    assert(await sun.isHidden());
    assert.equal(await summerScene.filter({ visible: true }).count(), 0);
    assert.equal(await theme.getAttribute("aria-pressed"), "true");
    await navigate();
    assert(await night.isChecked());
    await theme.press("Space");
    assert(await day.isChecked());

    await navigate(base + "?ui=running");
    await page.getByRole("region", { name: "Step history" }).waitFor();
    await page.getByRole("button", { name: "Play runner" }).press("Enter");
    await page.getByRole("button", { name: "Pause runner" }).press("Space");
    await page.getByRole("button", { name: "Play runner" }).waitFor();

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await navigate(base + "?ui=seattle");
    await page.getByRole("button", { name: "Pause scenery" }).press("Enter");
    await page.getByRole("button", { name: "Play scenery" }).press("Space");
    await page.getByRole("button", { name: "Pause scenery" }).waitFor();
    await page.click("#views");
    const links = page.locator("#designs a");
    const keys = () => links.evaluateAll(nodes =>
      nodes.map(link => new URL(link.href).searchParams.get("ui")));
    const ids = await keys();
    assert(ids.length && ids.every(Boolean));
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(await page.locator("iframe").count(), 0);
    await page.locator('[data-view="grid"]').press("Enter");
    assert.deepEqual(await keys(), ids);
    assert.equal(await page.locator("iframe").count(), ids.length);
    for (const [index, link] of (await links.all()).entries()) {
      const frame = link.locator('iframe[inert][tabindex="-1"][aria-hidden="true"]');
      await frame.scrollIntoViewIfNeeded();
      await frame.contentFrame().locator("body." + ids[index] + " main > :first-child").waitFor();
    }
    // Already loaded previews change in place, including canvas and card state.
    await theme.press("Space");
    for (const frame of await page.locator("#designs iframe").all()) {
      await frame.contentFrame().locator("html[data-dark]").waitFor({ state: "attached" });
    }
    await theme.press("Space");
    await page.locator('[data-view="list"]').press("Enter");
    assert.equal(await page.locator("iframe").count(), 0);
    await links.first().press("Enter");
    assert.equal(await design(), ids[0]);
    assert(await page.locator("main:focus").count());
    await page.goBack();
    assert.equal(await design(), "gallery");
    await require("./theme-checks.cjs")(page);
    const checkEntry = require("./entry-checks.cjs");
    await checkEntry(page, navigate, base);
    assert.deepEqual(errors, []);
    if (coverage) {
      entries.push(...await page.coverage.stopJSCoverage());
      require("./chromium-coverage.cjs")(entries, [base, checkEntry.site]);
    }
    console.log(name, browser.version(), "passed");
  } catch (error) {
    await diagnostics?.capture(error.stack || String(error));
    throw error;
  } finally {
    try {
      await diagnostics?.finish();
    } finally {
      await browser.close();
    }
  }
}

check(process.argv[2] || "chromium").catch(error => {
  console.error(error);
  process.exitCode = 1;
});
