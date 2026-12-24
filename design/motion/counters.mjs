import { reduceMotion } from "../core/dom.mjs";
import { hasGsap } from "./gsap.mjs";

var countIO = null;

function runCount(n) {
  var m = n.textContent.trim().match(/^(\d+)(.*)$/);
  if (!m) return;
  var target = parseInt(m[1], 10);
  var suffix = m[2];
  if (target < 2) return;

  if (!hasGsap()) {
    // Same curve by hand: quartic ease-out over 900ms.
    var start = performance.now();
    var dur = 900;
    n.textContent = "0" + suffix;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      n.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else n.textContent = target + suffix;
    })(start);
    return;
  }

  // power4.out is the same quartic ease-out the hand-rolled version used,
  // so the number climbs identically; what changes is that GSAP's single
  // ticker drives it instead of a private rAF loop per figure. On a page
  // with several metrics in view that was several loops competing.
  var proxy = { v: 0 };
  n.textContent = "0" + suffix;
  window.gsap.to(proxy, {
    v: target,
    duration: 0.9,
    ease: "power4.out",
    overwrite: "auto",
    onUpdate: function () { n.textContent = Math.round(proxy.v) + suffix; },
    onComplete: function () { n.textContent = target + suffix; }
  });
}

export function countUp() {
  if (reduceMotion) return;
  if (countIO) countIO.disconnect();

  var nodes = document.querySelectorAll(".ro .v");
  countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      runCount(en.target);
      en.target.closest(".ro").classList.add("hot");
      countIO.unobserve(en.target);
    });
  }, { threshold: 0.55 });

  Array.prototype.forEach.call(nodes, function (n) { countIO.observe(n); });
}
