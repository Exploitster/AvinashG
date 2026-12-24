import { el, reduceMotion } from "../core/dom.mjs";
import { canWebGL } from "../core/webgl.mjs";
import { celebrate } from "../core/celebrate.mjs";
import { createRating, LABELS, WORDS, LOVED } from "./rating.mjs";
import { sendRating, sendRatingLeaving, sendWaitingRatings } from "./rating-outbox.mjs";
import { rideWorldSvg, rideCockpitSvg, rideBikeSvg, drawnRide } from "./ride-drawing.mjs";

/* Rate the portfolio by revving a motorbike. The visitor sees the road over
   the handlebar; holding the throttle revs the engine and letting go locks
   the rating in (rating.mjs). "Loved it" pulls a wheelie and clears the road
   for a thank-you. This file is the page around it: the throttle, the form,
   and which of two drawings is on screen. A drawing takes the frames
   rating.tick() gives: the real-time 3D ride (scenes/ride-scene.mjs), loaded
   only when the ride first comes near the screen, or the drawn one for
   reduced motion or no WebGL. */
var rating = createRating(reduceMotion);
var drawing = drawnRide;
var sent = false, thanked = false, visible = false, raf = null, last = 0, mounting = false;

export function rideMarkup() {
  var picks = [1, 2, 3, 4, 5, 6].map(function (n) {
    return '<button type="button" class="ride-pick" data-rate="' + n + '">' + (n > 5 ? "Loved it" : n) + '</button>';
  }).join("");
  return '<section class="ride" id="ride" hidden aria-labelledby="rideTitle">' +
    '<div class="ride-head"><h2 id="rideTitle">Rate this portfolio by revving an adventure bike</h2>' +
      '<ol class="ride-steps" id="rideHow">' +
        '<li><b>1</b><span><strong>Press and hold</strong> the throttle (or Space)</span></li>' +
        '<li><b>2</b><span>Watch the dash climb, then <strong>let go</strong> at your rating</span></li>' +
        '<li class="hot"><b>3</b><span>Loved it? Hold into the <strong>red, past 5</strong>, for a wheelie</span></li>' +
      '</ol></div>' +
    '<div class="ride-stage' + (wants3d() ? ' is-loading' : '') + '" id="rideStage">' +
      '<canvas class="ride-canvas" id="rideCanvas" aria-hidden="true"></canvas>' +
      rideWorldSvg() + rideBikeSvg() + rideCockpitSvg() +
      '<div class="ride-gauge" aria-live="polite"><span class="ride-gauge-k">Your rating</span><span id="rideLevel">Not yet</span></div>' +
      '<div class="ride-hint" id="rideHint" aria-hidden="true">Hold me</div>' +
      '<button type="button" class="ride-throttle" id="rideThrottle" aria-describedby="rideHow">' +
        '<span class="ride-grip" aria-hidden="true"></span><span id="rideThrLabel">Hold to rev</span></button>' +
      '<div class="ride-thanks" id="rideThanks" hidden><b>Thank you!</b><span>That made my day.</span></div>' +
    '</div>' +
    '<div class="ride-picks" role="group" aria-label="Or pick a rating">' + '<span>Rather tap? Pick a rating:</span>' + picks + '</div>' +
    '<form class="ride-form" id="rideForm" hidden>' +
      '<p class="ride-result" id="rideResult" aria-live="polite"></p>' +
      '<label for="rideNote">Anything you would like to tell me? <span>(optional)</span></label>' +
      '<textarea id="rideNote" rows="3" maxlength="1000" placeholder="What worked, what did not, what you would change"></textarea>' +
      '<div class="ride-pitch" id="ridePitch" hidden>' +
        '<label class="ride-check"><input type="checkbox" id="rideWant"> I would like a portfolio like this, made in my own design language.</label>' +
        '<input type="text" id="rideContact" maxlength="200" placeholder="Email or LinkedIn, so I can reach you" autocomplete="email">' +
      '</div>' +
      '<div class="ride-actions"><button type="submit" class="hero-act primary">Send</button>' +
      '<button type="button" class="hero-act" id="rideAgain">Ride again</button></div>' +
      '<p class="ride-status" id="rideStatus" aria-live="polite"></p>' +
    '</form>' +
  '</section>';
}

/* locked in: the form, and the wheelie for a "loved it" */
function locked(level) {
  if (!level) { el("rideThrLabel").textContent = "Hold a little longer"; return; }
  var loved = level === LOVED, stage = el("rideStage");
  sent = thanked = false;
  stage.classList.add("locked");
  el("rideThrLabel").textContent = "Rated " + LABELS[level];
  el("rideForm").hidden = false;
  el("rideResult").textContent = loved ? "You loved it. Thank you!" : "You rated it " + LABELS[level] + ".";
  el("ridePitch").hidden = !loved;
  el("rideStatus").textContent = "";
  if (loved) {
    stage.classList.add("wheelie");
    if (reduceMotion) thank();
  }
  wake();
}
function thank() {
  if (thanked) return;
  thanked = true;
  el("rideThanks").hidden = false;
  celebrate(el("rideStage"), true);
}
function payload() {
  var level = rating.level(), loved = level === LOVED;
  return {
    rating: level, note: (el("rideNote").value || "").trim(),
    wantsPortfolio: loved && el("rideWant").checked,
    contact: loved ? (el("rideContact").value || "").trim() : "",
    page: location.hash || "#/"
  };
}
function again() {
  rating.reset();
  sent = thanked = false;
  el("rideStage").classList.remove("locked", "wheelie", "used");
  el("rideThanks").hidden = true;
  el("rideForm").hidden = true;
  el("rideNote").value = ""; el("rideContact").value = ""; el("rideWant").checked = false;
  el("rideLevel").textContent = "Not yet";
  el("rideThrLabel").textContent = "Hold to rev";
  wake();
}

function bind() {
  var throttle = el("rideThrottle"), stage = el("rideStage");
  if (throttle.getAttribute("data-bound")) return;
  throttle.setAttribute("data-bound", "1");
  function down(e) {
    if (!rating.hold()) return;
    e.preventDefault();
    throttle.classList.add("on"); stage.classList.add("revving", "used");
    el("rideThrLabel").textContent = "Revving… let go to rate";
    wake();
  }
  function up() {
    if (!rating.holding()) return;
    throttle.classList.remove("on"); stage.classList.remove("revving");
    locked(rating.release());
  }
  throttle.addEventListener("pointerdown", function (e) { try { throttle.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ } down(e); });
  throttle.addEventListener("pointerup", up);
  throttle.addEventListener("pointercancel", up);
  throttle.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  throttle.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
  throttle.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") up(); });
  Array.prototype.forEach.call(document.querySelectorAll(".ride-pick"), function (b) {
    b.addEventListener("click", function () {
      if (rating.locked()) again();
      stage.classList.add("used");
      locked(rating.pick(+b.getAttribute("data-rate")));
    });
  });
  el("rideAgain").addEventListener("click", again);
  el("rideForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = payload(), status = el("rideStatus");
    status.textContent = "Sending…";
    sent = true;
    sendRating(p).then(function () {
      status.textContent = "Saved. Thank you for taking the time." + (p.wantsPortfolio ? " I will be in touch." : "");
    }, function () {
      status.textContent = "Could not reach the server, so I kept it on this device and will send it on your next visit.";
    });
  });
  // A rating given but not sent still counts when the visitor leaves.
  window.addEventListener("pagehide", function () { if (rating.locked() && !sent) { sent = true; sendRatingLeaving(payload()); } });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; wake(); }, { threshold: 0.05 }).observe(stage);
  } else visible = true;
  sendWaitingRatings();
}

/* on: this page has the ride on it */
export function rideShow(on) {
  var ride = el("ride");
  if (!ride) return;
  ride.hidden = !on;
  if (on) { bind(); wake(); watch3d(); }
}

function wants3d() { return !reduceMotion && "IntersectionObserver" in window && canWebGL(); }
function watch3d() {
  if (mounting || !wants3d()) return;
  mounting = true;
  var stage = el("rideStage");
  var io = new IntersectionObserver(function (en) {
    if (!en[0].isIntersecting) return;
    io.disconnect(); mount3d(stage);
  }, { rootMargin: "600px 0px" });
  io.observe(stage);
}
function mount3d(stage) {
  import("../scenes/ride-scene.mjs").then(function (scene) {
    return scene.mountRide({ canvas: el("rideCanvas"), base: "images/", maxDpr: window.innerWidth <= 760 ? 1.25 : 1.5 });
  }).then(function (api) {
    drawing = {
      thanksAt: 3.9,
      draw: function (f) {
        api.render({ dt: f.dt, rev: f.rev, holding: f.holding, wheelie: f.wheelie, wt: f.wt, level: f.level,
          big: f.level === 0 ? "–" : f.level === LOVED ? "MAX" : String(f.level), word: WORDS[f.level] });
      }
    };
    stage.classList.add("is-3d"); stage.classList.remove("is-loading");
    window.__ride = api; // for the QA scripts
    window.addEventListener("resize", function () { api.resize(); });
    wake();
  }).catch(function (err) {
    mounting = false;
    stage.classList.remove("is-loading");
    if (window.console) console.warn("3D ride unavailable, keeping the drawn one", err);
  });
}

function wake() { if (raf == null && visible) { last = 0; raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = null;
  if (!visible || el("ride").hidden) return;
  var f = rating.tick(last ? (now - last) / 1000 : 0.016);
  last = now;
  drawing.draw(f);
  el("rideLevel").textContent = f.level ? LABELS[f.level] : "Not yet";
  if (f.wheelie && f.wt > drawing.thanksAt) thank();
  if (rating.moving()) raf = requestAnimationFrame(frame);
}
