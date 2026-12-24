import Lenis from "lenis";
import Snap from "lenis/snap";
import { GLIDE } from "./journey.mjs";

/* Smooth scroll along the keyboard: Lenis eases the wheel and the trackpad,
   and its snap settles on the nearest stop once the visitor stops, so the
   camera glides instead of jumping (both MIT, darkroom.engineering). Loaded
   with the 3D scene; the pages opened over the board scroll natively.

   gesture(kind, value) hears every wheel turn and swipe before Lenis would
   scroll for it: "wheel" with its delta, "down" and "up" with the finger's
   y, or null. */
var ease = function (t) { return 1 - Math.pow(1 - t, 4); };

export function startGlide(gesture) {
  var lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.85, touchMultiplier: 1, smoothWheel: true, virtualScroll: hear });
  var snap = new Snap(lenis, { type: "mandatory", debounce: 150, duration: 1.05, easing: ease });
  var offs = [], fingerDown = false;

  /* false keeps Lenis from scrolling on its own */
  function hear(data) {
    var e = data.event;
    if (e.ctrlKey) return true;
    // a page element that scrolls on its own (the key card) keeps the wheel
    var path = e.composedPath ? e.composedPath() : [];
    if (path.some(function (n) { return n.hasAttribute && n.hasAttribute("data-lenis-prevent"); })) return true;
    if (e.type === "wheel") {
      if (e.cancelable) e.preventDefault();
      gesture("wheel", data.deltaY);
    } else if (e.type === "touchstart") {
      fingerDown = !!e.touches && e.touches.length === 1;
      gesture("down", fingerDown ? e.touches[0].clientY : null);
    } else if (e.type === "touchmove") {
      // the page itself does not move under the finger; the swipe is a step
      if (fingerDown && e.cancelable) e.preventDefault();
    } else if (e.type === "touchend" || e.type === "touchcancel") {
      var lifted = e.type === "touchend" && e.changedTouches && e.changedTouches[0];
      fingerDown = false;
      gesture("up", lifted ? lifted.clientY : null);
    }
    return false;
  }

  return {
    to: function (y) { lenis.scrollTo(y, { duration: GLIDE, easing: ease }); },
    // through Lenis, so its own position is not left behind
    jump: function (y) { lenis.scrollTo(y, { immediate: true, force: true }); },
    /* the runway was laid out again: snap to these places */
    stops: function (ys) {
      lenis.resize();
      offs.forEach(function (off) { off(); });
      offs = ys.map(function (y) { return snap.add(y); });
    },
    stop: function () { snap.destroy(); lenis.destroy(); }
  };
}
