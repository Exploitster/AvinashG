import { reduceMotion } from "../core/dom.mjs";
import { hasGsap } from "./gsap.mjs";

/* ---------- reveals ---------- */

var revealIO = null;
var seenIO = null;
var revealTweens = [];

export function setupReveals() {
  if (revealIO) revealIO.disconnect();
  if (seenIO) seenIO.disconnect();

  var sections = document.querySelectorAll("section");
  seenIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) en.target.classList.add("seen");
    });
  }, { threshold: 0.12 });
  Array.prototype.forEach.call(sections, function (s) { seenIO.observe(s); });

  var items = document.querySelectorAll(".rv");
  if (reduceMotion) {
    Array.prototype.forEach.call(items, function (n) { n.classList.add("in"); });
    return;
  }

  if (hasGsap()) { setupRevealsGsap(items); return; }

  revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      revealIO.unobserve(en.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });

  Array.prototype.forEach.call(items, function (n) {
    // anything already on screen shows immediately - the first frame is never blank
    if (n.getBoundingClientRect().top < window.innerHeight * 0.96) {
      n.classList.add("instant", "in");
    } else {
      revealIO.observe(n);
    }
  });
}

/* Keep the complete heading in layout; reveal real letters using opacity
   so typing never changes line wrapping or moves surrounding sections.
   The letters wait as a faint ghost, so a heading reads at once; typing
   takes about half a second and happens once per visit to a page. */
var typedHeadings = {};
function typeHeadingIn(node, delay) {
  if (!hasGsap() || reduceMotion || node.getAttribute('data-typed') === 'true') return null;
  if (document.body.hasAttribute('data-calm')) return null; // a page that wants its headings whole
  var text = (node.textContent || '').trim();
  if (!text || text.length > 90) return null;
  node.setAttribute('data-typed', 'true');
  var seenKey = (window.location.hash || '#/') + '|' + text;
  if (typedHeadings[seenKey]) return null;
  typedHeadings[seenKey] = true;
  if (!node.hasAttribute('aria-label')) node.setAttribute('aria-label', text);
  var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  var textNodes = [], current, letters = [];
  while ((current = walker.nextNode())) textNodes.push(current);
  textNodes.forEach(function (textNode) {
    var fragment = document.createDocumentFragment();
    Array.from(textNode.nodeValue).forEach(function (character) {
      if (/\s/.test(character)) { fragment.appendChild(document.createTextNode(character)); return; }
      var letter = document.createElement('span');
      letter.textContent = character;
      letter.setAttribute('aria-hidden', 'true');
      letter.style.opacity = '.18';
      letters.push(letter);
      fragment.appendChild(letter);
    });
    textNode.parentNode.replaceChild(fragment, textNode);
  });
  return window.gsap.to(letters, {
    opacity: 1,
    duration: 0.1,
    stagger: Math.min(0.018, 0.45 / Math.max(1, letters.length)),
    delay: delay || 0,
    ease: 'power1.out',
    overwrite: 'auto'
  });
}

/* The GSAP form of the same behaviour. Two things it buys over the observer:
   the offsets live in one place instead of being split between a CSS rule
   and a rootMargin, and ScrollTrigger recomputes them on resize, which the
   observer never did.

   The motion is deliberately identical to what the CSS produced - 0.62s on
   the same curve, 30px rise, capped 45ms stagger - because this is a port,
   not a redesign. Changing the feel and the mechanism in one step would
   leave nothing to compare against if it looked wrong. */
function setupRevealsGsap(items) {
  /* Complete before killing. These are from() tweens, so killing one
     mid-flight abandons the element wherever the tween had reached - which
     for a reveal means stranded at opacity 0, invisible and permanent. It
     happens whenever this re-runs while a reveal is still playing, which a
     route change or a ScrollTrigger.refresh will do. progress(1) lands the
     element on its natural resting state first. */
  for (var t = 0; t < revealTweens.length; t++) {
    var tw = revealTweens[t];
    if (tw.progress() < 1) tw.progress(1);
    tw.kill();
  }
  revealTweens = [];
  // A route change replaces the DOM under ScrollTrigger; its stored start
  // and end offsets belong to markup that no longer exists.
  window.ScrollTrigger.getAll().forEach(function (st) {
    if (st.vars && st.vars.id === "rv") st.kill();
  });

  Array.prototype.forEach.call(items, function (n) {
    var cs = getComputedStyle(n);
    var i = parseFloat(cs.getPropertyValue("--i")) || 0;
    var delay = Math.min(i, 5) * 0.045;

    var from = { opacity: 0, duration: 0.62, ease: "expo.out", delay: delay, overwrite: "auto" };
    // Sideways variants only apply above 1100px; below it the CSS keeps them
    // vertical because a 34px shift reaches past the content box and opens a
    // scrollbar. Reading the class here has to respect the same breakpoint.
    // 1160, not 1100. At exactly 1100 the 34px offset still reached past the
    // content box and produced 4px of real horizontal scroll on the case
    // study - the precise failure the breakpoint exists to prevent. The
    // extra 60px is the margin that was missing.
    var wide = window.matchMedia("(min-width: 1160px)").matches;
    if (n.classList.contains("rv-l") && wide) from.x = -34;
    else if (n.classList.contains("rv-r") && wide) from.x = 34;
    else if (n.classList.contains("rv-scale")) { from.y = 26; from.scale = 0.975; }
    else from.y = 30;

    // A heading inside this block types in as the block rises. Queried once
    // here rather than given its own observer, so the two stay in step.
    var head = n.matches("h1, h2, h3, .sec-title") ? n : n.querySelector("h1, h2, h3, .sec-title");

    // Already on screen: show it now, with no scroll trigger at all. The
    // first frame is never blank.
    if (n.getBoundingClientRect().top < window.innerHeight * 0.96) {
      n.classList.add("in");
      revealTweens.push(window.gsap.from(n, from));
      if (head) { var t0 = typeHeadingIn(head, delay + 0.1); if (t0) revealTweens.push(t0); }
      return;
    }

    n.classList.add("in");
    from.scrollTrigger = { id: "rv", trigger: n, start: "top 94%", once: true };
    if (head) {
      from.onStart = function () {
        var t = typeHeadingIn(head, 0.08);
        if (t) revealTweens.push(t);
      };
    }
    revealTweens.push(window.gsap.from(n, from));
  });
}
