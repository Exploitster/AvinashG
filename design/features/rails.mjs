import { el, reduceMotion } from "../core/dom.mjs";

export function railControls(id, label) {
  return '<div class="rail-controls' + (id === 'outcomeRail' ? ' outcome-controls' : '') + '"><button type="button" data-rail="' + id + '" data-direction="-1" aria-label="Previous ' + label + '">←</button><button type="button" data-rail="' + id + '" data-direction="1" aria-label="Next ' + label + '">→</button></div>';
}
function updateRailButtons() {
  Array.prototype.forEach.call(document.querySelectorAll("#view [data-rail]"), function (button) {
    var rail = el(button.getAttribute("data-rail"));
    if (!rail) return;
    var previous = Number(button.getAttribute("data-direction")) < 0;
    button.disabled = previous ? rail.scrollLeft < 2 : rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
  });
}
var railFrame = null;
window.addEventListener("resize", function () {
  if (railFrame !== null) return;
  railFrame = requestAnimationFrame(function () { railFrame = null; updateRailButtons(); });
});
export function bindRails() {
  var bound = {};
  Array.prototype.forEach.call(document.querySelectorAll("#view [data-rail]"), function (button) {
    var id = button.getAttribute("data-rail"), rail = el(id);
    if (!rail) return;
    var direction = Number(button.getAttribute("data-direction"));
    button.addEventListener("click", function () {
      var card = rail.firstElementChild;
      rail.scrollBy({ left: direction * (card.getBoundingClientRect().width + 16), behavior: reduceMotion ? "auto" : "smooth" });
    });
    if (!bound[id]) { rail.addEventListener("scroll", updateRailButtons, { passive:true }); bound[id] = true; }
  });
  updateRailButtons();
}
