import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sections } from "../docs/content.js";

const read = path => readFileSync(new URL("../docs/" + path, import.meta.url), "utf8");
const home = read("index.html");
const gallery = read("gallery/index.html");
const projects = read("projects/index.html");
const summary = read("llms.txt");
const canonical = html => html.match(/rel="canonical" href="([^"]+)"/)[1];

test("The sitemap lists all canonical pages exactly once", () => {
  const site = canonical(home);
  assert.equal(new URL(site).hostname, read("CNAME").trim());
  assert.equal(canonical(gallery), site + "gallery/");
  assert.match(read("robots.txt"), /^User-agent: \*\s+Allow: \/\s+/);
  assert.ok(read("robots.txt").includes("Sitemap: " + site + "sitemap.xml"));
  const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(urls, [site, canonical(gallery), canonical(projects)]);
  for (const url of urls) assert.ok(summary.includes("(" + url + ")"));
});

test("The projects directory links to each demo and repository without scripts", () => {
  const links = new Set([...projects.matchAll(/href="([^"]+)"/g)].map(match => match[1]));
  assert.equal(links.has("https://tpeek.github.io/meanwhile/"), false);
  assert.ok(summary.includes("[Meanwhile](https://elsewhere.tylerpeek.com/view.html?scene=meanwhile)"));
  assert.equal(canonical(projects), canonical(home) + "projects/");
  for (const page of [home, gallery]) assert.ok(page.includes('href="/projects/"'));
  for (const [name, url] of Object.entries({
    "compute-atlas": "https://distributed-computing.tylerpeek.com/",
    "ai-projects": "https://ai.tylerpeek.com/",
    games: "https://games.tylerpeek.com/",
    elsewhere: "https://elsewhere.tylerpeek.com/",
    jokebench: "https://jokes.tylerpeek.com/",
    "procedural-earth": "https://procedural-earth.tylerpeek.com/",
    "take-another-peek": canonical(home),
  })) {
    for (const link of [url, `https://github.com/tpeek/${name}`]) {
      assert.ok(links.has(link));
      assert.ok(summary.includes(link));
    }
  }
});

test("Profile facts are readable before JavaScript runs", () => {
  const profile = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(profile["@type"], "ProfilePage");
  const person = profile.mainEntity;
  assert.equal(person["@type"], "Person");
  assert.equal(person.url, canonical(home));
  const main = home.split("<main")[1].split("</main>")[0];
  for (const fact of [person.name, person.jobTitle, person.worksFor.name, ...person.knowsAbout]) {
    assert.ok(main.includes(fact) && summary.includes(fact), fact);
  }
  assert.ok(sections.work.paragraphs[0].includes(person.jobTitle));
  assert.ok(home.includes(person.sameAs[0]) && summary.includes(person.sameAs[0]));
});

test("The static gallery links to every registered theme", () => {
  const entries = read("app.js").split("const entries = {")[1].split("};")[0];
  const ids = [...entries.matchAll(/^\s*(\w+)(?:\s*:\s*\w+)?,/gm)].map(m => m[1]);
  const links = [...gallery.matchAll(/href="\.\.\/\?ui=(\w+)"/g)].map(m => m[1]);
  assert.ok(ids.length);
  assert.deepEqual(links, ids);
});

test("The shared building section and static profile point to the projects directory", () => {
  const fallback = home.split("<h2>What I'm building</h2>")[1].split("<h2>")[0];
  for (const copy of [sections.building.paragraphs.join(""), fallback]) {
    assert.deepEqual([...copy.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ["/projects/"]);
    assert.ok(copy.includes("Explore my projects"));
  }
});

test("Sharing cards match the canonical pages and the published image", () => {
  const image = readFileSync(new URL("../docs/social.png", import.meta.url));
  for (const page of [home, gallery, projects]) {
    const meta = key => page.match(new RegExp('(?:property|name)="' + key + '"\\s+content="([^"]+)"'))[1];
    assert.equal(meta("og:url"), canonical(page));
    assert.equal(meta("og:site_name"), "Take Another Peek");
    assert.equal(meta("og:image"), canonical(home) + "social.png");
    assert.equal(meta("twitter:image"), meta("og:image"));
    assert.equal(meta("og:image:alt"), meta("twitter:image:alt"));
    assert.equal(Number(meta("og:image:width")), image.readUInt32BE(16));
    assert.equal(Number(meta("og:image:height")), image.readUInt32BE(20));
  }
});
