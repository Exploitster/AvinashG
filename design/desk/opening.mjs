import { el, reduceMotion } from "../core/dom.mjs";
import { useOpening, clamp01, wake, refreshLayout, settleAt } from "../motion/engine.mjs";
import { hasGsap } from "../motion/gsap.mjs";

/* The desk's opening, the engine's "opening" seam filled in: the homepage
   starts as a drawn desk at night, and scrolling zooms into its monitor
   until the page is simply behind it.

   The scroll runway is the spacer, so progress and the spacer end together:
   at p = 1 the content sits exactly where normal document flow puts it and
   the transform is dropped with nothing moving. */
var view = el("view"), stage = el("stage"), spacer = el("spacer"), actions = document.querySelector(".intro-actions");
var progress = null;       // how far the opening has played, 0 to 1; null before its first frame
var target = 0;            // where the scroll says it should be
var drawn = 0;             // what was last on screen of it; 1 once the page is released
var needsLanding = true;   // a flick may still have to be brought back to the hero
var touching = false, touched = false;
var trigger = null;        // the ScrollTrigger behind it, when GSAP is there

function live() { return stage.classList.contains("live"); }
function span() { return Math.max(1, spacer.offsetHeight); }
/* True while the overview is still being shown as a preview on the monitor. */
function holding() { return !reduceMotion && live() && window.scrollY < span(); }

/* Scroll sets a target; the opening plays towards it at its own pace. Bound
   rigidly to the scroll, a hard flick advanced it by a third per frame and
   the whole sequence rendered in three frames: it existed but was never
   seen. Small deltas stay under the cap and so track the finger exactly;
   only a flick is paced. The page keeps scrolling underneath, so this is
   not scroll-hijacking.
   The snap is wider than the threshold the loop stops on (0.0015), so the
   last fraction always lands inside a frame that is still running. */
function follow(ms) {
  if (progress == null) progress = target;
  var gap = target - progress;
  var frames = Math.min(3, Math.max(0.25, (ms || 16.67) / 16.67));
  var cap = frames / 28;
  var step = Math.max(-cap, Math.min(cap, gap * (1 - Math.pow(0.74, frames))));
  progress += Math.abs(gap) < 0.004 ? gap : step;
  draw(clamp01(progress));
}

/* With GSAP the target comes from ScrollTrigger, which re-measures the
   runway on resize, and the pace from its ticker. Without it, the engine's
   own frames do both. */
function tick(time, ms) { follow(ms); }
function setTrigger(on) {
  if (trigger) {
    trigger.kill();
    trigger = null;
    window.gsap.ticker.remove(tick);
  }
  if (!on || reduceMotion || !hasGsap()) return;
  window.ScrollTrigger.config({ ignoreMobileResize: true });
  function read(self) { target = self.progress; }
  trigger = window.ScrollTrigger.create({ id: "intro", trigger: document.documentElement, start: 0, end: span, invalidateOnRefresh: true, onUpdate: read, onRefresh: read });
  target = trigger.progress || 0;
  if (progress == null) progress = target;
  window.gsap.ticker.add(tick);
  draw(clamp01(progress));
}
var lastFrame = 0;
function frame(scrollY) {
  if (reduceMotion) return;
  if (!live()) { release(); return; }
  if (trigger) return;
  var now = performance.now(), ms = lastFrame ? now - lastFrame : 16.67;
  lastFrame = now;
  target = clamp01(scrollY / span());
  follow(ms);
}
function busy() {
  return !trigger && live() && !reduceMotion && Math.abs(clamp01(window.scrollY / span()) - (progress || 0)) > 0.0015;
}
function release() { view.style.translate = ""; drawn = 1; }

/* A fast flick can spend the runway before the paced zoom finishes. Keep the
   hero at its starting position while the desk dissolves, then discard only
   that overshoot. Later scrolling remains unrestricted. */
function land(p) {
  var end = span(), over = Math.max(0, window.scrollY - end);
  view.style.translate = over ? "0 " + over + "px" : "";
  if (p < 0.96 || touching) return;
  needsLanding = false;
  view.style.translate = "";
  if (over > 0) {
    // Native touch inertia can outlive touchend and another scrollTo.
    // Briefly disable vertical scrolling to cancel only that old fling.
    var root = document.documentElement, was = root.style.overflowY;
    if (touched) root.style.overflowY = "hidden";
    window.scrollTo({ top: end, behavior: "instant" });
    settleAt(end);
    if (touched) {
      var free = function () {
        clearTimeout(held);
        window.removeEventListener("touchstart", free);
        // momentum already in flight can land a few pixels past the hero
        if (!touching && Math.abs(window.scrollY - end) > 1) window.scrollTo({ top: end, behavior: "instant" });
        root.style.overflowY = was;
        refreshLayout();
      };
      var held = setTimeout(free, 300);
      window.addEventListener("touchstart", free, { passive: true });
    }
  }
  refreshLayout();
}

function layer(id, ty, s) {
  el(id).setAttribute("transform", "translate(600 " + (350 + ty).toFixed(1) + ") scale(" + s.toFixed(4) + ") translate(-600 -350)");
}
/* The picture at p, wherever progress came from. */
function draw(p) {
  if (reduceMotion) return;
  if (!live()) { release(); return; }
  if (needsLanding) land(p);

  // A slow push toward the desk, so the monitor grows as it is approached.
  var e = p * p * (3 - 2 * p);
  el("stageInner").style.transform = "scale(" + (1 + e * 0.52).toFixed(4) + ")";
  layer("layFore", e * 120, 1 + e * 0.30);
  layer("layDesk", e * 62, 1 + e * 0.16);
  layer("layMid", e * 6, 1 + e * 0.04);
  layer("layBack", e * -22, 1 - e * 0.03);

  // Then the desk dissolves and the real page is simply behind it. It is
  // hidden on its opacity, not on p reaching the very end: visibility is what
  // takes the drawn screen out of the accessibility tree and the tab order.
  var opacity = p < 0.62 ? 1 : clamp01(1 - (p - 0.62) / 0.34);
  stage.style.opacity = opacity.toFixed(3);
  stage.style.visibility = opacity === 0 ? "hidden" : "visible";
  drawn = p;

  el("topbar").style.opacity = clamp01((p - 0.55) / 0.3).toFixed(3);
  // Both first-screen buttons leave together, and once faded they stop
  // taking taps and focus instead of hovering invisibly over the page.
  var showing = clamp01(1 - p * 2.6);
  actions.style.opacity = showing.toFixed(3);
  actions.style.visibility = showing < 0.02 ? "hidden" : "visible";
  actions.style.pointerEvents = showing < 0.5 ? "none" : "";
}

function route(isHome, backTo) {
  stage.classList.toggle("live", isHome);
  spacer.classList.toggle("on", isHome);
  var plays = isHome && !reduceMotion;
  stage.style.opacity = plays ? "1" : "";
  if (plays) stage.style.visibility = "visible";
  el("stageInner").style.transform = plays ? "scale(1)" : "";
  el("topbar").style.opacity = plays ? "0" : "";
  if (plays) settleAt(0);
  else release();
  needsLanding = isHome && backTo < span();
  setTrigger(isHome);
}

export function skipToContent() {
  needsLanding = false;
  view.style.translate = "";
  var top = reduceMotion ? view.getBoundingClientRect().top + window.scrollY - el("topbar").offsetHeight : Math.round(span());
  if ((window.location.hash || "#/") !== "#/") top = 0;
  window.scrollTo({ top: top, behavior: "instant" });
  if (!reduceMotion) { target = progress = 1; draw(1); }
  settleAt(top);
  var heading = view.querySelector("h1");
  if (heading) heading.focus({ preventScroll: true });
}

/* Reaching for anything while the page is still a preview lands the opening
   instead. The first press is spent settling: the targets under it are a
   fraction of their real size and still moving, so acting on it would mean
   hitting whatever happened to be under the finger mid-flight. */
function press(e) {
  if (e.pointerType === "touch" && e.type === "pointerdown") return; // a swipe is scrolling, not a skip
  if (!holding() || drawn > 0.82) return;
  e.preventDefault();
  e.stopPropagation();
  skipToContent();
}
view.addEventListener("pointerdown", press, true);
view.addEventListener("click", press, true);
window.addEventListener("touchstart", function () { touching = touched = true; }, { passive: true });
function lift(e) { touching = e.touches.length > 0; wake(); }
window.addEventListener("touchend", lift, { passive: true });
window.addEventListener("touchcancel", lift, { passive: true });
// One tap clears the whole opening rather than dropping the visitor partway
// through it, still holding a preview they cannot use yet.
el("scrollCue").addEventListener("click", skipToContent);

/* On a phone the full desk is too small to read, so frame the monitor. */
var width = 0;
function fit() {
  // a phone's browser bars change the height during a scroll: keep the framing
  if (window.innerWidth === width && width <= 780) return;
  width = window.innerWidth;
  document.querySelector(".scene").setAttribute("viewBox", width <= 560 ? "300 96 600 470" : width <= 860 ? "170 80 860 560" : "0 0 1200 700");
  requestAnimationFrame(function () {
    var top = el("scrArea").getBoundingClientRect().top - stage.getBoundingClientRect().top - actions.offsetHeight - 24;
    actions.style.top = Math.max(16, top) + "px";
  });
}
window.addEventListener("resize", fit);
fit();

if (reduceMotion) document.body.classList.add("static-intro");
useOpening({ span: span, holding: holding, frame: frame, busy: busy, route: route, skip: skipToContent });
