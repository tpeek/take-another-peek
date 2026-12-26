import { sections, topics, body, nameTag } from "../profile.js";

const monogram = `<svg class="monogram" viewBox="0 0 220 200" aria-hidden="true">
 <path fill="currentColor" d="M0 0H150V44H97V200H49V44H0Z"/>
 <path fill="light-dark(#f5390a, #ff5f35)" fill-rule="evenodd" d="M105 52H166A54 54 0 0 1 166 160H153V200H105Z M153 88V124H165A18 18 0 0 0 165 88Z"/>
</svg>`;

export const name = "Swiss";
export const rowArt = monogram;

export function render() {
  return `<section class="poster"><div>${nameTag}<p>Seattle-based software engineer and engineering leader at IQVIA.</p></div>${monogram}</section>
 ${topics.map((id) => `<details><summary>${sections[id].title}</summary>${body(id)}</details>`).join("")}`;
}
