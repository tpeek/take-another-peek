import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { test as base, expect } from "playwright/test";
import diagnostics from "../scripts/diagnostics.cjs";

const test = base.extend({
  context: async ({ context }, use, info) => {
    const errors = diagnostics.collectErrors(context);
    await use(context);
    if (info.status !== info.expectedStatus && errors.length) {
      await info.attach("Console errors", { body: errors.join("\n"), contentType: "text/plain" });
    }
  },
});

// Render both revisions on one runner so fonts and browser versions match.
const ref = process.env.VISUAL_BASE || "origin/main";
const commit = execFileSync("git", ["rev-parse", "--verify", "--end-of-options", ref + "^{commit}"],
  { encoding: "utf8" }).trim();
const cache = new Map();
function baseline(path) {
  if (!cache.has(path)) cache.set(path, execFileSync("git", ["show", commit + ":docs/" + path]));
  return cache.get(path);
}
const current = path => readFileSync("docs/" + path);
function themes(read) {
  const gallery = read("gallery/index.html").toString();
  const ids = [...gallery.matchAll(/href="\.\.\/\?ui=([\w-]+)"/g)].map(match => match[1]);
  if (!ids.length || new Set(ids).size !== ids.length) throw Error("Missing or duplicate gallery designs");
  return ids;
}

const previous = themes(baseline);
const proposed = themes(current);
const types = { ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css",
  ".html": "text/html", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" };
const shot = { fullPage: true, animations: "disabled", caret: "hide", scale: "css" };

async function render(context, read, id) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://127.0.0.1:8475") return route.abort();
    const path = url.pathname.slice(1) || "index.html";
    try {
      // Data updates alone should never look like a layout regression.
      const body = path === "steps.json" ? current(path) : read(path);
      return route.fulfill({ body, contentType: types[extname(path)] });
    } catch {
      errors.push("Missing asset " + path);
      return route.fulfill({ status: 404 });
    }
  });
  await page.addInitScript(() => {
    let seed = 42;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  });
  await page.goto("http://127.0.0.1:8475/?ui=" + id);
  await expect(page.locator("body")).toHaveClass(id);
  await expect(page.locator("main h1")).toHaveCount(1);
  if (id === "running") await expect(page.locator(".run-chart button")).toHaveCount(7);
  if (id === "terminal") await expect(page.locator("#log[aria-busy]")).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  expect(errors).toEqual([]);
  return page;
}

for (const id of new Set([...previous, ...proposed])) {
  test(id, async ({ context }, info) => {
    info.annotations.push({ type: "Baseline commit", description: commit });
    const file = id + ".png";
    if (previous.includes(id)) {
      const before = await render(context, baseline, id);
      await before.screenshot({ ...shot, path: info.snapshotPath(file) });
      await before.close();
    }
    expect(proposed, "Removed design: " + id).toContain(id);
    const after = await render(context, current, id);
    if (id === "terminal" && info.project.name === "mobile") {
      await after.evaluate(() => console.error("visual probe"));
      await after.addStyleTag({ content: "body.terminal { background: magenta !important }" });
    }
    await info.attach(file, { body: await after.screenshot(shot), contentType: "image/png" });
    if (previous.includes(id)) {
      await expect(after).toHaveScreenshot(file, { ...shot, maxDiffPixels: 0, threshold: 0.1 });
    } else {
      info.annotations.push({ type: "New design", description: "Review first screenshot" });
    }
  });
}
