import { EXPERIMENTS } from "../content/lab.mjs";
import { RECENT } from "../content/trip.mjs";
import { el, esc } from "../core/dom.mjs";
import { rideShow } from "../features/ride.mjs";
import { resultCards } from "../features/result-cards.mjs";
import { storyVideo } from "../features/story-video.mjs";
import { buildMap } from "../features/capability-map.mjs";
import { secHead, bentoCells } from "../views/parts.mjs";
import { liveCards } from "../views/products.mjs";
import { workIndex } from "../views/work.mjs";
import { viewLab } from "../views/lab.mjs";
import { tripJourney } from "../views/trip.mjs";
import { homeHtml, logoHtml } from "./cards.mjs";
import { keyOfPage, keyName, keyCap } from "./keys.mjs";
import { atHome, forget, goTo, hold, jumpTo, openedWith, refocus, show } from "./stage.mjs";

/* The pages of the keyboard version, each in a sheet over the board: the
   router's adapter. The sections are the site's own, plus the ones that have
   a key of their own here: one experiment, the trip, the video, the ride.
   There is no overview page, so the work it carries on the normal version
   (the case studies, the figures, the live products and the capability map)
   is on #/work. */
function viewWork() {
  return '<section>' + secHead("Case studies", "Three businesses. The numbers that moved.",
      "Enterprise Voice AI, a cruise line’s app rebuilt, and a family cafe taken to break-even. " +
      "Read the responsibility, result and full case study for each project.") +
      '<div class="results" id="selectedResults">' + resultCards() + '</div>' +
      '<button class="hero-act work-more" type="button" id="workMore" aria-expanded="false" aria-controls="selectedResults">View more case studies</button>' +
    '</section>' +
    '<section class="band">' + bentoCells() + '</section>' +
    '<section>' + secHead("Live", "Don’t take my word for it. Open them.",
      "Working products, not screenshots. Open them.") + liveCards() + '</section>' +
    '<section>' + secHead("Capability", "One thread runs through every project",
      "Optional: pick a project to trace the skills it put to work, " +
      "then open its case study with the button underneath.") +
      '<div class="rv rv-scale">' + buildMap() + '</div></section>' +
    workIndex(secHead("Work", "Every case study",
      "Enterprise Voice AI, digital customer experiences and end-to-end business ownership."));
}
function viewTrip() {
  return '<section>' + secHead("Lately", "What I’ve been up to",
    "One trip, stop by stop: how each stretch went, and what it changed in how I work.") + tripJourney(RECENT[0]) + '</section>';
}
function view(route) {
  if (route === "#/") return homeHtml();
  if (route === "#/work") return viewWork();
  if (route === "#/trip") return viewTrip();
  if (route === "#/youtube") return storyVideo();
  if (route === "#/rate") return ""; // the ride itself: see drawn()
  var one = /^#\/lab\/(\d+)$/.exec(route), experiment = one && EXPERIMENTS[+one[1]];
  return experiment ? viewLab(experiment) : null;
}

/* the sheet's header names the key the page belongs to */
var KEYLESS = { "#/resume": ["Résumé", { icon: "doc" }] };
function crumbHtml(route) {
  var k = keyOfPage(route, openedWith()), other = KEYLESS[route];
  var name = k ? keyName(k) : other ? other[0] : "Portfolio", mark = k || (other && other[1]);
  return (mark ? logoHtml(mark, 34) : "") + '<span class="sheet-crumb-t"><span>' + (k ? "Key " + esc(keyCap(k)) : "Page") + '</span><b>' + esc(name) + '</b></span>';
}

/* Back to the board. When the page was opened from it, that is the browser's
   own Back, so the visitor's history does not grow with every key. */
var route = null, cameFrom = null, wantsTop = false, closedAt = 0;
export function closePage() {
  // Back takes a moment: a second Esc or click before it lands must not go back
  // twice. leaving() ends the wait; the time is for a Back that never lands
  if (Date.now() - closedAt < 600) return;
  closedAt = Date.now();
  if (cameFrom === "#/" && history.length > 1) history.back();
  else location.hash = "#/";
}
/* the whole keyboard, from anywhere */
export function topView() {
  if (!atHome()) { wantsTop = true; forget(); location.hash = "#/"; return; }
  hold(null);
  goTo(1);
}

export var pages = {
  view: view,
  leaving: function () {
    closedAt = 0;
    // the ride is one live scene: it waits in the footer between visits
    var foot = el("siteFooter");
    if (el("ride").parentNode !== foot) foot.insertBefore(el("ride"), foot.firstChild);
    cameFrom = route;
    route = window.location.hash || "#/";
    rideShow(route === "#/rate");
  },
  drawn: function () { if (route === "#/rate") el("view").appendChild(el("ride")); },
  shown: function () {
    el("panelBar").hidden = atHome();
    if (!atHome()) el("panelCrumb").innerHTML = crumbHtml(route);
    show();
  },
  scrollTo: jumpTo,
  landed: function (now, returning) {
    if (now !== "#/") return false;
    // the scroll first, then the focus: a key button with the focus holds the
    // camera from where the scroll is
    if (wantsTop) { wantsTop = false; goTo(1); }
    else if (returning) refocus();
    return true;
  }
};
