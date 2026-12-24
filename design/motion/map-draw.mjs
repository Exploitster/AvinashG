import { el, reduceMotion } from "../core/dom.mjs";
import { hasGsap } from "./gsap.mjs";

/* ---------- map: draw the links in ---------- */

export function setupMapDraw() {
  var svg = el("sysWires");
  var shell = el("sysmap");
  if (!svg || !shell) return;

  var wires = svg.querySelectorAll(".wire");
  if (!wires.length) return;

  Array.prototype.forEach.call(wires, function (l, i) {
    var len = 640;
    try { len = Math.ceil(l.getTotalLength()); } catch (e) { /* not measurable yet */ }
    l.style.setProperty("--len", len);
    l.style.setProperty("--d", i);
  });

  if (reduceMotion) { svg.classList.add("drawn"); return; }

  if (hasGsap()) {
    // One timeline for the whole diagram rather than per-wire CSS delays.
    // The stagger is a single number here instead of a --d custom property
    // written from JS and read back in a calc(), and it recomputes on
    // resize with everything else ScrollTrigger owns.
    window.ScrollTrigger.getAll().forEach(function (st) {
      if (st.vars && st.vars.id === "map") st.kill();
    });
    window.gsap.set(wires, { strokeDasharray: function (i, t) { return t.style.getPropertyValue("--len") || 600; } });
    window.gsap.fromTo(wires,
      { strokeDashoffset: function (i, t) { return t.style.getPropertyValue("--len") || 600; } },
      {
        strokeDashoffset: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.04,
        overwrite: "auto",
        scrollTrigger: { id: "map", trigger: shell, start: "top 85%", once: true },
        onStart: function () { svg.classList.add("drawn"); }
      });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      svg.classList.add("drawn");
      io.disconnect();
    });
  }, { threshold: 0.15 });
  io.observe(shell);
}
