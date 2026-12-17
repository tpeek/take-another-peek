import { $, topics, body } from "../profile.js";

export const name = "Terminal";
export const rowArt = '<b class="prompt">&gt; <i></i></b>';

export function render() {
  return `<section class="console"><div id="log" role="log" aria-label="Command history" aria-live="off"></div><div class="visually-hidden" role="status" aria-atomic="true"></div><form><label>~ % <input aria-label="Command" autocomplete="off" placeholder="Type help"></label></form><div id="keys"></div></section>`;
}

export function setup({ preview } = {}) {
  const log = $("#log");
  // Keep the animated introduction silent and announce only requested replies.
  const status = $('.console [role="status"]');
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let skip = preview || motion.matches;
  let finishReply;
  function skipIntro() {
    skip = true;
    finishReply?.();
  }
  $(".console").addEventListener("pointerdown", skipIntro, { once: true });
  $(".console").addEventListener("keydown", skipIntro, { once: true });
  if (!skip) motion.addEventListener("change", skipIntro, { once: true });
  const commands = ["whoami", ...topics, "help", "clear"];
  function announce(message) {
    // VoiceOver can suppress consecutive live updates with identical text.
    status.textContent = status.textContent === message ? "Again. " + message : message;
  }
  function run(input, compact = false) {
    const cmd = input.trim().toLowerCase();
    if (!cmd) return;
    if (!compact) skipIntro();
    if (cmd === "clear") {
      const heading = document.createElement("h1");
      heading.className = "visually-hidden";
      heading.textContent = "Tyler Peek";
      announce("Command history cleared.");
      return log.replaceChildren(heading);
    }
    const line = document.createElement("div");
    const prompt = document.createElement("b");
    prompt.textContent = "~ % " + input;
    const reply = document.createElement("div");
    if (cmd === "whoami") {
      const heading = log.querySelector("h1") ? "h2" : "h1";
      reply.innerHTML = `<${heading}>Tyler Peek</${heading}>${body("about", true)}`;
    }
    else if (topics.includes(cmd)) reply.innerHTML = body(cmd, compact);
    else
      reply.textContent =
        cmd === "rm -rf /"
          ? "Nice try"
          : cmd === "help"
            ? "Commands: " + commands.join(", ")
            : "Unknown command. Try help.";
    line.append(prompt, reply);
    log.append(line);
    if (!compact) {
      // Spell out the first command, which VoiceOver pronounces as “homie”.
      announce(cmd === "help"
        ? reply.innerText.replace("whoami", "w h o a m i")
        : reply.innerText);
    }
    return reply;
  }

  const intro = ["whoami", "work", "ride"];
  function next() {
    if (!log.isConnected) return;
    if (!intro.length) {
      log.removeAttribute("aria-busy");
      return;
    }
    const reply = run(intro.shift(), true);
    if (skip) return next();

    // Reveal text in order while keeping headings and links intact.
    const walker = document.createTreeWalker(reply, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      parts.push({ node, text: node.data });
      node.data = "";
    }
    let timer;
    finishReply = () => {
      clearTimeout(timer);
      for (const { node, text } of parts) node.data = text;
      finishReply = undefined;
      next();
    };
    function type() {
      if (!reply.isConnected) return;
      const part = parts[0];
      if (!part) return finishReply();
      part.node.data = part.text.slice(0, part.node.length + 2);
      if (part.node.data === part.text) parts.shift();
      timer = setTimeout(type, parts.length ? 18 : 160);
    }
    type();
  }
  for (const cmd of commands) {
    const btn = document.createElement("button");
    btn.textContent = cmd;
    btn.onclick = () => run(cmd);
    $("#keys").append(btn);
  }
  log.setAttribute("aria-busy", "true");
  next();
  $("form").onsubmit = (e) => {
    e.preventDefault();
    run($("input").value);
    $("input").value = "";
  };
  return () => motion.removeEventListener("change", skipIntro);
}
