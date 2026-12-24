/* The normal version with its older opening: a loader (loader.js, which runs
   on its own before this has arrived), then the zoom into a drawn desk.
   Nothing links here; the address still works for anyone who kept it. */
import { el } from "../core/dom.mjs";
import { startNormal } from "../normal/site.mjs";
import { skipToContent } from "./opening.mjs";

startNormal();

/* what the drawn monitor says once the loader is gone */
function nameTheScreen() {
  el("scName").textContent = "Avinash";
  el("scTag").textContent = "AI Product Manager · Metacognist & Philomath";
  el("scCaret").style.display = "none";
}
var loader = window.__vload;
loader.skipToContent = skipToContent;
loader.ready = true;
if (loader.skipRequested && (window.location.hash || "#/") === "#/") requestAnimationFrame(skipToContent);
if (loader.done) nameTheScreen();
else loader.cbs.push(nameTheScreen);
