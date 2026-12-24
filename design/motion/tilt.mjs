import { reduceMotion } from "../core/dom.mjs";
import { hasGsap } from "./gsap.mjs";

/* ---------- pointer-tracked tilt ---------- */

export function bindTilt() {
  if (reduceMotion) return;
  Array.prototype.forEach.call(document.querySelectorAll(".tilt"), function (node) {
    // quickTo keeps one reusable tween per axis instead of writing a new
    // transform string on every pointermove. A pointer fires far faster than
    // the display refreshes, so the old version recomputed and restyled
    // several times per frame for one painted result; this interpolates
    // toward the latest value on GSAP's ticker, once per frame.
    var rx = null, ry = null;
    if (hasGsap()) {
      rx = window.gsap.quickTo(node, "rotationX", { duration: 0.3, ease: "power3.out" });
      ry = window.gsap.quickTo(node, "rotationY", { duration: 0.3, ease: "power3.out" });
      window.gsap.set(node, { transformPerspective: 1100 });
    }

    node.addEventListener("pointermove", function (ev) {
      if (ev.pointerType === "touch") return;
      var r = node.getBoundingClientRect();
      var dx = (ev.clientX - r.left) / r.width - 0.5;
      var dy = (ev.clientY - r.top) / r.height - 0.5;
      if (rx) { rx(-dy * 2.4); ry(dx * 3.2); return; }
      node.classList.add("tracking");
      node.style.transform =
        "perspective(1100px) rotateX(" + (-dy * 2.4).toFixed(2) + "deg) rotateY(" + (dx * 3.2).toFixed(2) + "deg)";
    });
    node.addEventListener("pointerleave", function () {
      if (rx) { rx(0); ry(0); return; }
      node.classList.remove("tracking");
      node.style.transform = "";
    });
  });
}
