import { JOURNEY, roleSlug } from "../content/career.mjs";
import { RESULT_CARDS, byWork } from "../content/work.mjs";
import { SITES } from "../content/products.mjs";
import { esc } from "../core/dom.mjs";
import { brandMark } from "../views/products.mjs";
import { KEYS, keyCap, keyById } from "../keyboard/keys.mjs";

/* The redesign's way of showing the work, shared by its two pages: a case
   study stands beside its own key on the keyboard, photographed lit
   (scripts/render-keycaps.cjs). Pressing that key opens it. */
var FEATURED = [
  { key: "chat360", slug: "chat360" },
  { key: "nosh", slug: "nosh-house" },
  { key: "cordelia", slug: "cordelia-cruises" }
];

export function cap(text) { return '<kbd class="cap-key">' + esc(text) + '</kbd>'; }

function cardOf(slug) {
  for (var i = 0; i < RESULT_CARDS.length; i++) if (RESULT_CARDS[i].slug === slug) return RESULT_CARDS[i];
  return null;
}
function photo(id) {
  return '<div class="work-key" aria-hidden="true"><img src="images/keys/' + id + '.webp" alt="" width="1200" height="900" decoding="async" loading="lazy"></div>';
}
export function featuredWork() {
  return '<div class="work-list">' + FEATURED.map(function (f, i) {
    var w = byWork(f.slug), card = cardOf(f.slug), letter = keyCap(keyById(f.key));
    var figures = w.metrics.slice(0, 3).map(function (m) {
      return '<div><dt>' + esc(m.k) + '</dt><dd>' + esc(m.v) + '</dd></div>';
    }).join("");
    return '<article class="work-item rv' + (i ? '' : ' work-lead') + '">' +
      '<a class="work-link" href="#/work/' + w.slug + '" aria-label="' + esc(w.org) + ' case study">' + photo(f.key) + '</a>' +
      '<div class="work-text">' +
        '<p class="work-meta">' + esc(w.org) + '<span>' + esc(w.role) + ', ' + esc(w.when) + '</span></p>' +
        '<h3>' + esc(card.head) + '</h3>' +
        '<dl class="work-figs">' + figures + '</dl>' +
        '<ul>' + card.snapshot.slice(0, i ? 2 : 3).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' +
        '<p class="work-go"><a href="#/work/' + w.slug + '">Read the case study</a><span class="work-press">or press ' + cap(letter) + '</span></p>' +
      '</div></article>';
  }).join("") + '</div>';
}

/* products a visitor can open, as rows */
export function liveRows() {
  return '<ul class="live-rows">' + SITES.map(function (s) {
    return '<li><a href="' + s.url + '" target="_blank" rel="noreferrer">' + brandMark(s, 40) +
      '<b>' + esc(s.name) + '</b><span>' + esc(s.blurb) + '</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>' +
      '<span class="sr-only"> (opens in a new tab)</span></a></li>';
  }).join("") + '</ul>';
}

/* every role on one line each, the newest first */
export function pathRows() {
  var rows = [];
  JOURNEY.forEach(function (stage) {
    stage.entries.forEach(function (e) { rows.push({ e: e, link: e.org === "Masters' Union" ? "#/masters-union" : stage.link || "#/role/" + roleSlug(e.org) }); });
  });
  // Events Fusion has a case study but no stage of its own on the career path
  var fusion = byWork("events-fusion");
  if (fusion) rows.splice(rows.length - 1, 0, { e: { org: fusion.org, role: fusion.role, meta: fusion.when + " / " + fusion.where, points: [fusion.line] }, link: "#/work/" + fusion.slug });
  return '<ol class="path">' + rows.reverse().map(function (r) {
    var meta = r.e.meta.split(" / "), href = r.link || "#/experience";
    return '<li><a href="' + href + '"><span class="path-when">' + esc(meta[0]) + '</span>' +
      '<b>' + esc(r.e.org) + '</b><span class="path-role">' + esc(r.e.role) + '</span><span class="path-where">' + esc(meta[1] || "") + '</span></a></li>';
  }).join("") + '</ol>';
}

/* the letters that open a company, for the page's own key presses */
export function pageOfLetter(letter) {
  for (var i = 0; i < KEYS.length; i++) if (KEYS[i].code === "Key" + letter && KEYS[i].kind === "role") return KEYS[i].act;
  return null;
}
