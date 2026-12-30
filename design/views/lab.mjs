import { EXPERIMENTS } from "../content/lab.mjs";
import { siteById } from "../content/products.mjs";
import { brandMark } from "./products.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

/* every experiment, or one of them on its own */
export function viewLab(only) {
  var exps = (only ? [only] : EXPERIMENTS).map(function (e, i) {
    var parts = e.parts.map(function (p) { return '<span class="chip">' + esc(p) + '</span>'; }).join("");
    return '<div class="exp rv rv-scale tilt" style="--i:' + i + '">' +
      '<div class="exp-top">' + (only ? '' : '<h3>' + esc(e.title) + '</h3>') + '<span class="status">' + esc(e.status) + '</span></div>' +
      '<dl>' + (e.problem ? '<div><dt>the problem</dt><dd>' + esc(e.problem) + '</dd></div>' : '') +
      '<div><dt>' + (e.problem ? 'what I tried' : 'what it is') + '</dt><dd>' + esc(e.approach) + '</dd></div></dl>' +
      (parts ? '<div class="chips">' + parts + '</div>' : '') +
      (e.site && siteById(e.site)
        ? '<a class="visit" href="' + siteById(e.site).url + '" target="_blank" rel="noreferrer">' +
          brandMark(siteById(e.site), 22) + 'Open ' + esc(siteById(e.site).name) +
          '<span class="sr-only"> (opens in a new tab)</span></a>'
        : "") +
    '</div>';
  }).join("");

  return '<section>' +
    secHead("lab", only ? only.title : "Things I built because I wanted to know if they'd work", "Self-directed work, separate from client projects." + (only ? "" : " Each item is labeled as a live demo, prototype or concept.")) +
    '<div data-par="0.05">' + exps + '</div>' +
    (only ? '<p class="lede rv"><a href="#/lab">See every experiment</a></p>' : "") +
  '</section>';
}
