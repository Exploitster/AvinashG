import { reduceMotion } from "../core/dom.mjs";

/* GSAP, as the pages use it: window.gsap and window.ScrollTrigger, and maybe
   neither. The normal version loads them with the page. The keyboard needs
   them only for the pages opened over it, so it fetches them once the board
   is up. A file can also just fail to arrive. So everything GSAP-driven asks
   hasGsap() and falls back to the CSS reveals, whose rules stand aside only
   for body.gsap. */
var ready = false;
export function hasGsap() { return ready; }

/* Takes GSAP into use if it has arrived. Called before a page is drawn, never
   after: body.gsap switches off the CSS that holds reveals back, and a card
   with a transition of its own would still be on its way when GSAP reads
   where it rests, and be left there. */
export function adoptGsap() {
  if (ready || reduceMotion || typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") return;
  ready = true;
  window.gsap.defaults({ ease: "power3.out", duration: 0.3 });
  document.body.classList.add("gsap");
}

export function fetchGsap() {
  return Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(function (loaded) {
    window.gsap = loaded[0].gsap;
    window.ScrollTrigger = loaded[1].ScrollTrigger;
    window.gsap.registerPlugin(window.ScrollTrigger);
  }).catch(function () { /* the CSS reveals do */ });
}
