import { el, reduceMotion } from "../core/dom.mjs";
import { setupReveals } from "./reveals.mjs";
import { hasGsap } from "./gsap.mjs";
import { setupHScroll } from "./trip-track.mjs";
import { setupMapDraw } from "./map-draw.mjs";
import { bindTilt } from "./tilt.mjs";

/* The motion engine: one damped rAF loop that drives the page's opening (if
   it has one), the parallax and the progress rail. Scroll position is
   smoothed rather than read raw, which is what makes the whole thing feel
   continuous instead of stepped. */
var M = {
  sy: 0,
  vh: window.innerHeight,
  docH: 1,
  layers: [],
  scenes: [],
  started: false
};

/* The seam in front of the content. Most pages open straight on it; a page
   with an opening of its own (desk/opening.mjs) hands it over with
   useOpening(). span: how many pixels of scroll the opening takes. holding:
   the content is still only a preview, so nothing in it may move. frame:
   called on every frame with the scroll. busy: it is still playing, so the
   loop must go on. route: a page was drawn, whether it is the opening's, and
   the scroll it will go back to. skip: straight to the content. */
export var opening = {
  span: function () { return 0; },
  holding: function () { return false; },
  frame: function () {},
  busy: function () { return false; },
  route: function () {},
  skip: function () {
    window.scrollTo({ top: 0, behavior: "instant" });
    settleAt(0);
    var heading = el("view").querySelector("h1");
    if (heading) heading.focus({ preventScroll: true });
  }
};
export function useOpening(own) { opening = own; }

export function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

/* Read layout together. Anything else that caches geometry adds itself with
   onMeasure, so it is read in the same pass. */
var measurers = [];
export function onMeasure(fn) { measurers.push(fn); }
function measure() {
  M.vh = window.innerHeight;
  M.docH = Math.max(document.documentElement.scrollHeight - M.vh, 1);

  M.layers.forEach(function (p) {
    var r = p.el.getBoundingClientRect();
    p.top = r.top + window.scrollY;
    p.h = r.height;
  });

  M.scenes = calm() ? [] : Array.prototype.map.call(document.querySelectorAll("[data-scene]"), function (el) {
    var r = el.getBoundingClientRect();
    // Cache the moving parts once per measure, with the rate each moves at.
    // Querying these per frame would put a selector match back in the hot
    // path, which is what this change exists to remove.
    var movers = [];
    function add(sel, rate, vary) {
      Array.prototype.forEach.call(el.querySelectorAll(sel), function (n, i) {
        /* Siblings get slightly different rates so a row of cards does not
           travel as one slab. The spread is deliberately small - the point
           is that the group has depth, not that the items disagree. */
        var r = vary ? rate * (1 + ((i % 3) - 1) * 0.28) : rate;
        movers.push({ el: n, rate: r, last: "" });
      });
    }
    /* Every element that can move without costing layout does. These are all
       transform-only writes on a handful of cached nodes - the property is
       composited, so the cost is the same whether five elements move or
       fifty, and none of them can trigger a reflow the way the old
       letter-spacing rule did. */
    add(".sec-head", -30);
    add(".readouts, .doors, .beyond-grid", 18);
    add(".story-block > div", -14);
    add(".xp-when", -20);
    // content blocks, each at its own rate so the page has layers
    add(".lede", -11);
    add(".ro", 13, true);
    add(".live-card", 15, true);
    add(".xp-row", 9, true);
    /* Joined grids (hairline cells on a rule-coloured background) move as
       one piece: cells travelling at different rates split the borders. */
    add(".rel, .contact-grid", 12);
    add(".plate", 17);
    add(".sec-head .idx", -38); // was a letter-spacing tween; now it travels
    return { el: el, top: r.top + window.scrollY, h: r.height, movers: movers };
  });
}

/* a page that keeps its layout still while it scrolls */
function calm() { return document.body.hasAttribute("data-calm"); }

function collectLayers() {
  M.layers = [];
  if (reduceMotion || calm()) return;
  Array.prototype.forEach.call(document.querySelectorAll("[data-par]"), function (node) {
    node.classList.add("par");
    M.layers.push({ el: node, speed: parseFloat(node.getAttribute("data-par")) || 0.08 });
  });
}

/* The loop runs only while something is actually moving. It used to schedule
   itself forever, so a stationary page still woke the compositor 60 times a
   second for identical writes. Scroll, resize and route changes restart it. */
export function wake() {
  if (M.raf == null) M.raf = requestAnimationFrame(frame);
}

function frame() {
  M.raf = null;
  var target = window.scrollY;
  M.sy += (target - M.sy) * (reduceMotion ? 1 : 0.13);
  var settled = Math.abs(target - M.sy) < 0.06;
  if (settled) M.sy = target;
  var sy = M.sy;

  var rail = el("rail");
  if (rail) rail.style.transform = "scaleX(" + (sy / M.docH).toFixed(4) + ")";

  // The opening tracks the raw scroll rather than the damped value: it is
  // pinned under the finger, and lag there reads as the animation sticking.
  opening.frame(target);

  // While the page is a preview on the monitor it must hold still. Driving
  // its scenes and parallax from the live scroll animated the *contents* of
  // the screen as the runway advanced, which looked like the picture inside
  // the monitor scrolling. Freezing them at the scroll position the intro
  // lands on means the preview shows exactly the page you arrive at.
  var csy = opening.holding() ? opening.span() : sy;

  // Every section publishes its own 0..1 scroll progress, so each one can
  // carry motion of its own rather than sharing one global parallax.
  for (var si = 0; si < M.scenes.length; si++) {
    var sc = M.scenes[si];
    if (sc.top - csy > M.vh * 1.4 || sc.top + sc.h - csy < -M.vh * 0.4) continue;
    var prog = (csy + M.vh - sc.top) / (sc.h + M.vh);
    prog = prog < 0 ? 0 : prog > 1 ? 1 : prog;
    var off = prog - 0.5;
    for (var mi = 0; mi < sc.movers.length; mi++) {
      var mv = sc.movers[mi];
      if (!mv.rate) continue;   // registered for clarity, moves on its own
      /* The independent `translate` property, not `transform`.
         Ten of the fourteen elements this loop moves are also GSAP reveal
         targets, and GSAP writes `transform`. Two writers on one property,
         sixty times a second, overwrite each other frame by frame - which
         is exactly the flicker the user reported. `translate`, `rotate` and
         `scale` are separate properties that compose with `transform`
         rather than replacing it, so the reveal and the parallax can both
         run on the same element without either clobbering the other. */
      var t = "0 " + (off * mv.rate).toFixed(2) + "px";
      // Skip the write when the value has not changed: an identical style
      // assignment still invalidates.
      if (mv.last !== t) { mv.el.style.translate = t; mv.last = t; }
    }
  }

  // layered parallax across sections
  var center = csy + M.vh / 2;
  for (var i = 0; i < M.layers.length; i++) {
    var p = M.layers[i];
    var rel = (center - (p.top + p.h / 2)) / M.vh;
    if (rel < -1.8 || rel > 1.8) continue;
    var shift = "translate3d(0," + (rel * p.speed * 100).toFixed(2) + "px,0)";
    if (p.last !== shift) { p.el.style.transform = shift; p.last = shift; }
  }

  if (!settled || opening.busy()) wake();
}

/* A page was drawn: bind its motion. */
export function motionRoute(isHome, backTo) {
  opening.route(isHome, backTo);
  collectLayers();
  setupReveals();
  setupMapDraw();
  bindTilt();
  setupHScroll();
  requestAnimationFrame(function () { measure(); });

  if (!M.started) {
    M.started = true;
    // Passive: the listener only wakes the loop, it never blocks the scroll.
    window.addEventListener("scroll", wake, { passive: true });
  }
  wake();
}

/* The scroll was moved by the page, not the visitor: start from there
   instead of gliding to it. */
export function settleAt(y) {
  M.sy = y;
  wake();
}

function remeasure() {
  measure();
  measurers.forEach(function (fn) { fn(); });
  wake();
}

export function refreshLayout() {
  requestAnimationFrame(function () {
    measure();
    if (hasGsap()) window.ScrollTrigger.refresh();
    wake();
  });
}

/* Once, at start: reveals are opt-in, so the page renders fully without
   them. */
export function startMotion() {
  if (!reduceMotion) document.body.classList.add("anim");
  // the width is read once the page has settled: asked for now, it would
  // make the browser lay out a page that is about to be drawn over
  var timer = null, width = 0;
  function settled() { width = window.innerWidth; remeasure(); }
  window.addEventListener("resize", function () {
    // a phone's browser bars change the height during a scroll: not a new layout
    if (window.innerWidth === width && window.innerWidth <= 780) return;
    width = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(remeasure, 140);
  });
  // late assets change geometry, so re-measure once settled
  if (document.readyState === "complete") setTimeout(settled, 60);
  else window.addEventListener("load", function () { setTimeout(settled, 60); });
}
