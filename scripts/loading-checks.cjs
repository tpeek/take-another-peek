const assert = require("node:assert/strict");

// Hold a shared dependency until the static HTML and stylesheet are ready.
module.exports = async function checkLoading(browser, base) {
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  try {
    for (const path of ["?ui=terminal", "", "gallery/"]) {
      let resume;
      const gate = new Promise(resolve => { resume = resolve; });
      await page.route("**/profile.js", async route => {
        await gate;
        await route.continue();
      }, { times: 1 });
      await page.goto(base + path, { waitUntil: "commit" });
      const background = () => page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor);
      let initial;
      try {
        await page.waitForFunction(() =>
          document.readyState === "interactive" && !!document.querySelector("link[rel=stylesheet]")?.sheet,
          null, { polling: 25 });
        initial = await background();
        for (const selector of ["header", ".plain-profile", "footer"]) {
          assert.equal(await page.locator(selector).evaluate(el => getComputedStyle(el).visibility),
            "hidden", path + " flashed " + selector);
        }
      } finally {
        resume();
      }
      await page.waitForLoadState();
      assert(await page.locator("body[class] h1").isVisible());
      if (path) assert.equal(await background(), initial);
    }
    await page.route("**/profile.js", route => route.abort());
    for (const path of ["?ui=terminal", "gallery/"]) {
      await page.goto(base + path);
      assert(await page.locator(".plain-profile").isVisible());
      assert(await page.locator(".plain-home").isVisible());
    }
  } finally {
    await page.close();
  }

  const plain = await browser.newPage({ javaScriptEnabled: false });
  try {
    for (const path of ["", "gallery/"]) {
      await plain.goto(base + path);
      assert(await plain.locator(".plain-profile").isVisible());
    }
  } finally {
    await plain.close();
  }
};
