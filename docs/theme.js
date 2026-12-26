(() => {
  const key = "take-another-peek-theme",
    system = matchMedia("(prefers-color-scheme: dark)");
  let mode = "system";
  function render() {
    const dark = mode === "system" ? system.matches : mode === "dark";
    const root = document.documentElement;
    if (root.hasAttribute("data-dark") !== dark) {
      root.toggleAttribute("data-dark", dark);
      document.dispatchEvent(new Event("themechange"));
    }
    const button = document.getElementById("theme");
    if (!button) return;
    const next = dark ? "light" : "dark";
    button.hidden = false;
    button.setAttribute("aria-pressed", String(dark));
    button.title = "Theme: " + mode + ". Switch to " + next + " mode";
    button.setAttribute("aria-label", "Dark mode");
    button.onclick = () => {
      mode = system.matches === (next === "dark") ? "system" : next;
      try {
        localStorage.setItem(key, mode);
      } catch {
        /* Storage may be blocked. */
      }
      render();
    };
  }
  function sync() {
    try {
      const saved = localStorage.getItem(key);
      mode = ["light", "dark"].includes(saved) ? saved : "system";
    } catch {
      /* Storage may be blocked. */
    }
    render();
  }
  sync();
  system.addEventListener("change", render);
  document.addEventListener("DOMContentLoaded", render);
  window.addEventListener("pageshow", sync);
  window.addEventListener("storage", (event) => {
    if (!event.key || event.key === key) sync();
  });
})();
