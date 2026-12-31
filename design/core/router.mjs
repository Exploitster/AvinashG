import { EXPERIMENTS } from "../content/lab.mjs";
import { byWork } from "../content/work.mjs";
import { el, reduceMotion } from "./dom.mjs";
import { closeTransient } from "./dialogs.mjs";
import { preparePageLinks } from "./links.mjs";
import { motionRoute, refreshLayout, settleAt } from "../motion/engine.mjs";
import { adoptGsap, hasGsap } from "../motion/gsap.mjs";
import { countUp } from "../motion/counters.mjs";
import { bindLab } from "../features/latency-lab.mjs";
import { bindMap } from "../features/capability-map.mjs";
import { bindStoryVideo } from "../features/story-video.mjs";
import { bindRoad } from "../features/road.mjs";
import { viewWork } from "../views/work.mjs";
import { viewCase } from "../views/case.mjs";
import { viewLab } from "../views/lab.mjs";
import { viewThinking } from "../views/thinking.mjs";
import { viewAbout } from "../views/about.mjs";
import { viewStory } from "../views/story.mjs";
import { viewBeyond } from "../views/beyond.mjs";
import { viewExperience } from "../views/experience.mjs";
import { viewResume } from "../views/resume.mjs";
import { viewContact } from "../views/contact.mjs";
import { viewMasters } from "../views/masters.mjs";
import { viewTrip } from "../views/trip.mjs";
import { viewRole } from "../views/role.mjs";
import { viewMissing } from "../views/missing.mjs";

/* The router: draws the section the address names (#/work, #/about ...) into
   #view, binds whatever that section contains, and puts the scroll and the
   focus where they belong, on a first visit and on the way back.

   The sections themselves are the same on every page of the site. What
   differs is one adapter, handed to startRouter():

     view(route)    the page's own sections: #/ always, and any it adds or
                    draws differently; nothing for the rest
     leaving()      the old section is about to be replaced
     drawn(route)   the new one is in the document, not yet bound
     shown(route)   bound and moving
     scrollTo(y)    how the page puts back a scroll position
     landed(route, returning)
                    after the scroll is back: true if the page has placed
                    the focus itself                                       */
var SECTIONS = {
  "#/work": viewWork, "#/experience": viewExperience, "#/journey": viewExperience, "#/about": viewAbout,
  "#/story": viewStory, "#/beyond": viewBeyond, "#/lab": function () { return viewLab(); }, "#/thinking": viewThinking,
  "#/resume": viewResume, "#/contact": viewContact, "#/masters-union": viewMasters, "#/trip": viewTrip
};
function sectionHtml(page, route) {
  var html = page.view(route);
  if (html != null) return html;
  if (SECTIONS[route]) return SECTIONS[route]();
  var one = /^#\/lab\/(\d+)$/.exec(route), experiment = one && EXPERIMENTS[+one[1]];
  if (experiment) return viewLab(experiment);
  if (route.indexOf("#/role/") === 0) return viewRole(route.slice(7));
  return route.indexOf("#/work/") === 0 ? viewCase(route.slice(7)) : viewMissing();
}

/* Where the visitor was in each history entry, and in each section: Back
   returns to the first, and a section reached again without an entry of its
   own falls back to the second. */
var entryNow = null, routeNow = null, entryY = {}, routeY = {};
function rememberScroll() {
  if (entryNow) entryY[entryNow] = window.scrollY;
  if (routeNow) routeY[routeNow] = window.scrollY;
}
/* moves on to this address; the scroll to go back to, or null on a new visit */
function enter(route) {
  rememberScroll();
  var entry = history.state && history.state.agPortfolioEntry;
  var returning = !!entry && entry !== entryNow;
  // Re-entering the same fragment can clear browser state without a reload.
  if (!entry && routeNow && routeNow !== route && ["#/", "#/work", "#/experience"].indexOf(route) >= 0 && routeY[route] != null) returning = true;
  if (!entry) {
    entry = Date.now().toString(36) + Math.random().toString(36).slice(2);
    try { history.replaceState(Object.assign({}, history.state || {}, { agPortfolioEntry: entry }), ""); } catch (e) { /* history may be restricted */ }
  }
  entryNow = entry;
  routeNow = route;
  return returning ? (entryY[entry] != null ? entryY[entry] : routeY[route] || 0) : null;
}

/* one h1 a page, that can take the focus and name the tab */
function headPage(view, route) {
  if (!view.querySelector("h1")) {
    var first = view.querySelector("h2");
    if (first) first.outerHTML = first.outerHTML.replace(/h2/g, "h1");
  }
  var heading = view.querySelector("h1"), work = route.indexOf("#/work/") === 0 ? byWork(route.slice(7)) : null;
  if (heading) heading.setAttribute("tabindex", "-1");
  levelHeadings(view);
  document.title = (route === "#/" ? "AI Product Manager" : (work ? work.org + " - " : "") + (heading ? heading.textContent : "Portfolio")) + " - Avinash Garudapalli";
  return heading;
}

/* The sections are shared, so a page can go from its h1 straight to an h3:
   a screen reader hears the levels without the gap. The tags, and so the
   look, stay. */
function levelHeadings(view) {
  var before = 0, skipped = 0;
  Array.prototype.forEach.call(view.querySelectorAll("h1, h2, h3, h4, h5"), function (h) {
    var own = +h.tagName.charAt(1);
    if (own <= 2) skipped = 0;
    if (own - skipped > before + 1) skipped = own - before - 1;
    before = own - skipped;
    if (skipped) h.setAttribute("aria-level", before);
  });
}

/* The enter transition of a content page. The home page is left out: it is
   what the visitor sees first, and shows at once. */
var enterTimer = null;
function enterTransition(view, isHome) {
  view.classList.remove("route-in");
  if (isHome || reduceMotion) return;
  Array.prototype.filter.call(view.children, function (n) { return n.tagName === "SECTION"; })
    .forEach(function (section, i) { section.style.setProperty("--s", i); });
  void view.offsetWidth; // restart the animation on a repeat navigation
  view.classList.add("route-in");
  /* The class has to come off once the animation has run.
     routeIn uses fill-mode both, which retains its final keyframe - and
     `transform: none` retained is a computed matrix(1,0,0,1,0,0), not
     `none`. Any transform makes an element a containing block for
     position: fixed, which is how ScrollTrigger pins, so leaving this on
     silently broke every pinned section on every content route. The
     timeout covers the 200ms animation plus its capped 120ms stagger. */
  clearTimeout(enterTimer);
  enterTimer = setTimeout(function () {
    view.classList.remove("route-in");
    if (hasGsap()) window.ScrollTrigger.refresh();
  }, 420);
}

function render(page) {
  var route = window.location.hash || "#/", isHome = route === "#/", view = el("view");
  page.leaving();
  var backTo = enter(route);

  adoptGsap();
  view.innerHTML = sectionHtml(page, route);
  page.drawn(route);
  var heading = headPage(view, route);
  // Every section is a scroll scene, whichever view produced it.
  Array.prototype.forEach.call(view.querySelectorAll("section"), function (sec) { sec.setAttribute("data-scene", ""); });
  // A route change should land at the top instantly. Without an explicit
  // auto behaviour the page inherits scroll-behavior: smooth and animates
  // the jump, which reads as lag when switching pages.
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  closeTransient();

  // each of these binds its part of the page where the section has one
  bindStoryVideo();
  bindMap();
  bindLab();
  bindRoad();
  preparePageLinks();
  motionRoute();
  countUp();
  page.shown(route);

  requestAnimationFrame(function () {
    if (backTo != null) { page.scrollTo(backTo); settleAt(backTo); }
    if (!page.landed(route, backTo != null) && heading && (!isHome || backTo > 0)) heading.focus({ preventScroll: true });
  });
  enterTransition(view, isHome);
}

function skipToContent() {
  window.scrollTo({ top: 0, behavior: "instant" });
  settleAt(0);
  var heading = el("view").querySelector("h1");
  if (heading) heading.focus({ preventScroll: true });
}

export function startRouter(page) {
  try { history.scrollRestoration = "manual"; } catch (e) { /* local memory still works */ }
  window.addEventListener("scroll", rememberScroll, { passive: true });
  window.addEventListener("hashchange", function () { render(page); });
  el("skipContent").addEventListener("click", function (e) { e.preventDefault(); skipToContent(); });
  el("view").addEventListener("toggle", function (e) {
    if (e.target.tagName !== "DETAILS") return;
    if (e.target.open) Array.prototype.forEach.call(e.target.querySelectorAll(".rv"), function (n) { n.classList.add("in"); });
    refreshLayout();
  }, true);
  render(page);
}
