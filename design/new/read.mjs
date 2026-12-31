/* The redesigned quick read: every page of the site under one quiet header. */
import { el, reduceMotion } from "../core/dom.mjs";
import "../core/theme.mjs";
import { dialogOpen } from "../core/dialogs.mjs";
import { startRouter } from "../core/router.mjs";
import { startMotion } from "../motion/engine.mjs";
import { startAsk, askBind } from "../features/ask.mjs";
import { startStory } from "../features/story-player.mjs";
import { rideShow } from "../features/ride.mjs";
import "../features/page-links.mjs";
import "../features/copy-email.mjs";
import { renderFooter } from "../views/footer.mjs";
import { markMenu } from "../normal/menu.mjs";
import { viewHome } from "./home.mjs";
import { viewNew } from "./pages.mjs";
import { setBoard } from "../keyboard/keys.mjs";
import { NEW_BOARD } from "./board.mjs";
import { useColourIcons } from "./icons.mjs";
import { pageOfKey } from "./work.mjs";

setBoard(NEW_BOARD);
useColourIcons();

function showRide() { rideShow((window.location.hash || "#/") === "#/"); }

/* the keys the page names really work, here as on the keyboard */
document.addEventListener("keydown", function (e) {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat || dialogOpen()) return;
  if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
  if ((window.location.hash || "#/") !== "#/") return;
  var page = pageOfKey(e.code);
  if (page) window.location.hash = page;
});
// a jump within the page: its address belongs to the router
document.addEventListener("click", function (e) {
  var link = e.target.closest("[data-to]"), target = link && el(link.getAttribute("data-to"));
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
});

startAsk();
startStory();
startMotion();
startRouter({
  view: function (route) { return route === "#/" ? viewHome() : viewNew(route); },
  leaving: showRide,
  drawn: function () {},
  shown: function (route) { askBind("Ask about my work"); markMenu(route); },
  scrollTo: function (y) { window.scrollTo({ top: y, behavior: "instant" }); },
  landed: function () { return false; }
});
// below the page, so it need not hold up the first paint
setTimeout(function () { renderFooter("3D hands on the ride:"); showRide(); }, 0);
