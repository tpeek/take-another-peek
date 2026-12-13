import { sections } from "./content.js";
const topics = Object.keys(sections);
function body(id, compact = false) {
  const { paragraphs, short, link = "" } = sections[id];
  const copy = compact && short ? [short] : paragraphs;
  return copy.map((text) => `<p>${text}</p>`).join("") + link;
}
const nameTag = "<h1>Tyler Peek</h1>";
const $ = (s) => document.querySelector(s);
export { $, sections, topics, body, nameTag };
