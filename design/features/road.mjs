import { esc, el, reduceMotion } from "../core/dom.mjs";
import { CASE_WALK } from "../content/case-notes.mjs";

export function journeyMarkup(chapters) {
  var stops = chapters.map(function (c, i) {
    return '<li class="jstop' + (i % 2 ? " right" : " left") + '" data-stop="' + i + '">' +
      '<span class="jpin" aria-hidden="true">' + (i + 1) + '</span>' +
      '<article class="jcard">' +
        '<div class="entry-m">Checkpoint ' + (i + 1) + ' · ' + esc(c.phase) + '</div>' +
        '<h3>' + esc(c.title) + '</h3>' +
        '<div class="jpov" aria-label="How my point of view changed"><span class="jfrom">' + esc(c.from) + '</span>' +
          '<span class="jarrow" aria-hidden="true">→</span><span class="jto">' + esc(c.to) + '</span></div>' +
        '<p><b>What I learnt.</b> ' + esc(c.text) + '</p>' +
      '</article></li>';
  }).join("");
  var walk = CASE_WALK.steps.map(function (st, i) {
    return '<li><span class="jw-n">' + (i + 1) + '</span><div><h4>' + esc(st[0]) + '</h4><p>' + esc(st[1]) + '</p></div></li>';
  }).join("");
  return '<div class="journey" id="journey">' +
    '<svg class="jroad" id="jroad" aria-hidden="true"><path class="jroad-base"/><path class="jroad-lit"/><path class="jroad-dash"/>' +
      '<g class="jrider" id="jrider"><circle r="15" class="jrider-halo"/>' +
        '<g transform="translate(-11,-9)"><circle cx="4" cy="13" r="4" class="jw"/><circle cx="18" cy="13" r="4" class="jw"/>' +
        '<path d="M4 13 L9 6 L15 6 L18 13 M9 6 L12 1 L15 1" class="jframe"/></g></g></svg>' +
    '<ol class="jstops">' + stops +
      '<li class="jstop jfinal" data-stop="' + chapters.length + '"><span class="jpin" aria-hidden="true">★</span>' +
        '<article class="jcard jcase"><div class="entry-m">Destination</div><h3>' + esc(CASE_WALK.title) + '</h3>' +
        '<p>' + esc(CASE_WALK.brief) + '</p><p class="jcase-note">' + esc(CASE_WALK.note) + '</p>' +
        '<ol class="jwalk">' + walk + '</ol><p class="jland">' + esc(CASE_WALK.land) + '</p></article></li>' +
    '</ol></div>';
}

var J = { on: false, raf: null };
function journeyLayout() {
  var box = el("journey"), svg = el("jroad");
  if (!box || !svg) { J.on = false; return; }
  var bw = box.offsetWidth, bh = box.offsetHeight, narrow = bw < 720;
  svg.setAttribute("viewBox", "0 0 " + bw + " " + bh);
  svg.setAttribute("width", bw); svg.setAttribute("height", bh);
  var pts = [], br = box.getBoundingClientRect();
  Array.prototype.forEach.call(box.querySelectorAll(".jpin"), function (pin) {
    var r = pin.getBoundingClientRect();
    pts.push({ x: r.left - br.left + r.width / 2, y: r.top - br.top + r.height / 2 });
  });
  if (!pts.length) return;
  var x0 = narrow ? pts[0].x : bw / 2;
  var d = "M " + x0.toFixed(1) + " 0 C " + x0.toFixed(1) + " " + (pts[0].y * .5).toFixed(1) + " " + pts[0].x.toFixed(1) + " " + (pts[0].y * .5).toFixed(1) + " " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
  var swing = narrow ? 26 : Math.min(320, bw * .3);
  for (var i = 1; i < pts.length; i++) {
    var a = pts[i - 1], b = pts[i], dy = b.y - a.y, side = i % 2 ? 1 : -1;
    // bow outwards between stops, so the road wanders rather than zig-zags
    d += " C " + (a.x + side * swing).toFixed(1) + " " + (a.y + dy * .45).toFixed(1) + " " +
      (b.x - side * swing).toFixed(1) + " " + (b.y - dy * .45).toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1);
  }
  Array.prototype.forEach.call(svg.querySelectorAll("path:not(.jframe)"), function (pth) { pth.setAttribute("d", d); });
  var lit = svg.querySelector(".jroad-lit");
  J.path = lit; J.len = lit.getTotalLength(); J.pts = pts; J.box = box;
  // where along the road each stop sits, for lighting them as the rider passes
  J.stopAt = pts.map(function (pt) {
    var lo = 0, hi = J.len;
    for (var k = 0; k < 24; k++) { var mid = (lo + hi) / 2; if (lit.getPointAtLength(mid).y < pt.y) lo = mid; else hi = mid; }
    return lo;
  });
  lit.style.strokeDasharray = J.len.toFixed(1);
  J.on = true;
  journeyFrame();
}
function journeyFrame() {
  J.raf = null;
  if (!J.on || !J.box || !J.box.isConnected) return;
  var r = J.box.getBoundingClientRect(), vh = window.innerHeight;
  var line = vh * .6;
  // distance travelled = road length down to the line across the screen
  var targetY = reduceMotion ? r.height : Math.max(0, Math.min(r.height, line - r.top));
  var lo = 0, hi = J.len;
  for (var k = 0; k < 22; k++) { var mid = (lo + hi) / 2; if (J.path.getPointAtLength(mid).y < targetY) lo = mid; else hi = mid; }
  var at = lo;
  J.path.style.strokeDashoffset = (J.len - at).toFixed(1);
  var pt = J.path.getPointAtLength(at), ahead = J.path.getPointAtLength(Math.min(J.len, at + 2));
  var ang = Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180 / Math.PI;
  var flip = Math.abs(ang) > 90;
  el("jrider").setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ") rotate(" + (flip ? ang + 180 : ang).toFixed(1) + ")" + (flip ? " scale(-1 1)" : ""));
  Array.prototype.forEach.call(J.box.querySelectorAll(".jstop"), function (stop, i) {
    stop.classList.toggle("passed", at >= J.stopAt[i] - 4);
  });
}
function journeyWake() { if (J.on && J.raf == null) J.raf = requestAnimationFrame(journeyFrame); }
window.addEventListener("scroll", journeyWake, { passive: true });
window.addEventListener("resize", function () { if (el("journey")) requestAnimationFrame(journeyLayout); });

export function bindRoad() {
  J.on = false;
  if (!el("journey")) return;
  requestAnimationFrame(journeyLayout);
  setTimeout(journeyLayout, 900);
}
