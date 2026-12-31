import { el, reduceMotion } from "../core/dom.mjs";
import { canWebGL } from "../core/webgl.mjs";
import { isLight, onTheme } from "../core/theme.mjs";
import { PROFILE } from "../content/profile.mjs";
import { EXPERIMENTS } from "../content/lab.mjs";
import { storyOpen } from "../features/story-player.mjs";
import { ICONS, KEYS, ORDER, keyById, keyCap, keyName, roleInfo } from "./keys.mjs";
import { cardHtml } from "./cards.mjs";
import { createJourney } from "./journey.mjs";
import { createDrag } from "./drag.mjs";

/* The stage: the keyboard fixed behind every page, and the camera over it.
   The page opens on a desk; the first scroll zooms down to a top view of the
   board, and every later one glides to the next key, in ORDER. It keeps the
   scene, the scroll, the card and the progress line in step, whoever moves
   them: the wheel, a finger, a key button with the focus, the 3D scene's own
   hover and clicks, or the visitor's keyboard (input.mjs).

   Two ways to draw it: the 3D scene (scenes/kb-scene.mjs), fetched after the
   first paint, or the flat keyboard of buttons, for reduced motion, no WebGL
   or a lost context. Everything here works on both. */
var journey = createJourney(ORDER.length);
var scene = null, glide = null, startGlide = null, flat = false, party = false;
var at = -1;              // the checkpoint the scroll is on, an index into ORDER
var hovered = null, held = null, heldAt = 0, letGo = 0;
var opened = null;        // the last key pressed: a closed page lands back on it
var unit = { w: 0, h: 0 };
var dark = false;         // the monitor waits for a loader to lift
var drag = createDrag();  // a press on the board or its Move button, until it is a tap or a drag
var roam = null;          // the view dragged off the path: { y: the scroll it belongs to, held }
var look = null;          // how the 3D board is made, where it is not the usual one

export function atHome() { return (window.location.hash || "#/") === "#/"; }
export function openedWith() { return opened; }

/* ---------- the runway the page scrolls over ---------- */
function layRunway() {
  var run = el("kbRunway");
  if (!run) return;
  if (flat) { run.style.height = ""; run.innerHTML = ""; return; }
  unit.w = window.innerWidth; unit.h = window.innerHeight;
  journey.setHeight(unit.h);
  var ys = [];
  for (var s = 0; s <= journey.last; s++) ys.push(journey.stopY(s));
  // CSS snaps to these while there is no Lenis to do it
  run.innerHTML = ys.map(function (y) { return '<i class="kbh-stop" style="top:' + y + 'px"></i>'; }).join("");
  run.style.height = (ys[journey.last] + unit.h) + "px";
  if (glide) glide.stops(ys);
}
function follow() {
  if (!atHome() || flat) return;
  // a dragged view stays where it was left, until the visitor scrolls on
  if (roam) {
    if (roam.held || Math.abs(window.scrollY - roam.y) < unit.h * 0.6) return;
    endRoam();
  }
  // scrolling on lets the path lead again, whichever key held the camera
  if (held && Math.abs(window.scrollY - heldAt) > unit.h * 0.4) hold(null);
  var path = journey.pathAt(window.scrollY);
  if (scene) scene.setPath(path);
  el("kbCue").classList.toggle("off", path > 0.15);
  document.body.classList.toggle("kb-can-drag", canDrag());
  arrive(journey.keyAt(window.scrollY));
}
function smoothOn() {
  if (glide || flat || !scene) return;
  glide = startGlide(function (kind, value) {
    if (!atHome() || (roam && roam.held)) return;
    // a finger that drags the board does not swipe
    if (kind !== "wheel" && (moving || drag.dragged())) { journey.touchEnd(null); return; }
    var dir = 0;
    if (kind === "wheel") dir = journey.wheel(value, Date.now());
    else if (kind === "down") journey.touchStart(value);
    else dir = journey.touchEnd(value);
    if (dir) step(dir);
  });
}
function smoothOff() {
  if (glide) glide.stop();
  glide = null;
}
function glideTo(y) {
  if (glide) glide.to(y);
  else window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
}
/* there at once */
export function jumpTo(y) {
  if (glide) glide.jump(y);
  else window.scrollTo({ top: y, behavior: "instant" });
}
/* one key on, or back */
export function step(dir) { stopMoving(); endRoam(); glideTo(journey.stopY(journey.step(dir, window.scrollY, Date.now()))); }
/* straight to a stop: 0 the desk, 1 the whole board, "last" the end */
export function goTo(stop) {
  stopMoving();
  endRoam();
  journey.leave();
  glideTo(flat ? 0 : journey.stopY(stop === "last" ? journey.last : stop));
}
/* do the paging keys step along the board? Only where it glides */
export function gliding() { return !!glide; }

/* ---------- what is on show: the card, the monitor, the progress line ---------- */
/* the monitor's first screen is the normal version's hero, in its words, cut
   to what reads on a monitor across the desk: no buttons, no paragraph */
var HERO = { home: true, headline: "I take AI products from zero to one.", name: "Avinash Garudapalli", role: "AI Product Manager", tag: "Metacognist & Philomath" };
function screenAt(i) {
  if (i < 0) return HERO;
  var k = keyById(ORDER[i]);
  return { cmd: "open " + k.id, title: keyName(k), of: ORDER.length, at: i,
    sub: k.kind === "role" ? roleInfo(k).role : k.kind === "project" ? EXPERIMENTS[k.project].status : k.sub || "" };
}
function showCard(id) {
  var card = el("kbCard");
  if (!id || flat || !atHome()) { card.classList.remove("on"); card.removeAttribute("data-id"); return; }
  if (card.getAttribute("data-id") !== id) {
    card.innerHTML = cardHtml(id); card.setAttribute("data-id", id);
    card.classList.remove("more-open", "swap"); void card.offsetWidth; card.classList.add("swap");
  }
  card.classList.add("on");
}
/* a key under the pointer or with the focus goes before the checkpoint */
function refreshCard() { showCard(hovered || held || (at >= 0 ? ORDER[at] : null)); }
function arrive(i) {
  if (i === at) return;
  var dir = i < at ? -1 : 1;
  at = i;
  if (scene) { scene.setActive(i >= 0 ? ORDER[i] : null, dir); scene.setScreen(dark && i < 0 ? { off: true } : screenAt(i)); }
  refreshCard();
  el("kbProgress").classList.toggle("on", i >= 0);
  if (i < 0) return;
  el("kbProgressN").textContent = (i + 1) + " / " + ORDER.length + " · " + keyName(keyById(ORDER[i]));
  el("kbProgressBar").style.transform = "scaleX(" + ((i + 1) / ORDER.length) + ")";
}
/* the camera stays on a key that is not a checkpoint, until it is let go or
   the visitor scrolls on */
export function hold(id) {
  clearTimeout(letGo);
  held = id;
  heldAt = window.scrollY;
  if (scene) scene.focus(id);
  refreshCard();
}
function letGoIn(ms) {
  clearTimeout(letGo);
  letGo = setTimeout(function () { hold(null); }, ms);
}

/* ---------- moving the board by hand ----------
   Zoomed in on a key, the board can be slid under the camera to any other. The
   view keeps its height and its angle, and stays where it is left: the key
   nearest its middle lights up and shows its card, and scrolling goes on from
   there. A mouse drags the board itself. A finger on the board swipes from key
   to key, at any angle, so it moves the board by the Move button: dragged, the
   board comes with it; tapped, a finger drags the board anywhere until Done. */
var moving = false;       // Move was tapped: fingers drag, and do not swipe
var MOVE_LABEL = "Move the keyboard: drag this button, or press it and drag anywhere";
function canDrag() { return !!(look && look.drag && scene && atHome() && journey.pathAt(window.scrollY) > 1.6); }
function endRoam() {
  if (!roam) return;
  roam = null;
  document.body.classList.remove("kb-dragging");
  if (scene) scene.letGo();
}
function setMoving(on) {
  moving = on;
  var button = el("kbMove");
  document.body.classList.toggle("kb-moving", on);
  button.setAttribute("aria-label", on ? "Done moving the keyboard" : MOVE_LABEL);
  button.querySelector("span").textContent = on ? "Done" : "Move";
}
/* back to swiping; says whether there was anything to leave */
export function stopMoving() {
  var was = moving;
  if (was) setMoving(false);
  return was;
}
function grab(x, y) {
  hold(null); hovered = null;
  roam = { y: window.scrollY, held: true };
  document.body.classList.add("kb-dragging");
  jumpTo(window.scrollY);   // a glide still on its way ends here
  scene.grab(x, y);
}
/* the board has come to rest under the camera, over this key. stop: the
   checkpoint nearest to it, the key itself if it is one */
function rest(id, stop) {
  if (!roam || !atHome()) return;
  var i = ORDER.indexOf(stop);
  roam.held = false;
  document.body.classList.remove("kb-dragging");
  journey.leave();
  // the scroll goes to the key without the camera, so the next step counts from it
  roam.y = journey.stopY(i + 2);
  jumpTo(roam.y);
  arrive(i);
  if (id !== stop) {
    // a key the scroll does not stop at: its card, until the visitor moves on
    held = id; heldAt = roam.y; at = -2;
    el("kbProgressN").textContent = keyName(keyById(id));
  }
  scene.setActive(id);
  refreshCard();
}
/* node drags the board. may(e): does this press count? follow(dx, dy): how far
   the pointer has gone, and nothing once it lets go */
function dragsBoard(node, may, follow) {
  node.addEventListener("pointerdown", function (e) {
    if (e.isPrimary && !e.button && canDrag() && may(e)) drag.down(e.clientX, e.clientY, e.timeStamp, e.pointerType !== "mouse");
  });
  node.addEventListener("pointermove", function (e) {
    if (!e.isPrimary) return;
    var from = drag.from(), now = drag.move(e.clientX, e.clientY, e.timeStamp);
    if (!now) return;
    if (now === "start") {
      // a thumb that flicks up or down from the button meant the next key
      if (node !== el("kbCanvas") && !moving && e.pointerType !== "mouse" && e.timeStamp - from.at < 200 &&
        Math.abs(e.clientY - from.y) > Math.abs(e.clientX - from.x)) { drag.forget(); return; }
      try { node.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
      grab(from.x, from.y);
    }
    if (!roam || !roam.held) return;
    if (follow) follow(e.clientX - from.x, e.clientY - from.y);
    scene.setActive(scene.drag(e.clientX, e.clientY));
  });
  var over = function (e) {
    if (!e.isPrimary) return;
    var speed = drag.up(e.timeStamp);
    if (follow) follow(0, 0);
    if (speed && roam && scene) scene.release(speed.x, speed.y);
  };
  node.addEventListener("pointerup", over);
  node.addEventListener("pointercancel", over);
}
function startDrag() {
  var button = el("kbMove"), card = el("kbCard");
  // before anything else hears the press: whatever it lands on, the last drag is over
  window.addEventListener("pointerdown", function (e) { if (e.isPrimary) drag.forget(); }, true);
  dragsBoard(el("kbCanvas"), function (e) { return moving || e.pointerType === "mouse"; });
  dragsBoard(button, function () { return true; }, function (dx, dy) { button.style.translate = dx || dy ? dx + "px " + dy + "px" : ""; });
  button.addEventListener("click", function (e) {
    if (e.detail && drag.dragged()) return;   // the end of a drag, not a tap
    setMoving(!moving);
    if (e.detail) button.blur();              // a pointer leaves the arrow keys with the board
  });
  // and by the arrow keys while it has the focus, a key's width at a time
  button.addEventListener("keydown", function (e) {
    var way = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!way || !canDrag()) return;
    e.preventDefault(); e.stopPropagation();
    var x = window.innerWidth / 2, y = window.innerHeight / 2;
    grab(x, y);
    scene.drag(x + way[0] * 90, y + way[1] * 90);
    scene.release(0, 0);
  });
  // on a phone the button sits on top of the card, whatever the card's height
  if ("ResizeObserver" in window) new ResizeObserver(function () { document.body.style.setProperty("--card-h", card.offsetHeight + "px"); }).observe(card);
}

/* ---------- pressing a key ---------- */
function act(k) {
  if (/^#/.test(k.act)) { location.hash = k.act; return; }
  if (k.act === "film") storyOpen();
  else if (k.act === "ask") el("askInput").focus();
  else if (k.act === "top") goTo(0);
  else if (k.act === "linkedin") window.open(PROFILE.linkedin, "_blank", "noopener");
  letGoIn(1200);
}
/* what a click, a tap, a button or the visitor's own key does: the hand
   presses the key, and its action runs as the key goes down. direct: this
   is the click itself, so a new tab may open, and must open now */
export function press(id, direct) {
  var k = keyById(id);
  // a key tapped in a dragged view is pressed where it is; one called from
  // elsewhere may be out of sight, so the camera goes to it
  if (roam && !direct && el("kbCard").getAttribute("data-id") !== id) endRoam();
  stopMoving();
  opened = id;
  var tab = direct && k.act === "linkedin";
  if (tab) act(k);
  if (!atHome() || !scene) { if (!tab) act(k); return; }
  // the scroll moves to the key first, so closing a page lands back on it
  var i = ORDER.indexOf(id);
  if (i >= 0) {
    hold(null);
    if (roam) roam.y = journey.stopY(i + 2);
    jumpTo(journey.stopY(i + 2));
    if (roam) arrive(i); else follow();
  }
  else { hold(id); letGoIn(8000); }
  showCard(id);
  scene.press(id, function () { if (tab) letGoIn(1200); else act(k); });
}
/* a key released on its own cannot open a tab, so this shows the link */
export function offer(id) {
  opened = id;
  if (scene) { hold(id); scene.press(id); letGoIn(6000); showCard(id); }
  else focusButton(id);
}
function focusButton(id) {
  var b = document.querySelector('#kbDom [data-kb="' + id + '"]');
  if (b) b.focus({ preventScroll: !flat });
}
/* after a page closes, the key it came from has the focus again */
export function refocus() { if (opened) focusButton(opened); }
export function forget() { opened = null; }

/* ---------- a page opened over the board, or closed ---------- */
export function show() {
  var home = atHome();
  document.body.classList.toggle("kb-panel", !home);
  document.body.classList.toggle("kb-at-home", home);
  if (scene) scene.freeze(!home);
  if (!home) { smoothOff(); document.documentElement.classList.remove("kb-snap"); hovered = null; showCard(null); return; }
  hold(null);
  if (roam && roam.held) endRoam();
  smoothOn();
  document.documentElement.classList.toggle("kb-snap", !flat && !glide);
  layRunway();
  at = -2;
  if (roam) { jumpTo(roam.y); arrive(journey.keyAt(roam.y)); }
  else follow();
}

export function setParty(on) {
  party = on;
  document.body.classList.toggle("kb-party", on);
  if (scene) scene.party(on);
}

/* ---------- the two drawings ---------- */
function goFlat() {
  flat = true;
  stopMoving();
  endRoam();
  smoothOff();
  document.body.classList.add("kb-flat");
  document.documentElement.classList.remove("kb-snap");
  if (scene) { var gone = scene; scene = null; try { gone.destroy(); } catch (e) { /* the context is already gone */ } }
  showCard(null);
  layRunway();
}
function mount3d() {
  Promise.all([import("../scenes/kb-scene.mjs"), import("./glide.mjs")]).then(function (loaded) {
    startGlide = loaded[1].startGlide;
    return loaded[0].mount({
      canvas: el("kbCanvas"), base: "images/", checkpoints: ORDER, screen: dark ? { off: true } : screenAt(-1), light: isLight(), party: party, look: look,
      maxDpr: window.innerWidth <= 760 ? 1.5 : 1.75,
      keys: KEYS.map(function (k) {
        return { id: k.id, code: k.code, kind: k.kind, logo: (k.pic || k.logo || "").replace(/^images\//, "") || null, tile: k.tile, mark: k.mark, glow: k.glow, pic: !!k.pic,
          // on the number row and the arrows, what is printed stays in the corner
          corner: /^(Digit|Arrow)/.test(k.code) ? keyCap(k) : null, icon: k.icon ? ICONS[k.icon] : null, label: k.kind === "nav" || k.kind === "action" ? k.label : null };
      }),
      onHover: function (id) { hovered = id; refreshCard(); },
      // touch has no hover: a tap shows the card and opens the key together
      onPick: function (id) { hovered = null; press(id, true); },
      onRest: rest,
      onLost: goFlat
    });
  }).then(function (api) {
    if (flat) { api.destroy(); return; }
    scene = api;
    if (look && look.drag) startDrag();
    window.__kb = api; // for the QA scripts
    document.body.classList.add("kb-ready");
    show();
  }).catch(function (err) {
    if (window.console) console.warn("3D keyboard unavailable, showing the flat one", err);
    goFlat();
  });
}
var resizing = 0;
function resize() {
  if (resizing) return;
  resizing = requestAnimationFrame(function () {
    resizing = 0;
    if (!scene) return;
    scene.resize();
    // a phone's URL bar showing or hiding changes the height a little: the stops stay put
    if (window.innerWidth === unit.w && Math.abs(window.innerHeight - unit.h) < 120) return;
    endRoam();
    if (atHome()) { layRunway(); follow(); }
  });
}

/* once, at start: the stage outlives every page. curtain, if there is one,
   takes a function to call when it has lifted: the monitor lights up then.
   made: how the 3D board is made (new/board.mjs), if not the usual way;
   its drag lets the visitor drag it */
export function startStage(curtain, made) {
  look = made || null;
  if (curtain) {
    dark = true;
    curtain(function () { dark = false; if (scene && at < 0) scene.setScreen(screenAt(-1)); });
  }
  document.addEventListener("click", function (e) {
    var hit = function (sel) { return e.target.closest(sel); }, node;
    if ((node = hit("[data-kb-go]"))) {
      var id = node.getAttribute("data-kb-go");
      if (keyById(id).act === "linkedin") return; // a real link, to a new tab
      e.preventDefault();
      press(id);
    } else if ((node = hit(".kb-card-more-btn"))) {
      var open = el("kbCard").classList.toggle("more-open");
      node.setAttribute("aria-expanded", open ? "true" : "false");
      node.textContent = open ? "See less" : "See more";
    } else if ((node = hit("[data-kb-step], #kbCue"))) {
      step(+(node.getAttribute("data-kb-step") || 1));
      if (e.detail) node.blur(); // a pointer press leaves the arrow keys with the board
    } else if ((node = hit("#kbDom [data-kb]"))) press(node.getAttribute("data-kb"), true);
  });
  // a key button with the focus: the camera goes to that key, and its card shows
  document.addEventListener("focusin", function (e) {
    var b = e.target.closest("#kbDom [data-kb]");
    if (!b || flat || !atHome()) return;
    // the key a closed page came from is in the dragged view already
    if (b.getAttribute("data-kb") !== opened) endRoam();
    hold(b.getAttribute("data-kb"));
  });
  document.addEventListener("focusout", function (e) {
    if (held && e.target.closest("#kbDom [data-kb]") && held === e.target.getAttribute("data-kb")) hold(null);
  });
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", resize);
  onTheme(function (light) { if (scene) scene.theme(light); });
  // for the QA scripts: the key map as data, the same in 3D and flat
  window.__kbMap = { order: ORDER.slice(), keys: KEYS.map(function (k) { return { id: k.id, code: k.code, kind: k.kind, act: k.act }; }) };
  if (reduceMotion || !canWebGL()) goFlat();
  else mount3d();
}
