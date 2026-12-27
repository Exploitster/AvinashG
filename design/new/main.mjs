/* The redesigned start page: the same keyboard, read in a new order, the
   strongest work first. */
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
import { setOrder } from "../keyboard/keys.mjs";
import { atHome, startStage, setParty } from "../keyboard/stage.mjs";
import { startInput } from "../keyboard/input.mjs";
import { pages, closePage, topView } from "../keyboard/pages.mjs";
import { viewNew } from "./pages.mjs";
import { NEW_ORDER } from "./order.mjs";

setOrder(NEW_ORDER);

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

var newPages = Object.assign({}, pages, {
  view: function (route) { return viewNew(route) || pages.view(route); }
});
startInput(closePage);
startStage();
// the board first, GSAP behind it; a visitor who lands on a page waits the moment it takes
if (reduceMotion) startRouter(newPages);
else if (atHome()) {
  startRouter(newPages);
  if (document.readyState === "complete") fetchGsap();
  else window.addEventListener("load", fetchGsap);
} else fetchGsap().then(function () { startRouter(newPages); });
