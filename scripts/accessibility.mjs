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
    if (await page.getByRole("heading", { level: 1 }).count() !== 1)
      errors.push(state + " should have one primary heading");
    const result = await page.evaluate(async tags => {
      const { violations, incomplete, passes } = await window.axe.run(document, {
        runOnly: { type: "tag", values: tags },
        // Gallery thumbnails are inert. Each design is scanned as a full page.
        iframes: false,
        resultTypes: ["violations", "incomplete"],
      });
      return {
        violations, incomplete, passes: passes.length,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    }, tags);
    assert(result.passes > 0, "No rules ran");
    results.push({ state, width, ...result });
    if (result.overflow > 0) errors.push(`${state} (${width}px) overflows by ${result.overflow}px`);
    for (const rule of result.violations) errors.push(`${state} (${width}px) — ${rule.id}`);
    await report(false);
    if (errors.length > start) await evidence.capture(errors.slice(start).join("\n"));
  }
  async function checkFocus(name) {
    // Start at the skip link even after interacting with gallery controls.
    const count = await page.locator("a[href], button, input, select, summary, [tabindex='0']").count();
    const skip = page.locator(".skip");
    if (await page.evaluate(() => document.activeElement === document.body)) {
      await page.keyboard.press("Tab");
      assert(await skip.evaluate(el => el === document.activeElement), name + " skip link must be first");
    } else await skip.focus();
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
      assert(await sequence.evaluate(visited =>
        Array.from(document.querySelectorAll("header button, header a, #designs a, footer a"))
          .every(el => !el.getClientRects().length || visited.includes(el))), name + " skipped navigation");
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
    await page.emulateMedia({ forcedColors: "active", contrast: "more" });
    const style = await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    try {
      const selections = page.locator('.switch [aria-pressed="true"], .crossings [aria-pressed="true"], .ak-title label:has(:checked)');
      if (await page.locator(".switch, .crossings, .ak-title").count()) {
        assert.equal(await selections.count(), 1);
        assert.equal(await selections.evaluate(el => getComputedStyle(el).textDecorationLine), "underline");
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
  for (const path of ["", "gallery/"]) {
    await open(path);
    assert(await page.locator(".plain-profile").isVisible());
    const name = path ? "Static gallery" : "Static profile";
    await scan(name);
    await checkFocus(name);
    await scaledLayout(name);
    await spacing(name);
  }
  await page.unroute("**/app.js*");
  await open("gallery/");
  const ids = await page.locator("#designs a").evaluateAll(links =>
    links.map(a => a.dataset.theme));
  assert(ids.length && ids.every(Boolean), "Gallery did not load");
  await scan("Gallery list");
  await checkFocus("Gallery list");
  await spacing("Gallery list");
  await scaledLayout("Gallery list");
  await page.locator('[data-view="grid"]').press("Enter");
  assert.equal(await page.locator(".grid iframe").count(), ids.length);
  await scan("Gallery grid");
  await spacing("Gallery grid");
  await scaledLayout("Gallery grid");
  await checkFocus("Gallery grid");
  await page.locator('[data-view="list"]').press("Space");
  assert.equal(await page.locator("iframe").count(), 0);
  for (const id of ids) {
    await open("?ui=" + id);
    assert.equal(await page.getAttribute("body", "class"), id);
    const name = await page.innerText("#edition");
    await scan(name);
    await spacing(name);
    await scaledLayout(name);
    if (id === "running") await page.locator(".run-chart button").first().waitFor();
    await checkFocus(name);
    await page.keyboard.press("Enter");
    assert(await page.locator("main:focus").count(), name + " skip destination");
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
    } else if (id === "swiss") {
      for (const summary of await page.locator("summary").all()) await summary.press("Enter");
      await scan("Swiss expanded");
      await checkFocus("Swiss expanded");
    } else if (id === "lab") {
      assert.equal(await page.locator(".bench > :first-child").evaluate(el => el.classList.contains("sample")), width <= 740);
      await page.fill("#accentHex", "invalid");
      await page.locator("#accentHex").press("Enter");
      assert.equal(await page.getAttribute("#accentHex", "aria-invalid"), "true");
      await scan("Playground invalid accent");
      await page.locator("#accentHex").press("Escape");
      assert.equal(await page.getAttribute("#accentHex", "aria-invalid"), null);
      await page.locator("input[type=checkbox]").press("Space");
      await page.selectOption("#topic", "ride");
      await page.getByRole("button", { name: "Move left" }).click();
      assert(await page.locator(".reset-card").isVisible());
      await page.locator(".reset-card").press("Enter");
      assert(await page.locator(".sample:focus").count());
      await page.keyboard.press("ArrowRight");
      await scan("Playground dark and moved");
      await page.keyboard.press("Escape");
      assert(await page.locator(".reset-card").isHidden());
    } else if (id === "alaska") {
      await page.getByRole("radio", { name: "Northern lights" }).press("ArrowRight");
      assert(await page.getByRole("radio", { name: "Midnight sun" }).isChecked());
      for (const summary of await page.locator(".alaska summary").all()) await summary.press("Enter");
      await checkFocus("Alaska expanded");
      await scan("Alaska midnight sun and expanded profile");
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
