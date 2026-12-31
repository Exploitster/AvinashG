import { esc, el } from "../core/dom.mjs";
import { STORY, STORY_FILM } from "../content/story.mjs";
import { addDialog, closeTransient } from "../core/dialogs.mjs";

function storyLineText(l) { return typeof l === "string" ? l : l.t; }

/* ---- the player ----
   One video, a caption track, and a control bar in the manner of every
   video site: scrub, skip ten seconds either way, speed, captions, mute,
   chapters and full screen, with the same keys as YouTube. Nothing is
   downloaded until the visitor presses play: the poster and the captions
   are attached when the dialog first opens, the video when it first
   plays. */
var STORY_SRC = "images/story/film";
// the film's files keep their names when it is rendered again, so their
// URLs carry its version (STORY_FILM.v) and can be cached for a year
function svUrl(ext) { return STORY_SRC + ext + (STORY_FILM.v ? "?v=" + STORY_FILM.v : ""); }
var STORY_RATES = [0.75, 1, 1.25, 1.5, 1.75, 2];
var sv = { v: null, pending: 0, resume: false, ch: -1, menu: null, menuBtn: null, hideT: 0, tapT: 0, tap: null, drag: false, raf: 0, lastFocus: null, open: false, sec: -1, f: -1 };

function svFmt(s) {
  s = Math.max(0, Math.floor(s || 0));
  return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60;
}
function svDur() { var d = sv.v.duration; return isFinite(d) && d > 0 ? d : STORY_FILM.dur; }
function svNow() { return sv.v.readyState ? sv.v.currentTime : sv.pending; }
function svChapterAt(t) {
  var i = 0;
  while (i < STORY_FILM.ch.length - 1 && STORY_FILM.ch[i + 1] <= t + .05) i++;
  return i;
}
function svPref(k, v) {
  try { if (v === undefined) return localStorage.getItem("story." + k); localStorage.setItem("story." + k, v); } catch (e) { /* private mode */ }
  return null;
}
function svBox() { return el("sv"); }
function svFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }

// the video is attached on first use: until then the page pays nothing for it
function svAttach() { if (!sv.v.getAttribute("src")) sv.v.src = svUrl(".mp4"); }
function svCcOn() { return !svBox().classList.contains("cc-off"); }
function svPlay() {
  svAttach();
  var p = sv.v.play();
  if (p && p.catch) p.catch(function () { /* blocked or interrupted: the play button stays */ });
}
function svToggle() { if (sv.v.paused || sv.v.ended) svPlay(); else sv.v.pause(); }
function svSeek(t) {
  t = Math.max(0, Math.min(svDur() - .1, t));
  // before the video has loaded, remember where to start and show it
  if (sv.v.readyState) sv.v.currentTime = t; else sv.pending = t;
  svBox().classList.remove("is-ended");
  svPaint(t);
}

function svPaint(t) {
  var d = svDur(), f = d ? Math.min(1, t / d) : 0, ci = svChapterAt(t), sec = Math.floor(t);
  if (f !== sv.f) {
    sv.f = f;
    el("svFill").style.transform = "scaleX(" + f + ")";
    el("svKnob").style.left = f * 100 + "%";
  }
  // the readouts change once a second, so they are written once a second
  if (sec !== sv.sec || ci !== sv.ch) {
    sv.sec = sec;
    var seek = el("svSeek");
    el("svCur").textContent = svFmt(t);
    seek.setAttribute("aria-valuenow", String(Math.round(t)));
    seek.setAttribute("aria-valuetext", svFmt(t) + " of " + svFmt(d) + ", chapter " + (ci + 1) + ", " + STORY[ci].title);
  }
  if (ci !== sv.ch) {
    sv.ch = ci;
    Array.prototype.forEach.call(el("storyScript").querySelectorAll("[data-jump]"), function (b) {
      var on = parseInt(b.getAttribute("data-jump"), 10) === ci;
      b.classList.toggle("now", on);
      if (on) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
  }
}
function svBuffered() {
  var b = sv.v.buffered, t = sv.v.currentTime, end = 0;
  for (var i = 0; i < b.length; i++) if (b.start(i) <= t + .5) end = Math.max(end, b.end(i));
  el("svBuf").style.transform = "scaleX(" + Math.min(1, end / svDur()) + ")";
}
// the scrubber follows playback every frame, not only on timeupdate
function svTick() {
  sv.raf = 0;
  if (!sv.drag) svPaint(sv.v.currentTime);
  if (!sv.v.paused && sv.open) sv.raf = requestAnimationFrame(svTick);
}

function svState() {
  var box = svBox(), v = sv.v;
  box.classList.toggle("is-playing", !v.paused && !v.ended);
  box.classList.toggle("is-ended", v.ended);
  var b = el("svPlay");
  b.setAttribute("aria-label", v.paused || v.ended ? "Play" : "Pause");
  b.classList.toggle("on", !v.paused && !v.ended);
  if (!sv.raf && !v.paused) sv.raf = requestAnimationFrame(svTick);
  if (v.paused) svShow();
}

/* Captions are drawn by the page from the track's active cue, so they
   look the same in every browser and can sit under the picture rather
   than over the film's own titles. iOS full screen is the exception: the
   page cannot draw over it, so there the browser shows the same track. */
function svTrack() { return sv.v.textTracks && sv.v.textTracks[0]; }
function svCue() {
  var t = svTrack(), c = t && t.activeCues, txt = "";
  if (c) for (var i = 0; i < c.length; i++) txt += (txt ? "\n" : "") + c[i].text;
  el("svCap").textContent = txt;
}
function svCaptions(on) {
  svBox().classList.toggle("cc-off", !on);
  var b = el("svCc");
  b.setAttribute("aria-pressed", on ? "true" : "false");
  b.setAttribute("aria-label", on ? "Captions on" : "Captions off");
  svPref("cc", on ? "1" : "0");
}
function svMuted(on) {
  sv.v.muted = on;
  Array.prototype.forEach.call(svBox().querySelectorAll('[data-act="mute"]'), function (b) {
    b.setAttribute(b.getAttribute("role") ? "aria-checked" : "aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "Unmute" : "Mute");
  });
  svBox().classList.toggle("is-muted", on);
}
function svRate(r) {
  sv.v.playbackRate = sv.v.defaultPlaybackRate = r;
  var label = (r === 1 ? "1" : String(r)) + "×";
  el("svRateBtn").textContent = label;
  el("svRateBtn").setAttribute("aria-label", "Playback speed, " + label);
  Array.prototype.forEach.call(el("svRates").querySelectorAll("[data-rate]"), function (b) {
    b.setAttribute("aria-checked", parseFloat(b.getAttribute("data-rate")) === r ? "true" : "false");
  });
  svPref("rate", String(r));
}
function svRateStep(dir) {
  var i = STORY_RATES.indexOf(sv.v.playbackRate);
  if (i < 0) i = 1;
  svRate(STORY_RATES[Math.max(0, Math.min(STORY_RATES.length - 1, i + dir))]);
}

function svFull() {
  var d = document, box = svBox();
  if (svFullscreen()) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  if (box.requestFullscreen) { var p = box.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
  else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
  else if (sv.v.webkitEnterFullscreen) {
    // iPhone: only the video itself can go full screen
    svAttach();
    sv.v.webkitEnterFullscreen();
  }
}
function svFullChange() {
  var on = svFullscreen();
  Array.prototype.forEach.call(svBox().querySelectorAll('[data-act="full"]'), function (b) {
    b.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
  });
  svShow();
}

/* Menus: speed, and on narrow screens "more" (mute, chapters, full
   screen). Esc closes the open one and returns focus to its button. */
function svMenu(btn, menu) {
  if (sv.menu) {
    sv.menu.hidden = true;
    sv.menuBtn.setAttribute("aria-expanded", "false");
    if (!menu) sv.menuBtn.focus();
  }
  var same = sv.menu === menu;
  sv.menu = sv.menuBtn = null;
  if (!menu || same) return;
  menu.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  sv.menu = menu; sv.menuBtn = btn;
  var first = menu.querySelector('[aria-checked="true"]') || menu.querySelector("button");
  if (first) first.focus();
  svShow();
}

function svChapters() {
  var list = el("storyScript");
  list.hidden = !list.hidden;
  Array.prototype.forEach.call(svBox().querySelectorAll('[data-act="chapters"]'), function (b) {
    b.setAttribute("aria-expanded", list.hidden ? "false" : "true");
  });
  if (!list.hidden) list.scrollIntoView({ block: "nearest" });
}

function svAct(act, b) {
  if (act !== "speed" && act !== "more") svMenu(null);
  if (act === "play") svToggle();
  else if (act === "back") svSeek(svNow() - 10);
  else if (act === "fwd") svSeek(svNow() + 10);
  else if (act === "replay") { svSeek(0); svPlay(); }
  else if (act === "retry") { var at = sv.v.currentTime || sv.pending; svBox().classList.remove("is-error"); sv.v.load(); sv.pending = at; svPlay(); }
  else if (act === "cc") svCaptions(!svCcOn());
  else if (act === "mute") svMuted(!sv.v.muted);
  else if (act === "speed") svMenu(b, el("svRates"));
  else if (act === "more") svMenu(b, el("svMoreMenu"));
  else if (act === "rate") { svRate(parseFloat(b.getAttribute("data-rate"))); el("svRateBtn").focus(); }
  else if (act === "chapters") svChapters();
  else if (act === "full") svFull();
  svShow();
}

/* In full screen the bar sits over the picture and hides after 2.5 s of
   playback, as on any video site. It stays while paused, while a menu is
   open, and while a control has keyboard focus. */
function svShow() {
  var box = svBox();
  box.classList.remove("idle");
  clearTimeout(sv.hideT);
  sv.hideT = setTimeout(function () {
    var a = document.activeElement, keyFocus = false;
    try { keyFocus = box.contains(a) && a.matches(":focus-visible"); } catch (e) { /* old engine */ }
    if (svFullscreen() && !sv.v.paused && !sv.menu && !sv.drag && !keyFocus) box.classList.add("idle");
  }, 2500);
}

function svFlash(dir) {
  var f = el("svFlash");
  f.className = "sv-flash " + (dir < 0 ? "left" : "right");
  f.textContent = (dir < 0 ? "−" : "+") + "10 s";
  void f.offsetWidth;
  f.classList.add("go");
}

/* Taps on the picture. A mouse click plays or pauses. On touch, one tap
   reveals the bar when it is hidden and otherwise plays or pauses, once
   the double-tap window has passed; a double tap on the left or right
   third skips ten seconds. */
function svTap(e) {
  if (e.pointerType === "mouse") { if (e.button === 0) svToggle(); svShow(); return; }
  var r = el("svHit").getBoundingClientRect(), now = Date.now();
  var zone = e.clientX < r.left + r.width / 3 ? -1 : e.clientX > r.right - r.width / 3 ? 1 : 0;
  if (sv.tap && now - sv.tap.t < 250) {
    clearTimeout(sv.tapT);
    if (zone && zone === sv.tap.zone) { svSeek(svNow() + zone * 10); svFlash(zone); }
    sv.tap = null;
    return;
  }
  var hidden = svBox().classList.contains("idle");
  sv.tap = { t: now, zone: zone };
  sv.tapT = setTimeout(function () {
    sv.tap = null;
    if (!hidden) svToggle();
    svShow();
  }, 250);
}

/* The scrubber: drag, click, or keys. A tip shows the time and the
   chapter under the pointer. */
function svRatio(e) {
  var r = el("svRail").getBoundingClientRect();
  return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
}
function svTip(f) {
  var tip = el("svTip"), t = f * svDur();
  tip.textContent = svFmt(t) + " · " + STORY[svChapterAt(t)].title;
  tip.style.left = f * 100 + "%";
  tip.classList.add("on");
}
function svScrubBind() {
  var seek = el("svSeek");
  seek.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    sv.drag = true;
    // hold the film while scrubbing, as YouTube does, and resume on release:
    // left playing, it would run on from wherever the thumb is, even its end
    sv.resume = !sv.v.paused && !sv.v.ended;
    if (sv.resume) sv.v.pause();
    seek.classList.add("dragging");
    if (seek.setPointerCapture) seek.setPointerCapture(e.pointerId);
    var f = svRatio(e);
    svPaint(f * svDur()); svTip(f);
    e.preventDefault();
  });
  seek.addEventListener("pointermove", function (e) {
    if (!sv.drag && e.pointerType !== "mouse") return;
    var f = svRatio(e);
    svTip(f);
    if (!sv.drag) return;
    svPaint(f * svDur());
    // show the picture under the thumb while dragging, once it has loaded,
    // stopping short of the end so the film does not finish mid-drag
    if (sv.v.readyState) sv.v.currentTime = Math.min(f * svDur(), svDur() - .1);
  });
  function end(e) {
    if (!sv.drag) return;
    sv.drag = false;
    seek.classList.remove("dragging");
    el("svTip").classList.remove("on");
    // a cancelled touch can report no position: keep the last one shown
    svSeek(e.type === "pointercancel" ? svNow() : svRatio(e) * svDur());
    if (sv.resume) svPlay();
    sv.resume = false;
    svShow();
  }
  seek.addEventListener("pointerup", end);
  seek.addEventListener("pointercancel", end);
  seek.addEventListener("pointerleave", function () { if (!sv.drag) el("svTip").classList.remove("on"); });
}

/* YouTube's keys, while the dialog is open: Space or K play and pause,
   J and L skip ten seconds, the arrows five, C captions, M mute, F full
   screen, Shift with < or > the speed, 0 to 9 a tenth of the way through.
   A focused button keeps Space and Enter for itself. */
function svKey(e) {
  var t = e.target || {}, tag = t.tagName || "", k = e.key;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((k === " " || k === "Enter") && (tag === "BUTTON" || tag === "A")) return;
  if (sv.menu) {
    if (k === "ArrowDown" || k === "ArrowUp") {
      var items = Array.prototype.slice.call(sv.menu.querySelectorAll("button")), i = items.indexOf(document.activeElement);
      items[(i + (k === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus();
      e.preventDefault();
    }
    return;
  }
  var now = svNow(), d = svDur(), onSeek = t.id === "svSeek", done = true;
  if (k === " " || k === "k" || k === "K") svToggle();
  else if (k === "j" || k === "J" || (onSeek && k === "PageDown")) svSeek(now - 10);
  else if (k === "l" || k === "L" || (onSeek && k === "PageUp")) svSeek(now + 10);
  else if (k === "ArrowLeft") svSeek(now - 5);
  else if (k === "ArrowRight") svSeek(now + 5);
  else if (onSeek && k === "Home") svSeek(0);
  else if (onSeek && k === "End") svSeek(d);
  else if (k === "c" || k === "C") svCaptions(!svCcOn());
  else if (k === "m" || k === "M") svMuted(!sv.v.muted);
  else if (k === "f" || k === "F") svFull();
  else if (k === ">") svRateStep(1);
  else if (k === "<") svRateStep(-1);
  else if (/^[0-9]$/.test(k)) svSeek(d * parseInt(k, 10) / 10);
  else done = false;
  if (done) { e.preventDefault(); svShow(); }
}

export function storyOpen() {
  closeTransient();
  sv.lastFocus = document.activeElement;
  sv.open = true;
  el("storyScrim").hidden = false;
  document.body.classList.add("menu-open");
  // attached here, not in the markup: a poster downloads even while the
  // dialog is hidden, and every page load would pay for it
  if (!sv.v.getAttribute("poster")) sv.v.setAttribute("poster", svUrl("-poster.webp"));
  var tr = el("svTrack");
  if (!tr.getAttribute("src")) {
    tr.src = svUrl(".en.vtt");
    if (svTrack()) svTrack().mode = "hidden";
  }
  svState();
  svPaint(svNow());
  (sv.v.paused && !sv.v.currentTime && !sv.pending ? el("svBig") : el("svPlay")).focus();
}

function storyClose() {
  sv.open = false;
  clearTimeout(sv.tapT); sv.tap = null; sv.drag = sv.resume = false;
  svMenu(null);
  sv.v.pause();
  if (svFullscreen()) svFull();
  el("storyScrim").hidden = true;
  document.body.classList.remove("menu-open");
  if (sv.lastFocus && sv.lastFocus.focus) sv.lastFocus.focus();
}

/* once, at start; anything marked data-story opens the player */
export function startStory() {
  addDialog({ root: function () { return el("storyScrim"); }, isOpen: function () { return !el("storyScrim").hidden; }, close: storyClose,
    escape: function () { if (sv.menu) svMenu(null); else storyClose(); }, key: svKey });
  var v = sv.v = el("svVideo");
  el("storyMinutes").textContent = "About " + Math.max(1, Math.round(STORY_FILM.dur / 60)) + " min";
  el("svDur").textContent = svFmt(STORY_FILM.dur);
  el("svSeek").setAttribute("aria-valuemax", String(Math.round(STORY_FILM.dur)));
  el("svTicks").innerHTML = STORY_FILM.ch.slice(1).map(function (t) {
    return '<i style="left:' + (t / STORY_FILM.dur * 100).toFixed(3) + '%"></i>';
  }).join("");
  el("svRates").innerHTML = STORY_RATES.map(function (r) {
    return '<button type="button" role="menuitemradio" aria-checked="false" data-act="rate" data-rate="' + r + '">' + (r === 1 ? "Normal" : r + "×") + '</button>';
  }).join("");
  el("storyScript").innerHTML = STORY.map(function (c, i) {
    return '<li><button class="story-jump" type="button" data-jump="' + i + '">' +
      '<span class="story-jump-k">' + svFmt(STORY_FILM.ch[i]) + ' · ' + esc(c.when) + '</span>' +
      '<span class="story-jump-t">' + esc(c.title) + '</span></button>' +
      '<p class="story-jump-lines">' + c.lines.map(function (l) { return esc(storyLineText(l)); }).join(" ") + '</p></li>';
  }).join("");

  svCaptions(svPref("cc") !== "0");
  var rate = parseFloat(svPref("rate"));
  svRate(STORY_RATES.indexOf(rate) >= 0 ? rate : 1);

  ["play", "pause", "ended", "playing"].forEach(function (n) { v.addEventListener(n, svState); });
  v.addEventListener("loadedmetadata", function () {
    if (sv.pending) { v.currentTime = sv.pending; sv.pending = 0; }
    el("svDur").textContent = svFmt(v.duration);
  });
  v.addEventListener("waiting", function () { svBox().classList.add("is-loading"); });
  v.addEventListener("playing", function () { svBox().classList.remove("is-loading", "is-error"); });
  v.addEventListener("canplay", function () { svBox().classList.remove("is-loading"); });
  v.addEventListener("play", function () { svBox().classList.add("is-started"); if (v.readyState < 3) svBox().classList.add("is-loading"); });
  v.addEventListener("seeked", function () { if (!sv.drag) svPaint(v.currentTime); });
  v.addEventListener("progress", svBuffered);
  v.addEventListener("timeupdate", function () { if (!sv.drag && !sv.raf) svPaint(v.currentTime); svBuffered(); });
  v.addEventListener("error", function () { svBox().classList.remove("is-loading"); svBox().classList.add("is-error"); });
  v.addEventListener("webkitbeginfullscreen", function () { if (svTrack()) svTrack().mode = svCcOn() ? "showing" : "hidden"; });
  v.addEventListener("webkitendfullscreen", function () { if (svTrack()) svTrack().mode = "hidden"; });
  if (svTrack()) svTrack().addEventListener("cuechange", svCue);
  else el("svTrack").addEventListener("cuechange", svCue);

  svBox().addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (b) svAct(b.getAttribute("data-act"), b);
  });
  el("svHit").addEventListener("pointerup", svTap);
  svBox().addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") svShow(); });
  svBox().addEventListener("focusin", svShow);
  document.addEventListener("click", function (e) {
    if (sv.menu && !sv.menu.contains(e.target) && !sv.menuBtn.contains(e.target)) svMenu(null);
  });
  document.addEventListener("fullscreenchange", svFullChange);
  document.addEventListener("webkitfullscreenchange", svFullChange);
  svScrubBind();

  // heard on the document: the pages that hold these buttons are drawn later
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-story]");
    if (b) { b.focus({ preventScroll: true }); storyOpen(); }
  });
  el("storyClose").addEventListener("click", storyClose);
  el("storyScript").addEventListener("click", function (e) {
    var b = e.target.closest("[data-jump]");
    if (!b) return;
    svSeek(STORY_FILM.ch[parseInt(b.getAttribute("data-jump"), 10)]);
    svPlay();
  });
}
