import { el, reduceMotion } from "../core/dom.mjs";
import { hasGsap } from "./gsap.mjs";

/* ---------- ambient particle field ----------

   Small drifting motes behind the whole page. Three inputs move them, which
   is what makes the field feel attached to the page rather than pasted over
   it:

     drift    a constant slow velocity per particle, so it is alive when
              nothing is happening
     scroll   scroll delta pushes particles against the scroll direction,
              scaled by depth - near ones move more than far ones, which is
              what reads as parallax
     pointer  particles inside a radius are pushed gently away, so the
              cursor leaves a wake

   The field also re-colours itself: over a mint band the mint motes would
   vanish, so the target colour is tweened toward near-black whenever a band
   covers the middle of the viewport.

   It runs on GSAP's ticker like everything else - a private rAF loop here
   would be a second clock competing with ScrollTrigger. */
var dust = null;

export function startDust() {
  var cv = el("dust");
  if (!cv || reduceMotion || !hasGsap()) return;

  var ctx = cv.getContext("2d", { alpha: true });
  if (!ctx) return;

  var parts = [], dpr = 1, w = 0, h = 0, seededWidth = -1;
  var pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
  var lastScroll = window.scrollY, scrollPush = 0;
  var tone = { v: 0 };   // 0 = mint on black, 1 = ink on mint
  var t = 0;             // flow-field clock

  function resize() {
    /* Fill rate is the whole cost of this effect. A 2x buffer on a tablet is
       3.1M pixels cleared and redrawn every frame to draw dots under 2px
       across - the buffer resolution buys nothing at that size. Coarse
       pointers get 1x, which is a quarter of the fill for no visible
       difference; mice keep 2x since a desktop GPU does not notice. */
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    dpr = coarse ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (parts.length && w === seededWidth) return;
    seededWidth = w;
    var target = Math.round(Math.min(Math.max((w * h) / 20000, 30), 100));
    parts.length = 0;
    for (var i = 0; i < target; i++) {
      var depth = 0.35 + Math.random() * 0.65;
      parts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0, vy: 0,
        r: 0.7 + Math.random() * 1.5 * depth,
        d: depth,
        a: 0.18 + Math.random() * 0.4
      });
    }
  }

  /* The flow field.

     Direction at any point comes from two sine waves crossed at different
     frequencies and drifting in time. It is not true Perlin noise, but it
     has the property that matters here: neighbouring points return
     neighbouring angles, so particles that are near each other sweep along
     together in bands and eddies rather than each wandering independently.
     That coherence is what makes a field read as soothing instead of
     twitchy - random per-particle drift at this speed just looks like
     static.

     Cheap on purpose: two sin and one cos per particle per frame, no
     lookup table, no allocation. */
  function flowAngle(x, y) {
    return (Math.sin(x * 0.0022 + t) + Math.cos(y * 0.0027 - t * 0.8)) * 1.9;
  }

  function frameDust() {
    t += 0.0016;

    var sy = window.scrollY;
    scrollPush += ((sy - lastScroll) - scrollPush) * 0.18;
    lastScroll = sy;

    // The pointer is chased rather than snapped to, so a fast flick across
    // the screen draws a curve through the field instead of teleporting.
    if (pointer.active) {
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
    }

    ctx.clearRect(0, 0, w, h);

    // Every mote shares one colour per frame; only its alpha differs. Setting
    // the colour once and the alpha per mote draws the same pixels without
    // building and parsing a new rgba() string for each of up to 100 motes.
    var tv = tone.v;
    ctx.fillStyle = "rgb(" + Math.round(127 + (4 - 127) * tv) + "," +
      Math.round(207 + (21 - 207) * tv) + "," + Math.round(171 + (14 - 171) * tv) + ")";

    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];

      // Steer toward the field, deeper particles moving faster.
      var ang = flowAngle(p.x, p.y);
      var speed = 0.52 + p.d * 0.78;
      p.vx += (Math.cos(ang) * speed - p.vx) * 0.045;
      p.vy += (Math.sin(ang) * speed - p.vy) * 0.045;

      if (pointer.active) {
        var dx = pointer.x - p.x, dy = pointer.y - p.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 260 && dist > 0.5) {
          // Travel WITH the pointer: particles inside the radius are drawn
          // along after it, strongest near the middle and easing to nothing
          // at the edge so there is no hard boundary where motion stops.
          var pull = (1 - dist / 260);
          pull = pull * pull * 1.15;
          p.vx += (dx / dist) * pull;
          p.vy += (dy / dist) * pull;
        }
      }

      p.x += p.vx;
      p.y += p.vy - scrollPush * 0.05 * p.d;

      // Wrap rather than respawn, so density never visibly dips.
      if (p.x < -12) p.x = w + 12; else if (p.x > w + 12) p.x = -12;
      if (p.y < -12) p.y = h + 12; else if (p.y > h + 12) p.y = -12;

      ctx.globalAlpha = p.a * (0.55 + 0.45 * p.d);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function track(ev) {
    pointer.tx = ev.clientX; pointer.ty = ev.clientY;
    if (!pointer.active) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
    pointer.active = true;
  }

  resize();
  window.addEventListener("resize", resize);
  // Touch counts. A finger is the only pointer most visitors have, and
  // excluding it meant the effect simply did not exist on a phone.
  window.addEventListener("pointermove", track, { passive: true });
  window.addEventListener("pointerdown", track, { passive: true });
  window.addEventListener("touchmove", function (ev) {
    if (ev.touches && ev.touches[0]) track(ev.touches[0]);
  }, { passive: true });
  // A lifted finger should leave the wake to dissipate into the field
  // rather than cut it dead.
  window.addEventListener("pointerup", function () { pointer.active = false; }, { passive: true });
  window.addEventListener("pointerleave", function () { pointer.active = false; }, { passive: true });

  window.gsap.ticker.add(frameDust);
  dust = { tone: tone };
  window.addEventListener("scroll", dustTone, { passive: true });
}

/* Re-tint the field when a mint band takes the middle of the screen. Mint
   motes on a mint ground are invisible, and a hard swap would pop, so the
   colour is tweened. Sampled on scroll rather than per frame: this is a
   hit-test against every band, which is not frame work. */
var dustToneFrame = null;
var dustOver = null;
function dustTone() {
  if (!dust || dustToneFrame !== null) return;
  dustToneFrame = requestAnimationFrame(function () {
    dustToneFrame = null;
    var mid = window.innerHeight / 2;
    var over = false;
    var bands = document.querySelectorAll(".band");
    for (var i = 0; i < bands.length; i++) {
      var r = bands[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) { over = true; break; }
    }
    // Scroll fires far more often than this answer changes; a new tween per
    // event restarted the same 0.45s fade dozens of times a second.
    if (over === dustOver) return;
    dustOver = over;
    window.gsap.to(dust.tone, { v: over ? 1 : 0, duration: 0.45, ease: "power2.out", overwrite: true });
  });
}
