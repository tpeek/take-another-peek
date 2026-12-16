import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sections } from "../docs/content.js";

const read = path => readFileSync(new URL("../docs/" + path, import.meta.url), "utf8");
const home = read("index.html");
const gallery = read("gallery/index.html");
const summary = read("llms.txt");
const canonical = html => html.match(/rel="canonical" href="([^"]+)"/)[1];

test("The sitemap lists the two canonical pages exactly once", () => {
  const site = canonical(home);
  assert.equal(new URL(site).hostname, read("CNAME").trim());
  assert.equal(canonical(gallery), site + "gallery/");
  assert.match(read("robots.txt"), /^User-agent: \*\s+Allow: \/\s+/);
  assert.ok(read("robots.txt").includes("Sitemap: " + site + "sitemap.xml"));
  const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(urls, [site, canonical(gallery)]);
  for (const url of urls) assert.ok(summary.includes("(" + url + ")"));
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

test("Project demos and repositories are discoverable with and without JavaScript", () => {
  for (const project of ["elsewhere", "games"]) {
    for (const url of [`https://tpeek.github.io/${project}/`, `https://github.com/tpeek/${project}`]) {
      assert.ok(sections.building.paragraphs.some(p => p.includes(`href="${url}"`)), url);
      assert.ok(home.includes(`href="${url}"`), url);
      assert.ok(summary.includes(url), url);
    }
  }
});
