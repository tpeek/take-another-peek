import { sections, body } from "../profile.js";

export const name = "Editorial";
export const rowArt = '<b class="flourish">&amp;</b>';

export function render() {
  const feature = (id) =>
    `<section><h2>${sections[id].title}</h2>${body(id)}</section>`;
  return `<article>
    <div class="editorial-location">IN PROFILE &nbsp; / &nbsp; SEATTLE, WA</div>
    <h1>Tyler Peek</h1>
    <section class="intro" aria-label="About me">${body("about")}</section>
    <div class="columns">${feature("work")}${feature("story")}</div>
    <div class="columns">${feature("beliefs")}${feature("ride")}</div>
    <div class="columns">${feature("life")}${feature("building")}</div>
  </article>`;
}
