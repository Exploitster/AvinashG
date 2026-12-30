import { JOURNEY } from "../content/career.mjs";
import { orderedWork } from "../content/work.mjs";
import { orgLogo } from "./products.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

/* The card face. There are no product screenshots to show - inventing one
   would be inventing portfolio content - so the face carries the initial in
   the reference's dithered register instead of a fabricated mockup. */
/* The route: every role on one line, oldest first, ending where things
   stand now. Each stop jumps to its row below; nothing here is new. */
function roleStops() {
  var stops = [];
  JOURNEY[0].entries.forEach(function (e, i) {
    stops.push({ id: "role-early-" + i, org: e.org, year: e.meta.match(/\d{4}/)[0], role: e.role });
  });
  orderedWork().slice().sort(function (a, b) { return Date.parse("1 " + a.when.split("-")[0]) - Date.parse("1 " + b.when.split("-")[0]); }).forEach(function (w) {
    stops.push({ id: "role-" + w.slug, org: w.org, year: w.when.match(/\d{4}/)[0], role: w.role });
  });
  stops.push({ id: "role-now", org: "Masters' Union", year: "Now", role: "Post Graduate Program" });
  return stops;
}
function routeStrip() {
  return '<ol class="route" id="route" aria-label="Every role in order. Choose one to jump to it">' + roleStops().map(function (s, i) {
    var mark = orgLogo(s.org, "route-logo") || '<span class="route-initial" aria-hidden="true">' +
      esc(s.org.split(" ").map(function (w) { return w.charAt(0); }).join("")) + '</span>';
    return '<li style="--i:' + i + '"><button type="button" class="route-stop" data-jump="' + s.id + '">' +
      '<span class="route-plate">' + mark + '</span>' +
      '<b>' + esc(s.org) + '</b><span class="route-year">' + esc(s.year) + '</span>' +
      '<span class="sr-only">, ' + esc(s.role) + '</span></button></li>';
  }).join("") + '</ol>';
}

export function viewExperience() {
  var rows = orderedWork().map(function (w) {
    var points = w.inits.slice(0, 3).map(function (it) {
      return '<li>' + esc(it.sum) + '</li>';
    }).join("");
    var metrics = w.metrics.map(function (m) {
      return '<span class="xp-metric"><b>' + esc(m.v) + '</b>' + esc(m.k) + '</span>';
    }).join("");

    return '<div class="xp-row rv" id="role-' + w.slug + '">' +
      '<div class="xp-when">' + esc(w.when) + '<br>' + esc(w.where) + '</div>' +
      '<div>' +
        orgLogo(w.org, "xp-logo") + '<div class="xp-org">' + esc(w.org) + '</div>' +
        '<div class="xp-role">' + esc(w.role) + '</div>' +
        '<p class="xp-sum">' + esc(w.line) + '</p>' +
        '<ul class="xp-points">' + points + '</ul>' +
        '<div class="xp-metrics">' + metrics + '</div>' +
        '<a class="xp-link" href="#/work/' + w.slug + '">Read the full case study</a>' +
      '</div>' +
    '</div>';
  }).join("");

  var early = JOURNEY[0].entries.map(function (e, i) { return { e: e, i: i }; }).reverse().map(function (row) {
    var e = row.e;
    return '<div class="xp-row rv" id="role-early-' + row.i + '">' +
      '<div class="xp-when">' + e.meta.split(" / ").map(esc).join("<br>") + '</div>' +
      '<div>' + orgLogo(e.org, "xp-logo") + '<div class="xp-org">' + esc(e.org) + '</div>' +
      '<div class="xp-role">' + esc(e.role) + '</div>' +
      '<ul class="xp-points">' + e.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul>' +
      '</div></div>';
  }).join("");

  return '' +
    '<section data-scene>' +
      secHead("Experience", "From design to AI products and business ownership.") +
      '<p class="lede rv">Leadership, then business development, then design, then product, ' +
      'then AI, then owning the whole thing. Each one is why the next was possible.</p>' +
    '</section>' +

    // One line of stops, oldest first: a second way into the rows below.
    '<section data-scene class="band route-band">' +
      routeStrip() +
    '</section>' +

    '<section data-scene>' +
      '<div class="xp">' + rows + '</div>' +
    '</section>' +

    '<section data-scene>' +
      secHead("Before that", "Where the habits came from") +
      '<div class="xp">' + early + '</div>' +
    '</section>' +

    '<section data-scene id="role-now">' +
      secHead("Now", "Current direction") +
      '<div class="story-block">' +
        '<div class="rv"><h3>A Post Graduate Program in technology and business management</h3>' +
        '<p>Post Graduate Program in Technology and Business Management at Masters&rsquo; Union, Gurugram, until September 2027.</p>' +
        '<a class="xp-link" href="#/masters-union">See what I am building there</a></div>' +
        '<div class="recent-depiction logo-panel">' + orgLogo("Masters' Union", "hs-logo") + '</div>' +
      '</div>' +
    '</section>';
}
