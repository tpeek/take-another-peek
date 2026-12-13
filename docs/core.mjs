// Resolve from the module so navigation also works in GitHub Pages project folders.
export function routes(moduleUrl, location) {
  const home = new URL("./", moduleUrl).pathname;
  return {
    home,
    isGallery: () =>
      ["gallery", "gallery/", "gallery/index.html"].some(
        (path) => location.pathname === home + path,
      ),
  };
}

export function draw(ids, current, deck, random = Math.random) {
  const available = Array.isArray(deck)
    ? deck.filter((id) => ids.includes(id) && id !== current)
    : [];
  const pool = available.length ? available : ids;
  const choices = pool.filter((id) => id !== current);
  const id = choices[Math.floor(random() * choices.length)] ?? ids[0];
  return { id, remaining: pool.filter((item) => item !== id) };
}

// Only count real site loads. Never forward arbitrary query strings or fragments.
export function analyticsPath(url, embedded, gallery) {
  if (embedded || url.searchParams.has("preview")) return null;
  if (!["tylerpeek.com", "www.tylerpeek.com"].includes(url.hostname)) return null;
  return gallery ? "/gallery/" : "/";
}

// Public GoatCounter subdomain. Leave empty to disable counting.
export const goatCounterSite = "tylerpeek";
