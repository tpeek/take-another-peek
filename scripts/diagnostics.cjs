const { mkdir, rm, writeFile } = require("node:fs/promises");

function collectErrors(context) {
  const messages = [];
  context.on("console", message => {
    if (message.type() !== "error") return;
    const { url, lineNumber } = message.location();
    messages.push(`[console] ${url}:${lineNumber + 1} ${message.text()}`);
  });
  context.on("weberror", event => {
    messages.push(`[page] ${event.page()?.url()} ${event.error().stack || event.error()}`);
  });
  return messages;
}

async function diagnostics(page, suite) {
  const folder = "reports/failures/" + suite;
  await rm(folder, { recursive: true, force: true });
  const context = page.context();
  const messages = collectErrors(context);
  const failures = [];
  // Preserve the original test failure even if the browser has already closed.
  async function attempt(action) {
    try {
      await action();
    } catch (error) {
      console.warn("Could not save browser diagnostics:", error.message);
    }
  }
  await context.tracing.start({ screenshots: true, snapshots: true });
  async function capture(reason) {
    const filename = `failure-${failures.length + 1}.png`;
    failures.push({ filename, reason, url: page.url(), viewport: page.viewportSize() });
    await attempt(() => page.screenshot({
      path: folder + "/" + filename, fullPage: true, timeout: 5000,
    }));
  }
  async function finish() {
    if (!failures.length) return context.tracing.stop();
    await attempt(() => mkdir(folder, { recursive: true }));
    await attempt(() => writeFile(folder + "/failures.json", JSON.stringify(failures, null, 2)));
    await attempt(() => writeFile(folder + "/console.log", messages.join("\n") || "No console errors recorded.\n"));
    await attempt(() => context.tracing.stop({ path: folder + "/trace.zip" }));
    console.error("Browser diagnostics:", folder);
  }
  return { capture, finish, get captured() { return failures.length > 0; } };
}

module.exports = { collectErrors, diagnostics };
