import { EXPERIMENTS } from "../content/lab.mjs";
import { siteById } from "../content/products.mjs";
import { brandMark, orgLogo } from "./products.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

/* Masters' Union: the programme, and what he has built during it. Only
   that; the whole career has a page of its own. picture: draws a project,
   on a page that has drawings. */
export function viewMasters(picture) {
  var projects = EXPERIMENTS.map(function (e, i) {
    var site = e.site && siteById(e.site);
    return '<article class="mu-project rv">' + (picture ? picture(e.title) : "") +
      '<div class="mu-text"><p class="mu-status">' + esc(e.status.charAt(0).toUpperCase() + e.status.slice(1)) + '</p><h3>' + esc(e.title) + '</h3>' +
      '<p>' + esc(e.approach) + '</p>' +
      (e.parts.length ? '<div class="chips">' + e.parts.map(function (p) { return '<span class="chip">' + esc(p) + '</span>'; }).join("") + '</div>' : "") +
      (site ? '<a class="visit" href="' + site.url + '" target="_blank" rel="noreferrer">' + brandMark(site, 22) + 'Open ' + esc(site.name) + '<span class="sr-only"> (opens in a new tab)</span></a>' : "") +
      (e.problem && !site && e.title !== "This portfolio" ? '<a class="xp-link" href="#/lab/' + i + '">The problem behind it</a>' : "") +
    '</div></article>';
  }).join("");
  return '<div class="cs-head">' + orgLogo("Masters' Union", "cs-logo rv instant") +
      '<div class="cs-org rv instant">Masters’ Union / now studying</div>' +
      '<h1 class="rv instant">What I am building at Masters’ Union</h1>' +
      '<dl class="spec rv">' +
        '<div><dt>programme</dt><dd>Post Graduate Program</dd></div>' +
        '<div><dt>period</dt><dd>2026 - Sep 2027</dd></div>' +
        '<div><dt>location</dt><dd>Gurugram</dd></div>' +
        '<div><dt>studying</dt><dd>Technology and business management, side by side. Core member of the AI &amp; Analytics Club.</dd></div>' +
      '</dl></div>' +
    '<section>' + secHead("Projects", "What I have built so far", "Everything here was made during the programme.") + '<div class="mu-list">' + projects + '</div></section>';
}
