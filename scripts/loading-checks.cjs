const assert = require("node:assert/strict");

// Hold a shared dependency until the static HTML and stylesheet are ready.
module.exports = async function checkLoading(browser, base) {
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  try {
    for (const path of ["?ui=terminal", "", "gallery/", "?ui=press"]) {
      if (path === "gallery/") await page.emulateMedia({ colorScheme: "dark" });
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
        if (path === "?ui=press" || path === "gallery/")
          assert(await page.locator("html[data-dark]").count(), path + " missing dark first paint");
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
      assert(await plain.locator("main h1").isVisible());
      assert(await plain.getByRole("link", { name: "LinkedIn" }).isVisible());
      if (path) {
        const links = plain.locator(".plain-profile li a");
        const targets = await links.evaluateAll(nodes => nodes.map(a => new URL(a.href).searchParams.get("ui")));
        assert(targets.length && targets.every(Boolean) && new Set(targets).size === targets.length);
        assert.equal(await plain.locator("#views").textContent(), "Gallery (" + targets.length + ")");
      } else {
        assert(await plain.getByRole("link", { name: "Read my cycling journal" }).isVisible());
        assert(await plain.getByRole("link", { name: "Explore the designs" }).isVisible());
      }
    }
  } finally {
    await plain.close();
  }
};
