import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import diagnostics from "./diagnostics.cjs";
import axe from "axe-core";
import { chromium } from "playwright";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const base = "http://127.0.0.1/";
let browser;
const interrupted = [];
const results = [];
const errors = [];
await mkdir("reports", { recursive: true });

// Run in the page. Keep the existing 24px minimum for controls and check
// undersized links against WCAG 2.5.8's spacing and inline exceptions.
function checkTargets(elements) {
  // On phones the Hiking map sticks over the page. A pointer cannot reach stops clipped
  // outside it or links that have scrolled behind it.
  const unreachable = el => {
    const sheet = document.querySelector(".hk-sheet");
    if (!sheet) return false;
    const { left, right, top, bottom } = sheet.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const within = x > left && x < right && y > top && y < bottom;
    return sheet.contains(el) !== within;
  };
  const targets = elements.filter(el => el.checkVisibility({ visibilityProperty: true }) &&
      !el.matches(".skip:not(:focus)") && !unreachable(el))
    .map(el => {
      const target = el.closest(".ak-title label") || el;
      const rect = target.getBoundingClientRect();
      return {
        target, rect, small: rect.width < 24 || rect.height < 24,
        x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
      };
    });
  return targets.filter(({ target, small, x, y }) => {
    if (!small) return false;
    if (!target.matches("a")) return true;
    if (target.closest("p") && getComputedStyle(target).display === "inline") return false;
    return targets.some(other => {
      if (other.target === target) return false;
      const { left, right, top, bottom } = other.rect;
      const distance = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
      return distance < 12 || (other.small && Math.hypot(other.x - x, other.y - y) < 24);
    });
  }).map(({ target }) => target.outerHTML.slice(0, 90));
}

async function audit(width) {
  const page = await browser.newPage({
    viewport: { width, height: 860 },
    reducedMotion: "reduce",
  });
  let evidence;
  const initialErrors = errors.length;
  try {
    evidence = await diagnostics.diagnostics(page, "accessibility/" + width);
    await runScans(page, width, evidence);
    if (errors.length > initialErrors && !evidence.captured)
      await evidence.capture(errors.slice(initialErrors).join("\n"));
  } catch (error) {
    const reason = `${width}px ${page.url()} — ${error.message}`;
    interrupted.push(width);
    errors.push(reason);
    await evidence?.capture(error.stack || reason);
  } finally {
    await evidence?.finish();
    await page.close();
  }
}

async function runScans(page, width, evidence) {
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => errors.push(`${width}px ${page.url()} — ${error.message}`));
  // Serve only the local checkout. No public site or analytics calls.
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== base.slice(0, -1)) return route.abort();
    const path = url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
    const localPath = path === "steps.json" ? "../docs/steps.json" : "../docs/" + path;
    return route.fulfill({ path: fileURLToPath(new URL(localPath, import.meta.url)) });
  });
  async function scan(state) {
    const start = errors.length;
    for (const role of ["banner", "navigation", "main", "contentinfo"]) {
      if (await page.getByRole(role).count() !== 1) errors.push(state + " should have one " + role);
    }
    const primary = page.getByRole("heading", { level: 1 });
    if (await primary.count() !== 1 || !await page.getByRole("heading").first().and(primary).count())
      errors.push(state + " should start with its single primary heading");
    const small = await page.locator("a[href], button, input, select, summary").evaluateAll(checkTargets);
    if (small.length) errors.push(state + " small targets at " + width + "px: " + small.join(", "));
    // CSS casing and extra spaces can differ from the accessible name.
    const mismatches = await page.evaluate(() => {
      const normalize = text => text.toLowerCase().replace(/\s/g, "");
      return [...document.querySelectorAll("button[aria-label], a[aria-label], input[aria-label]")]
        .filter(el => el.checkVisibility())
        .filter(el => {
          const visible = el.tagName === "INPUT"
            ? el.labels?.[0]?.firstChild?.textContent : el.innerText;
          return visible && /[a-z0-9]/i.test(visible) &&
            !normalize(el.getAttribute("aria-label")).includes(normalize(visible));
        }).map(el => el.outerHTML.slice(0, 100));
    });
    if (mismatches.length) errors.push(state + " label missing from name " + mismatches.join(", "));
    const result = await page.evaluate(async tags => {
      const { violations, incomplete, passes } = await window.axe.run(document, {
        runOnly: { type: "tag", values: tags },
        // Gallery thumbnails are inert. Each design is scanned as a full page.
        iframes: false,
        resultTypes: ["violations", "incomplete"],
      });
      return {
        violations, incomplete, passes: passes.length,
        titleSize: parseFloat(getComputedStyle(document.querySelector("h1") || document.body).fontSize),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    }, tags);
    assert(result.passes > 0, "No rules ran");
    // A 1280px window at 400% zoom has a 320px layout viewport.
    // Guard against viewport units cancelling the user's magnification.
    if (width === 320) {
      const wide = results.find(row => row.width === 1280 && row.state === state);
      if (wide && result.titleSize * 4 < wide.titleSize * 2)
        errors.push(state + " primary heading does not reach twice its original size at 400% zoom");
    }
    results.push({ state, width, ...result });
    if (result.overflow > 0) errors.push(`${state} (${width}px) overflows by ${result.overflow}px`);
    for (const rule of result.violations) errors.push(`${state} (${width}px) — ${rule.id}`);
    await report(false);
    if (errors.length > start) await evidence.capture(errors.slice(start).join("\n"));
  }
  async function scanDark(name) {
    const toggle = page.locator("#theme");
    // Alaska changes the sky above its permanently navy notes.
    const background = () => page.locator("body").evaluate(el => {
      const sky = el.querySelector(".ak-postcard");
      return sky ? getComputedStyle(sky).getPropertyValue("--sky") : getComputedStyle(el).backgroundColor;
    });
    const light = await background();
    await toggle.press("Space");
    assert.equal(await toggle.getAttribute("aria-pressed"), "true");
    assert.notEqual(await background(), light, name + " should have its own dark background");
    await scan(name + " dark mode");
    await toggle.press("Space");
    assert.equal(await background(), light);
  }
  async function checkFocus(name) {
    // Start at the skip link even after interacting with gallery controls.
    const count = await page.locator("a[href], button, input, select, summary, [tabindex='0']").count();
    const skip = page.locator(".skip");
    if (await page.evaluate(() => document.activeElement === document.body)) {
      await page.keyboard.press("Tab");
      assert(await skip.evaluate(el => el === document.activeElement), name + " skip link must be first");
    } else await skip.focus();
    assert(await skip.evaluate(el => el.offsetWidth >= 24 && el.offsetHeight >= 24),
      name + " skip link too small on focus");
    const sequence = await page.evaluateHandle(() => [document.activeElement]);
    async function step(key, reverse) {
      await page.keyboard.press(key);
      const issue = await page.evaluate(({ visited, reverse }) => {
        const el = document.activeElement;
        if (el === document.body) return "end";
        if (reverse && visited.pop() !== el) return "unexpected reverse order at " + el.outerHTML.slice(0, 80);
        if (!reverse) visited.push(el);
        // The visible Alaska label carries the ring for its transparent radio.
        const target = el.closest(".ak-title label") || el;
        const box = target.getBoundingClientRect();
        const style = getComputedStyle(target);
        // Inline links may wrap. Check each visible fragment for an unobstructed point.
        const exposed = Array.from(target.getClientRects()).some(rect => {
          const x = (Math.max(0, rect.left) + Math.min(innerWidth, rect.right)) / 2;
          const y = (Math.max(0, rect.top) + Math.min(innerHeight, rect.bottom)) / 2;
          return target.contains(document.elementFromPoint(x, y));
        });
        if (!exposed) return "covered " + target.outerHTML.slice(0, 100);
        if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth ||
            (style.outlineStyle === "none" && style.boxShadow === "none"))
          return el.id || el.outerHTML.slice(0, 80);
      }, { visited: sequence, reverse });
      assert(!issue, name + " " + key + " focus issue: " + issue);
    }
    try {
      const last = page.locator("footer a").last();
      for (let i = 0; i < count && !await last.evaluate(el => el === document.activeElement); i++)
        await step("Tab", false);
      assert(await last.evaluate(el => el === document.activeElement), name + " did not reach footer");
      // Arrow keys reach the controls a composite widget takes out of the Tab order.
      assert(await sequence.evaluate(visited =>
        Array.from(document.querySelectorAll("a[href], button:not(.dm-pad[tabindex='-1']), select, input:not([type=radio]), input:checked, summary, [tabindex='0']"))
          .every(el => !el.checkVisibility({ visibilityProperty: true }) || visited.includes(el))), name + " skipped a visible control");
      const length = await sequence.evaluate(visited => {
        visited.pop();
        return visited.length;
      });
      for (let i = 0; i < length; i++) await step("Shift+Tab", true);
      assert(await page.locator(".skip:focus-visible").count(), name + " did not return to skip link");
      // A page boundary must release focus instead of looping within a widget.
      await page.keyboard.press("Shift+Tab");
      assert(await page.evaluate(() => document.activeElement === document.body), name + " trapped focus");
      await page.keyboard.press("Tab");
      assert(await skip.evaluate(el => el === document.activeElement), name + " could not re-enter");
    } finally {
      await sequence.dispose();
    }
  }
  async function spacing(state) {
    const style = await page.addStyleTag({ content: `
      * { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important }
      p { margin-bottom: 2em !important }
    ` });
    if (await page.locator("#accentHex").count()) {
      const clipped = await page.evaluate(() => {
        const field = document.querySelector("#accentHex");
        const issues = field.scrollWidth > field.clientWidth ? [field.id] : [];
        const context = document.createElement("canvas").getContext("2d");
        for (const select of document.querySelectorAll("aside select")) {
          const css = getComputedStyle(select);
          context.font = css.fontSize + " " + css.fontFamily;
          context.letterSpacing = css.letterSpacing;
          context.wordSpacing = css.wordSpacing;
          const available = select.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
          for (const option of select.options)
            if (context.measureText(option.text).width > available) issues.push(option.text);
        }
        return issues;
      });
      assert.deepEqual(clipped, [], "Clipped Playground controls at " + width + "px");
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) {
      const reason = state + " overflows with custom text spacing at " + width;
      errors.push(reason);
      await evidence.capture(reason);
    }
    await style.evaluate(el => el.remove());
  }
  async function open(path) {
    await page.goto(base + path);
    await page.addScriptTag({ content: axe.source });
  }
  async function scaledLayout(name) {
    const selected = page.locator('.switch [aria-pressed="true"], .crossings [aria-pressed="true"], .ak-title label:has(:checked)');
    async function checkSelection() {
      if (!await page.locator(".switch, .crossings, .ak-title").count()) return;
      assert.equal(await selected.count(), 1);
      assert.equal(await selected.evaluate(el => getComputedStyle(el).textDecorationLine), "underline");
    }
    await checkSelection();
    await page.emulateMedia({ forcedColors: "active", contrast: "more" });
    const style = await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    try {
      await checkSelection();
      if (await page.locator("#pin").isVisible()) {
        const pin = page.locator("#pin");
        const icon = pin.locator("svg");
        const rotation = () => icon.evaluate(el => getComputedStyle(el).transform);
        assert.equal(await pin.getAttribute("aria-pressed"), "true");
        const pinned = await rotation();
        await pin.press("Space");
        assert.equal(await pin.getAttribute("aria-pressed"), "false");
        assert.notEqual(await rotation(), pinned, name + " pin needs a forced-colors cue");
        assert(await pin.evaluate(el => el.matches(":focus-visible") && getComputedStyle(el).outlineStyle !== "none"));
        await pin.press("Space");
        await page.locator("#views").hover();
        assert.equal(await page.locator("#views").evaluate(el => getComputedStyle(el).textDecorationLine), "underline");
        await page.mouse.move(0, 0);
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 0 || !(await page.locator("main").isVisible())) {
        const reason = name + " at " + width + "px with forced colors and enlarged text, overflow " + overflow;
        errors.push(reason);
        await evidence.capture(reason);
      }
    } finally {
      await style.evaluate(el => el.remove());
      await page.emulateMedia({ forcedColors: "none", contrast: "no-preference" });
    }
  }
  // Exercise the original HTML while leaving axe available for the audit.
  await page.route("**/app.js*", route => route.fulfill({ contentType: "text/javascript", body: "" }));
  let staticDesigns;
  for (const path of ["", "gallery/", "projects/"]) {
    await open(path);
    if (path !== "projects/") assert(await page.locator(".plain-profile").isVisible());
    if (path === "gallery/") {
      staticDesigns = await page.locator(".plain-profile li a").evaluateAll(links =>
        links.map(link => ({
          name: link.querySelector("strong").textContent.trim(),
          label: link.textContent.trim(),
          url: link.href,
        })));
      for (const { name, label } of staticDesigns) {
        assert(label.startsWith(name + " "), "Missing static description for " + name);
        assert.equal(await page.getByRole("link", { name: label, exact: true }).count(), 1);
      }
    }
    const name = path === "projects/" ? "Projects" : path ? "Static gallery" : "Static profile";
    await scan(name);
    await checkFocus(name);
    await page.keyboard.press("Enter");
    assert(await page.locator("main:focus").count(), name + " static skip destination");
    await scaledLayout(name);
    await spacing(name);
  }
  await page.unroute("**/app.js*");
  await open("gallery/");
  const ids = await page.locator("#designs a").evaluateAll(links =>
    links.map(a => a.dataset.theme));
  assert(ids.length && ids.every(Boolean), "Gallery did not load");
  assert.equal(staticDesigns.length, ids.length, "Static gallery is missing designs");
  // These are the entries a reader can navigate by heading, landmark or link.
  // Verify the browser semantics separately from the native VoiceOver rotor.
  async function checkGalleryNavigation() {
    const gallery = page.getByRole("main", { name: "Design gallery", exact: true });
    assert.equal(await gallery.count(), 1);
    assert.equal(await gallery.getByRole("heading", { level: 1, name: "Design Gallery", exact: true }).count(), 1);
    assert.equal(await gallery.getByRole("link").count(), ids.length);
    for (const { name, url } of staticDesigns) {
      const link = gallery.getByRole("link", { name });
      assert.equal(await link.count(), 1, "Expected one gallery link for " + name);
      assert.equal(await link.evaluate(el => el.href), url, "Gallery destination for " + name);
    }
  }
  await checkGalleryNavigation();
  await scan("Gallery list");
  await scanDark("Gallery list");
  await checkFocus("Gallery list");
  await spacing("Gallery list");
  await scaledLayout("Gallery list");
  await page.locator('[data-view="grid"]').press("Enter");
  assert.equal(await page.locator(".grid iframe").count(), ids.length);
  await checkGalleryNavigation();
  await scan("Gallery grid");
  await scanDark("Gallery grid");
  await spacing("Gallery grid");
  await scaledLayout("Gallery grid");
  await checkFocus("Gallery grid");
  await page.locator('[data-view="list"]').press("Space");
  assert.equal(await page.locator("iframe").count(), 0);
  for (const id of ids) {
    const destination = new URL("?ui=" + id, base).href;
    const matches = staticDesigns.filter(link => link.url === destination);
    assert.equal(matches.length, 1, "Expected one static link for " + id);
    await open("?ui=" + id);
    assert.equal(await page.locator("main").getAttribute("aria-label"), matches[0].name + " design",
      "Static gallery label does not match destination " + id);
    assert.equal(await page.getAttribute("body", "class"), id);
    const name = await page.innerText("#edition");
    await scan(name);
    await scanDark(name);
    await spacing(name);
    await scaledLayout(name);
    assert.equal(await page.title(), name.replace(/ UI$/, "") + " — Tyler Peek — Take Another Peek");
    if (id === "running") await page.locator(".run-chart button").first().waitFor();
    await checkFocus(name);
    if (id === "lab" && width === 1280) {
      // A sticky control panel used to leave the font selector below the fold.
      await page.setViewportSize({ width, height: 300 });
      await checkFocus(name + " short viewport");
      await page.setViewportSize({ width, height: 860 });
    }
    // The shuffle wordmark changes ink on focus in several designs.
    await page.keyboard.press("Tab");
    assert(await page.locator("#peek:focus-visible").count(), name + " wordmark focus");
    await scan(name + " wordmark focused");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Enter");
    assert(await page.locator("main:focus").count(), name + " skip destination");
    if (width === 320) {
      // The Playground card changes DOM position at the stacking breakpoint.
      const target = id === "lab" ? page.locator(".sample")
        : page.locator("main :is(button, input, a[href], summary, select):visible").first();
      await target.focus();
      for (const viewport of [{ width: 860, height: 320 }, { width, height: 860 }]) {
        await page.setViewportSize(viewport);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert(await target.evaluate(el => el === document.activeElement), name + " lost focus after rotation");
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + " orientation overflow");
      }
    }
    if (id === "trail") {
      assert(await page.getByRole("slider", { name: /Trip progress/ }).count());
      await page.locator(".trip input").press("ArrowLeft");
      await page.locator("#shuffleQuote").press("Enter");
      await scan("Ride scrubbed");
    } else if (id === "terminal") {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await open("?ui=terminal");
      assert.equal(await page.getAttribute("#log", "aria-busy"), "true");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator("#log:not([aria-busy])").waitFor({ timeout: 1500 });
      assert.equal(await page.locator("#log b").count(), 3);
      await page.locator("#keys button").last().press("Enter");
      await scan("Terminal cleared");
      await page.fill(".console input", "help");
      await page.keyboard.press("Enter");
      await scan("Terminal help");
      await page.locator(".console input").fill("building");
      await page.keyboard.press("Enter");
      await scan("Terminal projects");
      await checkFocus("Terminal projects");
    } else if (id === "swiss") {
      for (const summary of await page.locator("summary").all()) await summary.press("Enter");
      await scan("Swiss expanded");
      await checkFocus("Swiss expanded");
    } else if (id === "lab") {
      assert.equal(await page.locator(".bench > :first-child").evaluate(el => el.classList.contains("sample")), width <= 740);
      assert.equal(await page.getByRole("complementary", { name: "Profile controls" }).count(), 1);
      const accent = page.getByRole("textbox", { name: "Accent hex color" });
      assert.equal(await accent.evaluate(el => el.labels[0].innerText), "Accent");
      assert.match(await page.innerText("#accentHint"), /six hex digits/);
      await page.fill("#accentHex", "invalid");
      await page.locator("#accentHex").press("Enter");
      assert.equal(await page.getAttribute("#accentHex", "aria-invalid"), "true");
      assert.match(await page.innerText("#accentError"), /Invalid accent.*six hex digits.*Escape/);
      await scan("Playground invalid accent");
      await page.locator("#accentHex").press("Escape");
      assert.equal(await page.getAttribute("#accentHex", "aria-invalid"), null);
      await page.locator("input[type=checkbox]").press("Space");
      await page.selectOption("#topic", "ride");
      await page.getByRole("button", { name: "Move left" }).press("Space");
      assert(await page.locator(".reset-card").isVisible());
      await page.locator(".reset-card").press("Enter");
      assert(await page.locator(".sample:focus").count());
      await page.keyboard.press("ArrowRight");
      await scan("Playground dark and moved");
      await page.keyboard.press("Escape");
      assert(await page.locator(".reset-card").isHidden());
      await page.selectOption("#topic", "building");
      await scan("Playground dark projects");
      await checkFocus("Playground dark projects");
    } else if (id === "alaska") {
      assert(await page.getByRole("radio", { name: "Midnight sun" }).isChecked());
      for (const summary of await page.locator(".alaska summary").all()) await summary.press("Enter");
      await checkFocus("Alaska expanded");
      await scan("Alaska midnight sun and expanded profile");
      await scanDark("Alaska expanded profile");
    } else if (id === "hiking") {
      const stops = page.getByRole("group", { name: "Trail stops" }).getByRole("button");
      const headings = page.locator("main").getByRole("heading", { level: 2 });
      assert.equal(await stops.count(), await headings.count());
      for (const index of [3, 6]) {
        await stops.nth(index).press("Enter");
        assert(await headings.nth(index).evaluate(el => el === document.activeElement));
        await page.waitForFunction(i =>
          document.querySelectorAll(".hk-stop")[i].getAttribute("aria-current") === "location", index);
        assert.equal(await page.locator("main [aria-current]").count(), 1);
        await scan("Hiking stop " + (index + 1));
      }
    } else if (id === "boardgame") {
      const tiles = page.getByRole("group", { name: "Board tiles" }).getByRole("button");
      const roll = page.locator(".tb-roll");
      for (let turn = 2; turn <= 7; turn++) {
        await roll.press("Enter");
        assert.equal(await page.locator(".tb-count").textContent(), turn + " of 7 explored");
        assert(await roll.evaluate(el => el === document.activeElement));
      }
      assert.match(await page.getByRole("status").innerText(), /You win a new tile!/);
      await scan("Board Game won");
      await roll.press("Enter");
      assert.equal(await tiles.count(), 8);
      assert.equal(await tiles.last().getAttribute("aria-current"), "true");
      await scan("Board Game prize");
      for (const name of ["Things I believe", "What I'm building"]) {
        await tiles.filter({ hasText: name }).press("Enter");
        assert.equal(await page.locator("main [aria-current]").count(), 1);
        assert.equal(await page.getByRole("region", { name: "Current card" }).getByRole("heading").textContent(), name);
        await scan("Board Game card " + name);
      }
      await checkFocus("Board Game projects card");
    } else if (id === "drums") {
      const pads = page.getByRole("group", { name: "Beat" }).locator("[aria-pressed]");
      assert.equal(await pads.count(), 112);
      await pads.first().press("ArrowDown");
      await page.keyboard.press("ArrowRight");
      assert(await pads.nth(17).evaluate(el => el === document.activeElement && el.matches(":focus-visible")));
      await page.keyboard.press("Space");
      assert.equal(await page.getByRole("button", { name: "Snare 2", exact: true }).getAttribute("aria-pressed"), "true");
      await page.locator(".dm-play").press("Enter");
      await page.locator(".dm-now").first().waitFor();
      await scan("Drum Machine playing");
      await page.getByRole("button", { name: "Stop", exact: true }).press("Enter");
      assert.equal(await page.locator(".dm-now").count(), 0);
      await page.getByRole("button", { name: "Clear", exact: true }).press("Enter");
      await page.getByRole("status").getByText("All steps cleared.").waitFor();
      assert.equal(await page.locator('.dm-pad[aria-pressed="true"]').count(), 0);
      await scan("Drum Machine cleared");
      await checkFocus("Drum Machine cleared");
      await page.getByRole("button", { name: "Change every 4 bars" }).press("Space");
      await page.getByRole("combobox", { name: "Sounds" }).selectOption("8-bit");
      await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("Blocked")); });
      await page.getByRole("button", { name: "Copy link" }).press("Enter");
      await page.getByRole("textbox", { name: "Link to this beat" }).waitFor();
      // Scan from the top so the pinned bar is not partway over a track.
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await scan("Drum Machine link");
      await checkFocus("Drum Machine link");
    } else if (id === "eyes") {
      const lines = page.getByRole("list", { name: "Chart lines" }).getByRole("button");
      const dial = page.getByRole("slider", { name: "Focus" });
      const copy = page.getByRole("region", { name: "Section in focus" });
      for (const index of [3, 6]) {
        await lines.nth(index).press("Enter");
        const title = await lines.nth(index).textContent();
        assert.equal(await copy.getByRole("heading").textContent(), title);
        assert.equal(await page.locator("main [aria-current]").count(), 1);
        assert((await dial.getAttribute("aria-valuetext")).startsWith(title + ", 20/"));
        await scan("Eye Exam line " + (index + 1));
      }
      await checkFocus("Eye Exam projects");
      const blurred = () => page.locator(".ex-line span, .ex-copy").evaluateAll(nodes =>
        nodes.filter(el => !["none", "blur(0px)"].includes(getComputedStyle(el).filter)).length);
      assert(await blurred() > 0);
      await page.emulateMedia({ contrast: "more" });
      assert.equal(await blurred(), 0);
      await page.emulateMedia({ contrast: "no-preference" });
      await page.getByRole("button", { name: "Glasses" }).press("Space");
      await page.mouse.move(0, 0);
      assert.equal(await blurred(), 0);
      await scan("Eye Exam glasses");
    } else if (id === "kaleidoscope") {
      const panels = page.locator("main details");
      await panels.nth(4).locator("summary").press("Enter");
      assert.equal(await page.locator("main details[open]").count(), 2);
      await scan("Kaleidoscope two sections");
      await page.evaluate(() => scrollTo({ top: 700, behavior: "instant" }));
      await scan("Kaleidoscope scrolled");
      await page.getByRole("button", { name: "Open all" }).press("Enter");
      await page.getByRole("button", { name: "Close all" }).waitFor();
      assert.equal(await page.locator("main details[open]").count(), await panels.count());
      await scan("Kaleidoscope every section");
      await checkFocus("Kaleidoscope every section");
      await page.getByRole("button", { name: "Close all" }).press("Space");
      await page.getByRole("button", { name: "Open all" }).waitFor();
      await scan("Kaleidoscope closed");
    } else if (id === "running") {
      await open("?ui=running");
      await page.getByRole("region", { name: "Step history" }).waitFor({ state: "visible" });
      await page.locator(".run-chart button").first().press("Enter");
      for (const summary of await page.locator(".running summary").all()) await summary.press("Enter");
      await checkFocus("Running expanded");
      await scan("Running selected day and expanded profile");
      await page.locator(".run-chart button").first().press("Space");
      assert.equal(await page.locator('.run-chart [aria-pressed="true"]').count(), 0);
      assert.equal(await page.locator(".run-log small").first().textContent(), "Week total");
    } else if (id === "seattle") {
      assert.equal(await page.locator(".bay").evaluate(el => el.getAnimations({ subtree: true }).length), 0);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await scan("Seattle moving");
      await page.locator(".crossings button").last().press("Enter");
      assert(await page.locator(".ferry").evaluate(el => el.getAnimations().length > 0));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForFunction(() => document.querySelector(".ferry").getAnimations().length === 0,
        null, { timeout: 1500 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.locator(".bay-motion").press("Enter");
      assert(await page.locator(".bay").evaluate(el =>
        el.getAnimations({ subtree: true }).every(animation => animation.playState === "paused")));
      for (const button of await page.locator(".crossings button").all()) {
        await button.press("Enter");
        assert.equal(await button.getAttribute("aria-pressed"), "true");
        assert.equal(await page.locator('.crossings [aria-pressed="true"]').count(), 1);
        await scan("Seattle chapter " + await button.innerText());
      }
      await checkFocus("Seattle projects");
      await page.locator(".crossings button").nth(4).press("Enter");
      await scan("Seattle paused with bike trip");
      await page.emulateMedia({ reducedMotion: "reduce" });
    }
  }
  await page.locator("#views").press("Enter");
  assert(await page.locator("main:focus").count());
  await page.locator("#mix").press("Enter");
  assert(await page.locator("main:focus").count());
}

async function report(complete) {
  const lines = [
    complete ? "# Accessibility results" : "# Partial accessibility results",
    "", `Completed scans: ${results.length} · Failures: ${errors.length}`,
    "", `axe-core ${axe.version} · Chromium ${browser?.version() ?? "unavailable"} · WCAG 2.2 A and AA rules`, "",
    "| State | Width | Violations | Manual review | Horizontal overflow |",
    "| --- | ---: | ---: | ---: | ---: |",
  ];
  const details = [];
  for (const { state, width, violations, incomplete, overflow } of results) {
    lines.push(`| ${state} | ${width} | ${violations.length} | ${incomplete.length} | ${Math.max(0, overflow)} px |`);
    for (const rule of [...violations, ...incomplete]) {
      const review = incomplete.includes(rule);
      const label = `${state} (${width}px) — ${rule.id}`;
      details.push(`- ${review ? "Review" : "Failure"} · ${label} · [${rule.help}](${rule.helpUrl}) · ${rule.nodes.map(n => "\x60" + n.target.join(" ") + "\x60").join(", ")}`);
    }
  }
  lines.push("", "Counts are rule results per state. Review incomplete checks manually. A clean scan does not establish conformance.", "", ...details, "", ...errors);
  await writeFile("reports/accessibility.json", JSON.stringify({ complete, interrupted, results, errors }, null, 2));
  await writeFile("reports/accessibility.md", lines.join("\n") + "\n");
}

let finished = false;
try {
  browser = await chromium.launch();
  for (const width of [1280, 320]) await audit(width);
  finished = true;
} catch (error) {
  errors.push(error.stack || String(error));
} finally {
  try {
    await report(finished && !interrupted.length);
  } finally {
    await browser?.close();
  }
}
console.log(`${results.length} scans, ${errors.length} failures. See reports/accessibility.md`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
