/* The normal version: the site as pages under a header and a menu. Called
   once by the page that shows it (main.mjs, or desk/main.mjs with the older
   opening in front). */
import { onTheme } from "../core/theme.mjs";
import { startRouter } from "../core/router.mjs";
import { startMotion } from "../motion/engine.mjs";
import { startDust } from "../motion/dust.mjs";
import { startAsk, askBind } from "../features/ask.mjs";
import { startStory } from "../features/story-player.mjs";
import { rideShow } from "../features/ride.mjs";
import "../features/page-links.mjs";
import "../features/spotlight.mjs";
import { renderFooter } from "../views/footer.mjs";
import { viewHome } from "./home.mjs";
import { markMenu } from "./menu.mjs";
import { markInk } from "./ink.mjs";
import { buildMapUi } from "./page-map.mjs";
import "./search.mjs";

export function startNormal() {
  startAsk();
  startStory();
  startMotion();
  renderFooter("3D hands on the ride:");
  startRouter({
    view: function (route) { return route === "#/" ? viewHome() : null; },
    leaving: function () { rideShow((window.location.hash || "#/") === "#/"); },
    drawn: function () {},
    shown: function (route) {
      askBind();
      markMenu(route);
      markInk();
      // after the layout and any pinned road have their real height
      setTimeout(buildMapUi, 250);
    },
    scrollTo: function (y) { window.scrollTo({ top: y, behavior: "instant" }); },
    landed: function () { return false; }
  });
  startDust();
  onTheme(markInk);
}
