import { once } from "node:events";
import { spawn } from "node:child_process";
import { server } from "./serve.js";

server.listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const env = {
    ...process.env,
    PREVIEW_URL: "http://127.0.0.1:" + server.address().port + "/",
  };
  for (const args of [
    ["coverage:combined"],
    ["coverage:check"],
    ["browser", "--", "firefox"],
    ["browser", "--", "webkit"],
    ["a11y"],
  ]) {
    const child = spawn(
      process.execPath,
      [process.env.npm_execpath, "run", ...args],
      { stdio: "inherit", env },
    );
    const [code] = await once(child, "close");
    if (code !== 0) {
      process.exitCode = code || 1;
      break;
    }
  }
} finally {
  server.close();
}
