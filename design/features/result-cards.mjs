import { RESULT_CARDS } from "../content/work.mjs";
import { siteById } from "../content/products.mjs";
import { esc, el } from "../core/dom.mjs";
import { refreshLayout } from "../motion/engine.mjs";

// Case-study cards flip: the front carries the role, the headline and the
// numbers; a click or tap turns it over to what I did and the way into
// the case study, so the section never shows everything at once.
export function resultCards() {
  return RESULT_CARDS.map(function (c, i) {
    var figs = c.figures.map(function (f) {
      return '<div class="rcard-fig"><div class="v num">' + esc(f.v) + '</div>' +
        '<div class="k">' + esc(f.k) + '</div></div>';
    }).join("");
    var snap = c.snapshot.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
    var back = 'flipBack-' + c.slug;

    return '<article class="rcard flip rv" style="--i:' + i + '"><div class="flip-inner">' +
      '<div class="flip-face flip-front">' +
        '<span class="rcard-label">' + esc(c.label) + '</span>' +
        '<h3>' + esc(c.head) + '</h3>' +
        '<div class="rcard-figs">' + figs + '</div>' +
        '<button type="button" class="flip-cta" data-flip aria-expanded="false" aria-controls="' + back + '">' +
          '<span class="flip-ico" aria-hidden="true">\u21bb</span> See what I did' +
          '<span class="sr-only"> at ' + esc(c.label) + '</span></button>' +
      '</div>' +
      '<div class="flip-face flip-back" id="' + back + '" aria-hidden="true" inert>' +
        '<span class="rcard-label">' + esc(c.label) + '</span>' +
        '<ul class="flip-list">' + snap + '</ul>' +
        '<div class="flip-actions">' +
          '<a class="flip-open" href="#/work/' + c.slug + '">Open the case study' +
          (c.site && siteById(c.site) ? ' \u00b7 live site inside' : '') + ' <span aria-hidden="true">\u2192</span></a>' +
          '<button type="button" class="flip-back-btn" data-flip><span aria-hidden="true">\u21ba</span> Back to the numbers</button>' +
        '</div>' +
      '</div>' +
    '</div></article>';
  }).join("");
}

/* The card is as tall as its front. The back is laid over it, so while the
   back shows, the card grows to the back's own height, and shrinks again
   when turned back. Measured before the class changes, because the
   measuring pass briefly switches transitions off. */
function flipFit(card, on) {
  var inner = card.querySelector(".flip-inner"), back = card.querySelector(".flip-back");
  var start = inner.offsetHeight;
  inner.style.transition = "none";
  inner.style.minHeight = "";
  var target = inner.offsetHeight;
  if (on) {
    back.style.bottom = "auto";                 // let the back take its content height
    target = Math.max(target, back.offsetHeight);
    back.style.bottom = "";
  }
  inner.style.minHeight = start + "px";
  void inner.offsetHeight;
  inner.style.transition = "";
  inner.style.minHeight = target + "px";
}

function setFlip(card, on, moveFocus) {
  var front = card.querySelector(".flip-front"), back = card.querySelector(".flip-back");
  // focus inside the face that turns away would be lost once it is inert
  if ((on ? front : back).contains(document.activeElement)) moveFocus = true;
  if (on) {
    // neighbours keep their resting height rather than stretching to the
    // row this card is about to grow
    card.style.height = "";
    Array.prototype.forEach.call(card.parentNode.children, function (peer) {
      if (peer !== card && !peer.classList.contains("is-flipped") && !peer.style.height) peer.style.height = peer.offsetHeight + "px";
    });
  }
  flipFit(card, on);
  card.classList.toggle("is-flipped", on);
  if (!on) setTimeout(function () { flipSettle(card); }, 600);   // reduced motion has no transitionend
  front.querySelector(".flip-cta").setAttribute("aria-expanded", String(on));
  [[front, !on], [back, on]].forEach(function (f) {
    if (f[1]) { f[0].removeAttribute("inert"); f[0].removeAttribute("aria-hidden"); }
    else { f[0].setAttribute("inert", ""); f[0].setAttribute("aria-hidden", "true"); }
  });
  if (moveFocus) (on ? back.querySelector(".flip-open") : front.querySelector(".flip-cta")).focus({ preventScroll: true });
}

function wireFlips(root) {
  Array.prototype.forEach.call(root.querySelectorAll(".rcard.flip"), function (card) {
    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;           // the case-study link navigates
      var sel = window.getSelection && String(window.getSelection());
      if (sel && !e.target.closest("[data-flip]")) return;  // selecting text, not flipping
      setFlip(card, !card.classList.contains("is-flipped"), e.detail === 0 || !!e.target.closest("[data-flip]"));
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && card.classList.contains("is-flipped")) { e.stopPropagation(); setFlip(card, false, true); }
    });
    var inner = card.querySelector(".flip-inner");
    inner.addEventListener("transitionend", function (e) {
      // once turned back, hand the height back to the layout
      if (e.target === inner && e.propertyName === "min-height") flipSettle(card);
    });
  });
}
// once a card is turned back, it hands its height back to the layout, and
// with nothing turned over the row sizes every card alike again
function flipSettle(card) {
  if (card.classList.contains("is-flipped")) return;
  card.querySelector(".flip-inner").style.minHeight = "";
  var row = card.parentNode;
  if (!row || row.querySelector(".rcard.flip.is-flipped")) return;
  Array.prototype.forEach.call(row.children, function (peer) { peer.style.height = ""; });
}
// on a width change the wrapping changes: drop the frozen heights and re-fit
window.addEventListener("resize", function () {
  Array.prototype.forEach.call(document.querySelectorAll("#view .rcard.flip"), function (card) {
    if (!card.classList.contains("is-flipped")) card.style.height = "";
  });
  Array.prototype.forEach.call(document.querySelectorAll("#view .rcard.flip.is-flipped"), function (card) { flipFit(card, true); });
});

/* On a phone the later cards wait behind a button; once opened they stay
   open for the visit. */
var expanded = false;
function bindMore() {
  var more = el("workMore");
  if (!more) return;
  function paint() {
    el("selectedResults").classList.toggle("expanded", expanded);
    more.setAttribute("aria-expanded", String(expanded));
    more.textContent = expanded ? "Show fewer case studies" : "View more case studies";
  }
  paint();
  more.addEventListener("click", function () { expanded = !expanded; paint(); refreshLayout(); });
}

export function bindResultCards(root) {
  wireFlips(root);
  bindMore();
}
