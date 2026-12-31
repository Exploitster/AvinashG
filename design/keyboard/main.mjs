/* The start page: the whole site on one desktop keyboard. */
import { el, reduceMotion } from "../core/dom.mjs";
import "../core/theme.mjs";
import { startRouter } from "../core/router.mjs";
import { startMotion } from "../motion/engine.mjs";
import { fetchGsap } from "../motion/gsap.mjs";
import { startAsk, askBar, askBind } from "../features/ask.mjs";
import { startStory } from "../features/story-player.mjs";
import "../features/page-links.mjs";
import "../features/copy-email.mjs";
import { renderFooter } from "../views/footer.mjs";
import { atHome, startStage, setParty } from "./stage.mjs";
import { startInput } from "./input.mjs";
import { pages, closePage, topView } from "./pages.mjs";

startAsk();
startStory();
startMotion();
renderFooter("3D hands:");

el("kbAsk").innerHTML = askBar().replace(" data-scene", "").replace('<div class="rv">', "<div>");
askBind("Ask about my work");
el("kbTopBtn").addEventListener("click", topView);
el("panelClose").addEventListener("click", closePage);
el("kbParty").addEventListener("click", function () {
  var on = el("kbParty").getAttribute("aria-checked") !== "true";
  el("kbParty").setAttribute("aria-checked", on ? "true" : "false");
  setParty(on);
});

startInput(closePage);
/* the voice-wave loader (core/loader.js) stays until the board is up; the
   monitor lights up as it lifts */
var loader = window.__vload;
(function wait() {
  if (/\bkb-(ready|flat|panel)\b/.test(document.body.className)) loader.ready = true;
  else setTimeout(wait, 100);
})();
startStage(loader.done ? null : function (lift) { loader.cbs.push(lift); });
// the board first, GSAP behind it; a visitor who lands on a page waits the moment it takes
if (reduceMotion) startRouter(pages);
else if (atHome()) {
  startRouter(pages);
  if (document.readyState === "complete") fetchGsap();
  else window.addEventListener("load", fetchGsap);
} else fetchGsap().then(function () { startRouter(pages); });
