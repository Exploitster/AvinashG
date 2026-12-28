import { PROFILE } from "../content/profile.mjs";
import { NAV } from "../content/sections.mjs";
import { esc, el } from "../core/dom.mjs";
import { reachLinks } from "./contact.mjs";
import { rideMarkup } from "../features/ride.mjs";

/* credit: who made the hands, in the page's words */
export function renderFooter(handCredit) {
  var nav = NAV.map(function (n) {
    return '<a href="' + n.path + '">' + esc(n.label) + '</a>';
  }).join("");

  el("siteFooter").innerHTML = rideMarkup() + '<div class="foot-wrap">' +
    '<div class="foot-top">' +
      '<div>' +
        '<div class="foot-name">' + esc(PROFILE.name) + '</div>' +
        '<p class="foot-role">AI product manager working across voice, generative and agentic systems and the business case underneath them.</p>' +
      '</div>' +
      '<dl class="foot-facts">' +
        '<div class="foot-fact"><dt>based in</dt><dd>' + esc(PROFILE.base) + '</dd></div>' +
        '<div class="foot-fact"><dt>currently</dt><dd>Studying at Masters\' Union, Post Graduate Program in Technology &amp; Business Management, until September 2027</dd></div>' +
        '<div class="foot-fact"><dt>before</dt><dd>Founder, Nosh House Cafe, May 2025 - Jul 2026</dd></div>' +
      '</dl>' +
    '</div>' +
    '<div class="foot-reach">' + reachLinks() + '</div>' +
    '<div class="foot-bottom">' +
      '<nav class="foot-nav" aria-label="Footer">' + nav + '</nav>' +
      '<span>© ' + new Date().getFullYear() + ' Avinashdev Garudapalli</span>' +
    '</div>' +
    '<p class="foot-credit">' + handCredit + ' the WebXR generic hand model, © 2019 Amazon, used under the MIT licence.</p>' +
  '</div>';
}
