import { SITES } from "../content/products.mjs";
import { LOGOS } from "../content/logos.mjs";
import { esc } from "../core/dom.mjs";

/* The widest form of an org's logo that exists, as an <img>. A failed load
   hides its frame (the onerror sets [hidden]), so the text beside it is
   all that remains - never a broken-image glyph. */
export function orgLogo(org, cls) {
  var l = LOGOS[org];
  if (!l) return "";
  var src = l.word || l.mark;
  var w = l.word ? l.ww : 128, h = l.word ? l.wh : 128;
  return '<span class="' + cls + (l.word ? " is-word" : " is-mark") + (l.dark ? " is-dark" : "") + '" aria-hidden="true">' +
    '<img src="' + src + '" alt="" width="' + w + '" height="' + h + '" loading="lazy" decoding="async" ' +
    'onerror="this.parentNode.hidden=true"></span>';
}

/* A brand chip: the product's own logo when it loads, its initial when it does not. */
export function brandMark(site, size) {
  var px = size || 34;
  return '<span class="mark-chip" style="--chip:' + px + 'px">' +
    '<img src="' + (site.logo || site.url + "/favicon.ico") + '" alt="" width="128" height="128" loading="lazy" decoding="async" ' +
    'onerror="this.remove()">' +
    '<span class="mark-word">' + esc(site.name.slice(0, 1)) + '</span>' +
    '</span>';
}
