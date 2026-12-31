import { WORK } from "../content/work.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";
import { contactGrid } from "./contact.mjs";

/* every case study as a card, then the way to talk about them; the head
   above them is the page's own */
export function workIndex(head) {
  return '<section>' + head +
    '<div class="results work-index">' + WORK.map(function (w) {
      return '<a class="rcard rv" href="#/work/' + w.slug + '"><span class="rcard-label">' + esc(w.org + " · " + w.role) +
        '</span><h3>' + esc(w.title) + '</h3><p>' + esc(w.line) + '</p><div class="rcard-figs">' + w.metrics.slice(0, 3).map(function (m) {
          return '<div class="rcard-fig"><div class="v">' + esc(m.v) + '</div><div class="k">' + esc(m.k) + '</div></div>';
        }).join("") + '</div><span class="rcard-go">Read case study →</span></a>';
    }).join("") + '</div></section><section>' + secHead("Next", "Talk about the work") + contactGrid() + '</section>';
}

export function viewWork() {
  return workIndex(secHead("Work", "Selected work. Real decisions and outcomes.",
    "Enterprise Voice AI, digital customer experiences and end-to-end business ownership."));
}
