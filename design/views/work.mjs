import { WORK } from "../content/work.mjs";
import { buildMap } from "../features/capability-map.mjs";
import { contactGrid } from "./contact.mjs";
import { featuredWork, liveRows } from "./featured.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

/* every case study as a card, then the way to talk about them */
function workIndex() {
  return '<section>' + secHead("All work", "Every case study") +
    '<div class="results work-index">' + WORK.map(function (w) {
      return '<a class="rcard rv" href="#/work/' + w.slug + '"><span class="rcard-label">' + esc(w.org + " · " + w.role) +
        '</span><h3>' + esc(w.title) + '</h3><p>' + esc(w.line) + '</p><div class="rcard-figs">' + w.metrics.slice(0, 3).map(function (m) {
          return '<div class="rcard-fig"><div class="v">' + esc(m.v) + '</div><div class="k">' + esc(m.k) + '</div></div>';
        }).join("") + '</div><span class="rcard-go">Read case study →</span></a>';
    }).join("") + '</div></section><section>' + secHead("Next", "Talk about the work") + contactGrid() + '</section>';
}

export function viewWork() {
  return '<section>' + secHead("Work", "Three jobs, and what changed") + featuredWork() + '</section>' +
    '<section>' + secHead("Live", "Products you can open", "Live on the web, not screenshots.") + liveRows() + '</section>' +
    '<section>' + secHead("Capability", "What each project used", "Pick a project to see the skills it put to work.") + '<div>' + buildMap() + '</div></section>' +
    workIndex();
}
