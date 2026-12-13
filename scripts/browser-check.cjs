// Serve docs locally first. This optional check uses Playwright only during development.
const assert = require("node:assert/strict");
const { chromium, firefox, webkit } = require("playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8000/";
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
  const [engine, options] = engines[name];
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({
      viewport: { width: 375, height: 800 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(5000);
    const design = () => page.getAttribute("body", "class");
    await page.goto(base);
    const original = await design();
    await page.click("#views");
    await page.goBack();
    assert.equal(await design(), original);
    await page.goForward();
    assert.equal(await design(), "gallery");
    await page.goBack();
    await page.reload();
    assert.notEqual(await design(), original);

    await page.goto(base + "?ui=lab");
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
    await card.press("Shift+ArrowRight");
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await reset.click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => scrollTo(0, 0));
    const badge = await card.locator("b").boundingBox();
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
    await page.goto(base + "?ui=trail");
    await page.waitForFunction(() => document.querySelector(".trip input").valueAsNumber > 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Resume", exact: true }).waitFor();
    const stopped = await page.innerText("output");
    await page.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    assert.equal(await page.innerText("output"), stopped);
    await page.click("#playRide");
    assert.equal(await page.innerText("#playRide"), "Pause");
    await page.click("#views");
    await page.click('[data-view="grid"]');
    for (const frame of await page.locator("iframe").all()) {
      await frame.scrollIntoViewIfNeeded();
      await frame.contentFrame().locator("main > :first-child").waitFor();
    }
    assert.deepEqual(errors, []);
    console.log(name, browser.version(), "passed");
  } finally {
    await browser.close();
  }
}

check(process.argv[2] || "chromium").catch(error => {
  console.error(error);
  process.exitCode = 1;
});
