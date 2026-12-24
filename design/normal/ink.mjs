import { reduceMotion } from "../core/dom.mjs";

/* Rough Notation (MIT, github.com/rough-stuff/rough-notation) draws one
   hand-made underline under the promise in the hero. */
var ink = null;
export function markInk() {
  if (ink) { ink.remove(); ink = null; }
  var node = document.querySelector("#view .mark-ink");
  if (!node) return;
  import("rough-notation").then(function (library) {
    if (!node.isConnected) return;
    setTimeout(function () {
      if (!node.isConnected) return;
      if (ink) ink.remove();
      ink = library.annotate(node, {
        type: "underline", multiline: true, strokeWidth: 2.5, padding: 1, iterations: 2, animationDuration: 800, animate: !reduceMotion,
        color: getComputedStyle(document.documentElement).getPropertyValue("--signal").trim() || "#79B397"
      });
      ink.show();
    }, 900);
  }, function () { /* offline: the words stand on their own */ });
}
