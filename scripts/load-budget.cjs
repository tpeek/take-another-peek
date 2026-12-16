const assert = require("node:assert/strict");
const limits = { requests: 30, bytes: 1024 * 1024, scriptBytes: 200 * 1024 };

module.exports = async function checkLoadBudget(browser, base) {
  for (const path of ["?ui=running", "gallery/"]) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    try {
      const responses = [];
      await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(base).origin
          ? route.continue()
          : route.abort(),
      );
      page.on("response", (response) => responses.push(response));
      await page.goto(base + path);
      await page.locator("body[class] h1").first().waitFor();
      await page.evaluate(() => document.fonts.ready.then(() => true));
      const totals = { requests: responses.length, bytes: 0, scriptBytes: 0 };
      for (const response of responses.slice()) {
        assert(response.ok(), response.url());
        const size = (await response.body()).length;
        totals.bytes += size;
        if (response.request().resourceType() === "script")
          totals.scriptBytes += size;
      }
      console.log("Initial load", path, totals);
      for (const key of Object.keys(limits))
        assert(
          totals[key] <= limits[key],
          path + " exceeds " + limits[key] + " " + key,
        );
    } finally {
      await page.close();
    }
  }
};
