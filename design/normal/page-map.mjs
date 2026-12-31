import { esc, el, reduceMotion } from "../core/dom.mjs";
import { opening } from "../motion/engine.mjs";

/* The page map. One entry per section of a long page: dots with names on a
   wide screen, a "you are here" pill on a narrow one. */
var pageMap = [], mapAt = -1, mapFrame = 0, mapRail = null, mapPill = null, mapList = null;
function sectionName(node, i) {
  if (node.id === "siteFooter") return "Rate and contact";
  if (node.classList.contains("hero")) return "Top";
  if (node.classList.contains("ask")) return "Ask";
  if (node.classList.contains("route-band")) return "The route";
  if (node.querySelector(".bento")) return "Outcomes";
  var head = node.querySelector(".sec-head .idx") || node.querySelector("h1, h2, h3");
  if (!head) return i ? "" : "Top";
  var name = (head.getAttribute("aria-label") || head.textContent).trim();
  if (name === "Lately") return "The trip";
  if (/^contact$/i.test(name)) return "Contact";
  return name.charAt(0).toUpperCase() + name.slice(1);
}
export function mapListOpen() { return !!mapList; }
export function closeMapList(refocus) {
  if (!mapList) return;
  mapList.remove();
  mapList = null;
  mapPill.setAttribute("aria-expanded", "false");
  if (refocus) mapPill.focus();
}
function goSection(i) {
  var s = pageMap[i];
  if (!s) return;
  closeMapList();
  var y = i === 0 ? opening.span()
    : s.node.getBoundingClientRect().top + window.scrollY - (el("topbar").offsetHeight - 2);
  window.scrollTo({ top: y, behavior: reduceMotion || Math.abs(y - window.scrollY) > window.innerHeight * 4 ? "auto" : "smooth" });
  var head = s.node.querySelector("h1, h2, h3");
  if (head) { head.setAttribute("tabindex", "-1"); head.focus({ preventScroll: true }); }
}
export function buildMapUi() {
  [mapRail, mapPill].forEach(function (n) { if (n) n.remove(); });
  closeMapList();
  mapRail = mapPill = null;
  pageMap = [];
  mapAt = -1;
  var nodes = Array.prototype.slice.call(document.querySelectorAll("#view > section"));
  nodes.push(el("siteFooter"));
  nodes.forEach(function (node, i) {
    var name = sectionName(node, i);
    if (name) pageMap.push({ node: node, name: name });
  });
  var long = pageMap.length >= 4 && document.documentElement.scrollHeight > window.innerHeight * 3;
  document.body.classList.toggle("has-map", long);
  if (!long) return;

  mapRail = document.createElement("nav");
  mapRail.className = "pagemap away";
  mapRail.setAttribute("aria-label", "On this page");
  mapRail.innerHTML = pageMap.map(function (s, i) {
    return '<button type="button" data-section="' + i + '"><span>' + esc(s.name) + '</span><i aria-hidden="true"></i></button>';
  }).join("");
  mapRail.addEventListener("click", function (e) {
    var b = e.target.closest("[data-section]");
    if (b) goSection(+b.getAttribute("data-section"));
  });

  mapPill = document.createElement("button");
  mapPill.type = "button";
  mapPill.className = "mappill away";
  mapPill.setAttribute("aria-haspopup", "true");
  mapPill.setAttribute("aria-expanded", "false");
  mapPill.innerHTML = '<svg viewBox="0 0 30 30" aria-hidden="true"><circle class="mappill-track" cx="15" cy="15" r="12"/><circle class="mappill-fill" cx="15" cy="15" r="12"/></svg><b></b><span class="sr-only">, sections of this page</span>';
  mapPill.addEventListener("click", function () {
    if (mapList) { closeMapList(); return; }
    mapList = document.createElement("div");
    mapList.className = "mappill-list";
    mapList.innerHTML = pageMap.map(function (s, i) {
      return '<button type="button" data-section="' + i + '"' + (i === mapAt ? ' aria-current="true"' : '') + '>' + esc(s.name) + '</button>';
    }).join("");
    mapList.addEventListener("click", function (e) {
      var b = e.target.closest("[data-section]");
      if (b) goSection(+b.getAttribute("data-section"));
    });
    document.body.appendChild(mapList);
    mapPill.setAttribute("aria-expanded", "true");
    var current = mapList.querySelector('[aria-current="true"]') || mapList.firstChild;
    current.focus();
  });
  document.body.appendChild(mapRail);
  document.body.appendChild(mapPill);
  paintPageMap();
}
function paintPageMap() {
  mapFrame = 0;
  if (!mapRail) return;
  var y = window.scrollY, mid = window.innerHeight * .42, at = 0;
  for (var i = 0; i < pageMap.length; i++) if (pageMap[i].node.getBoundingClientRect().top <= mid) at = i;
  var max = document.documentElement.scrollHeight - window.innerHeight;
  var intro = opening.span();
  // nothing to show over the desk intro or the first screen, and the footer
  // has its own controls where the pill would sit
  var early = y < intro + window.innerHeight * .55;
  var atFoot = el("siteFooter").getBoundingClientRect().top < window.innerHeight * .8;
  mapRail.classList.toggle("away", early);
  mapPill.classList.toggle("away", early || atFoot);
  if (early || atFoot) closeMapList();
  mapPill.querySelector(".mappill-fill").style.strokeDashoffset = (75.4 * (1 - Math.min(1, y / Math.max(1, max)))).toFixed(1);
  if (at === mapAt) return;
  mapAt = at;
  mapPill.querySelector("b").textContent = pageMap[at].name;
  Array.prototype.forEach.call(mapRail.children, function (b, n) {
    if (n === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", function () { if (!mapFrame) mapFrame = requestAnimationFrame(paintPageMap); }, { passive: true });
document.addEventListener("pointerdown", function (e) {
  if (mapList && !mapList.contains(e.target) && !mapPill.contains(e.target)) closeMapList();
});
window.addEventListener("load", function () { setTimeout(buildMapUi, 400); });
