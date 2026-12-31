import { CAPS } from "../content/career.mjs";
import { WORK, byWork } from "../content/work.mjs";
import { esc, el, reduceMotion } from "../core/dom.mjs";
import { setupMapDraw } from "../motion/map-draw.mjs";
import { onMeasure } from "../motion/engine.mjs";

// Two tidy columns: what I built on the left, what it exercised on the right.
// Deterministic positions, so nothing ever overlaps.
var CAP_ORDER = ["ai-product", "product-strategy", "technical-product", "ux", "analytics", "business-growth"];

function projectLabel(w) {
  var labels = { "chat360":"Chat360 - Voice AI", "cordelia-cruises":"Cordelia - App revamp & CMS", "nosh-house":"Nosh House - Cafe operations", "yapita-health":"Yapita - Healthcare chatbot", "events-fusion":"Events Fusion - Enterprise decks" };
  return labels[w.slug] || w.org;
}
export function buildMap() {
  var projects = WORK.map(function (w) {
    return '<button type="button" class="sysnode" data-p="' + w.slug + '" aria-pressed="false">' +
      '<span><span class="sysnode-name">' + esc(projectLabel(w)) + '</span>' +
      '<span class="sysnode-sub">' + esc(w.role) + '</span></span>' +
      '<span class="sysnode-n">' + w.caps.length + '</span>' +
    '</button>';
  }).join("");

  var caps = CAP_ORDER.map(function (id) {
    return '<div class="syscap" data-c="' + id + '">' + esc(CAPS[id].label) + '</div>';
  }).join("");

  return '<div class="sysmap-shell">' +
    '<div class="sysmap" id="sysmap">' +
      '<svg class="sysmap-wires" id="sysWires" aria-hidden="true"></svg>' +
      '<div class="sys-col">' +
        '<div class="sys-col-head">What I built</div>' +
        '<div class="sys-list sys-project-list" id="projectTabs">' + projects + '</div><button class="map-next" id="mapNext" type="button" aria-controls="projectTabs">Next project →</button>' +
      '</div>' +
      '<div class="sys-col">' +
        '<div class="sys-col-head">What it exercised</div>' +
        '<div class="sys-list">' + caps + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="sysmap-foot">' +
      '<span id="sysState">Pick a project to trace what it exercised.</span>' +
      '<a class="sys-open" id="sysOpen" href="#/work/chat360" hidden>Open case study</a>' +
    '</div>' +
  '</div>';
}

function drawWires() {
  var wrap = el("sysmap");
  var svg = el("sysWires");
  if (!wrap || !svg) return;

  if (window.innerWidth <= 760) { svg.innerHTML = ""; return; }

  var wr = wrap.getBoundingClientRect();
  var out = "";

  WORK.forEach(function (w) {
    var pn = wrap.querySelector('.sysnode[data-p="' + w.slug + '"]');
    if (!pn) return;
    var pr = pn.getBoundingClientRect();
    var x1 = pr.right - wr.left;
    var y1 = pr.top + pr.height / 2 - wr.top;

    w.caps.forEach(function (cid) {
      var cn = wrap.querySelector('.syscap[data-c="' + cid + '"]');
      if (!cn) return;
      var cr = cn.getBoundingClientRect();
      var x2 = cr.left - wr.left;
      var y2 = cr.top + cr.height / 2 - wr.top;
      out += '<path class="wire" data-p="' + w.slug + '" data-c="' + cid + '" d="M' + x1.toFixed(1) + ' ' +
        y1.toFixed(1) + ' C ' + (x1 + 46).toFixed(1) + ' ' + y1.toFixed(1) + ', ' +
        (x2 - 46).toFixed(1) + ' ' + y2.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"></path>';
    });
  });

  svg.setAttribute("viewBox", "0 0 " + wr.width + " " + wr.height);
  svg.innerHTML = out;
  setupMapDraw();
  if (mapSelection) paintMap(mapSelection);
}

var mapSelection = null;

function paintMap(slug) {
  var wrap = el("sysmap");
  if (!wrap) return;
  var state = el("sysState");
  var open = el("sysOpen");

  wrap.classList.toggle("picking", !!slug);
  Array.prototype.forEach.call(wrap.querySelectorAll(".sysnode"), function (n) {
    n.setAttribute("aria-pressed", n.getAttribute("data-p") === slug ? "true" : "false");
  });
  Array.prototype.forEach.call(wrap.querySelectorAll(".wire"), function (l) {
    l.classList.toggle("on", l.getAttribute("data-p") === slug);
  });

  var w = slug ? byWork(slug) : null;
  var lit = {};
  if (w) w.caps.forEach(function (c) { lit[c] = true; });
  Array.prototype.forEach.call(wrap.querySelectorAll(".syscap"), function (c) {
    c.classList.toggle("on", !!lit[c.getAttribute("data-c")]);
  });

  if (state) {
    state.innerHTML = w
      ? '<span class="sel">' + esc(w.org) + '</span> exercised ' + w.caps.length + ' of ' + CAP_ORDER.length + ' capabilities'
      : "Pick a project to trace what it exercised.";
  }
  if (open) {
    if (w) { open.hidden = false; open.setAttribute("href", "#/work/" + w.slug); open.textContent = "Open " + w.org; }
    else open.hidden = true;
  }
}

export function bindMap() {
  var wrap = el("sysmap");
  if (!wrap) return;
  mapSelection = null;

  var nextProject = el("mapNext");
  if (nextProject) nextProject.addEventListener("click", function () {
    var index = WORK.findIndex(function (w) { return w.slug === mapSelection; });
    var next = WORK[(index + 1) % WORK.length];
    mapSelection = next.slug;
    paintMap(mapSelection);
    var node = wrap.querySelector('[data-p="' + next.slug + '"]');
    var list = el("projectTabs");
    list.scrollTo({ left: node.offsetLeft - list.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
  });
  var canHover = window.matchMedia("(hover: hover)").matches;

  Array.prototype.forEach.call(wrap.querySelectorAll(".sysnode"), function (node) {
    var slug = node.getAttribute("data-p");

    node.addEventListener("click", function (event) {
      if (event.detail > 1) return;
      mapSelection = mapSelection === slug ? null : slug;
      paintMap(mapSelection);
    });
    node.addEventListener("dblclick", function (event) {
      event.preventDefault();
      window.open("#/work/" + slug, "_blank", "noopener,noreferrer");
    });

    // pointer preview is a desktop nicety only; the click above is the real control
    if (canHover) {
      node.addEventListener("mouseenter", function () { if (!mapSelection) paintMap(slug); });
      node.addEventListener("mouseleave", function () { if (!mapSelection) paintMap(null); });
    }
    node.addEventListener("focus", function () { if (!mapSelection) paintMap(slug); });
    node.addEventListener("blur", function () { if (!mapSelection) paintMap(null); });
  });

  requestAnimationFrame(drawWires);
}
onMeasure(drawWires);
