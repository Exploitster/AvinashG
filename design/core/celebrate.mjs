import { reduceMotion } from "./dom.mjs";

/* canvas-confetti (ISC, github.com/catdad/canvas-confetti), for the rare
   moments worth it: an address copied, a portfolio rated "Loved it". It is
   fetched the first time it is needed. */
export function celebrate(node, big) {
  if (reduceMotion || !node) return;
  var r = node.getBoundingClientRect();
  import("canvas-confetti").then(function (library) {
    library.default({
      particleCount: big ? 110 : 34, spread: big ? 78 : 52, startVelocity: big ? 40 : 24, scalar: .8, ticks: 130, zIndex: 2000,
      origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
      colors: ["#79B397", "#B3D7C4", "#F5F5F7", "#FFD36B"], disableForReducedMotion: true
    });
  }, function () { /* offline: the words still say it worked */ });
}
