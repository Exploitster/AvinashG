import { el, reduceMotion } from "../core/dom.mjs";
import { copyEmail } from "./copy-email.mjs";

document.addEventListener("click", function (event) {
  if (!event.target.closest) return;
  var copy = event.target.closest("[data-copy-email]");
  if (copy) { copyEmail(copy); return; }
  var jump = event.target.closest("[data-jump]");
  if (!jump) return;
  var row = el(jump.getAttribute("data-jump"));
  if (!row) return;
  row.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  row.classList.remove("landed");
  void row.offsetWidth;
  row.classList.add("landed");
  if (!row.hasAttribute("tabindex")) row.setAttribute("tabindex", "-1");
  row.focus({ preventScroll: true });
});

/* the route draws itself the first time it comes into view */
function watchRoute() {
  var route = el("route");
  if (!route || !("IntersectionObserver" in window)) return;
  var seen = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    route.classList.add("draw");
    seen.disconnect();
  }, { threshold: .3 });
  seen.observe(route);
}
window.addEventListener("hashchange", function () { setTimeout(watchRoute, 60); });
setTimeout(watchRoute, 60);
