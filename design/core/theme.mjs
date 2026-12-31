/* Light or dark: one stored choice for every page. The script in each page's
   head has already applied it before the first paint. */
var listeners = [];
export function isLight() { return document.documentElement.getAttribute("data-theme") === "light"; }
export function onTheme(fn) { listeners.push(fn); }
export function setTheme(light) {
  if (light) document.documentElement.setAttribute("data-theme", "light");
  else document.documentElement.removeAttribute("data-theme");
  try { localStorage.setItem("site-theme", light ? "light" : "dark"); } catch (e) { /* storage blocked: this visit only */ }
  paint();
  listeners.forEach(function (fn) { fn(light); });
}
/* the page's switches, and the browser's own bar */
function switches() { return Array.prototype.slice.call(document.querySelectorAll("[data-theme-switch]")); }
function paint() {
  switches().forEach(function (b) { b.setAttribute("aria-checked", isLight() ? "true" : "false"); });
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", isLight() ? "#e6e3dc" : "#000000");
}
switches().forEach(function (b) { b.addEventListener("click", function () { setTheme(!isLight()); }); });
paint();
