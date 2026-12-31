/* The start page: the whole site on one desktop keyboard. */
import { el, reduceMotion } from "../core/dom.mjs";
import "../core/theme.mjs";
import { startRouter } from "../core/router.mjs";
import { startMotion } from "../motion/engine.mjs";
import { fetchGsap } from "../motion/gsap.mjs";
import { startAsk, askBar, askBind } from "../features/ask.mjs";
import { startStory } from "../features/story-player.mjs";
import "../features/page-links.mjs";
import "../features/spotlight.mjs";
import { renderFooter } from "../views/footer.mjs";
import { atHome, startStage, setParty } from "./stage.mjs";
import { startInput } from "./input.mjs";
import { pages, closePage, topView } from "./pages.mjs";

startAsk();
startStory();
startMotion();
renderFooter("3D hands:");

// the Ask bar, fixed at the bottom; not a scroll scene, so nothing moves it
el("kbAsk").innerHTML = askBar().replace(" data-scene", "").replace('<div class="rv">', "<div>");
askBind();
el("kbTopBtn").addEventListener("click", topView);
el("panelClose").addEventListener("click", closePage);
el("kbParty").addEventListener("click", function () {
  var on = el("kbParty").getAttribute("aria-checked") !== "true";
  el("kbParty").setAttribute("aria-checked", on ? "true" : "false");
  setParty(on);
});

startInput(closePage);
startStage();
// GSAP moves the pages, not the board: a visitor who lands on the board gets
// it in the background, one who lands on a page waits the moment it takes
if (reduceMotion) startRouter(pages);
else if (atHome()) {
  startRouter(pages);
  if (document.readyState === "complete") fetchGsap();
  else window.addEventListener("load", fetchGsap);
} else fetchGsap().then(function () { startRouter(pages); });
