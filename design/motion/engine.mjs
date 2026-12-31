import { el, reduceMotion } from "../core/dom.mjs";
import { setupReveals } from "./reveals.mjs";
import { hasGsap } from "./gsap.mjs";
import { setupHScroll } from "./trip-track.mjs";
import { setupMapDraw } from "./map-draw.mjs";
import { bindTilt } from "./tilt.mjs";

/* The motion engine: one damped rAF loop that drives the progress rail, and
   the page's motion bound afresh on every route. Scroll position is smoothed
   rather than read raw, which is what makes the rail feel continuous. */
var M = { sy: 0, docH: 1, started: false };

export function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

/* Read layout together. Anything else that caches geometry adds itself with
   onMeasure, so it is read in the same pass. */
var measurers = [];
export function onMeasure(fn) { measurers.push(fn); }
function measure() { M.docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1); }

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

  if (!settled) wake();
}

/* A page was drawn: bind its motion. */
export function motionRoute() {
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
