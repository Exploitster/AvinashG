import { el, reduceMotion } from "../core/dom.mjs";
import { hasGsap } from "./gsap.mjs";

/* Pinned horizontal scroll.

   The section sticks to the viewport and vertical scroll drives the track
   sideways, so a single downward gesture walks along the work. The scroll
   distance is the track's own overflow - pin for exactly as far as there is
   track to move, never a fixed number, or the section either releases with
   cards still off-screen or holds the visitor on a finished track.

   scrub is right here where it was wrong for the desk intro: this IS a
   scrubbed position rather than a played sequence, and the small uniform
   lag reads as weight on a heavy track instead of as lag.

   invalidateOnRefresh re-measures on resize; the track width depends on
   clamp()-sized cards, so a baked-in distance goes wrong the moment the
   window changes. */
var pins = {};
var narrowScreen = window.matchMedia("(max-width: 760px)");

/* Pins a viewport and scrubs its track sideways as the page scrolls down.
   onFrame runs on every tween update (including scrub smoothing), so
   anything tied to the track's position moves in step with it. */
function pinTrack(id, trackSel, onFrame, pace) {
  if (pins[id]) { pins[id].kill(); pins[id] = null; }
  var vp = el(id);
  if (!vp) return;
  var track = vp.querySelector(trackSel);
  if (!track) return;

  // A phone reads the road top to bottom, with nothing pinned: sideways
  // travel driven by a thumb swiping down reads as the page misbehaving.
  vp.classList.toggle("stacked", narrowScreen.matches);
  if (narrowScreen.matches) {
    if (hasGsap()) window.gsap.set([track].concat(Array.prototype.slice.call(track.querySelectorAll("img"))), { clearProps: "transform" });
    vp.classList.remove("no-pin");
    return;
  }

  // No GSAP, or reduced motion: leave it as a plain swipeable row. Every
  // card is still reachable, it simply does not pin.
  if (!hasGsap() || reduceMotion) { vp.classList.add("no-pin"); return; }
  vp.classList.remove("no-pin");

  var distance = function () {
    return Math.max(0, track.scrollWidth - vp.clientWidth);
  };
  // A track that already fits has nothing to scrub; pinning it would hold
  // the visitor in place for no reason.
  if (distance() <= 0) return;

  var tween = window.gsap.to(track, {
    x: function () { return -distance(); },
    ease: "none",
    onUpdate: onFrame ? function () { onFrame(vp, track, this.progress()); } : null,
    scrollTrigger: {
      id: id,
      trigger: vp,
      start: "top top",
      // pace > 1 asks for more scrolling per pixel of sideways travel
      end: function () { return "+=" + Math.round(distance() * (pace || 1)); },
      pin: true,
      anticipatePin: 1,
      scrub: 0.7,
      invalidateOnRefresh: true
    }
  });
  pins[id] = tween.scrollTrigger;
  if (onFrame) onFrame(vp, track, 0);
}

/* The trip's depth: each photo drifts against its card as the card crosses
   the screen, the progress bar fills, and the label names the place
   nearest the middle. Reads layout once per frame, writes only transforms. */
function tripFrame(vp, track, progress) {
  var mid = vp.clientWidth / 2, x = window.gsap.getProperty(track, "x"), best = 1e9, here = null;
  Array.prototype.forEach.call(track.children, function (panel) {
    var c = panel.offsetLeft + panel.offsetWidth / 2 + x - mid;
    if (panel.hasAttribute("data-place") && Math.abs(c) < best) { best = Math.abs(c); here = panel.getAttribute("data-place"); }
    var img = panel.querySelector(".jr-photo img");
    if (img) img.style.transform = "translate3d(" + (Math.max(-1, Math.min(1, c / vp.clientWidth)) * -7).toFixed(2) + "%,0,0)";
  });
  vp.querySelector(".jr-fill").style.transform = "scaleX(" + progress.toFixed(4) + ")";
  var now = vp.querySelector(".jr-now");
  if (here && now.textContent !== here) now.textContent = here;
}

export function setupHScroll() {
  pinTrack("tripStory", ".jr-track", tripFrame, 0.85);
}
function relayTrip() { if (el("tripStory")) { setupHScroll(); if (hasGsap()) window.ScrollTrigger.refresh(); } }
if (narrowScreen.addEventListener) narrowScreen.addEventListener("change", relayTrip);
else if (narrowScreen.addListener) narrowScreen.addListener(relayTrip);

/* past the whole road in one press */
document.addEventListener("click", function (event) {
  if (!(event.target.closest && event.target.closest(".jr-skip"))) return;
  var vp = el("tripStory"), pin = pins.tripStory;
  var y = pin ? pin.end + window.innerHeight : vp.getBoundingClientRect().bottom + window.scrollY;
  window.scrollTo({ top: y, behavior: pin || reduceMotion ? "auto" : "smooth" });
});
