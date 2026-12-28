import { EXPERIMENTS } from "../content/lab.mjs";
import { RECENT } from "../content/trip.mjs";
import { buildMap } from "../features/capability-map.mjs";
import { secHead } from "../views/parts.mjs";
import { tripJourney } from "../views/trip.mjs";
import { viewLab } from "../views/lab.mjs";
import { workIndex } from "../views/work.mjs";
import { viewCase } from "../views/case.mjs";
import { viewMasters } from "../views/masters.mjs";
import { caseDrawing, projectDrawing } from "./drawings.mjs";
import { featuredWork, liveRows } from "./work.mjs";

/* The pages the redesign draws its own way, on both of its versions; the
   rest are the site's shared ones in new clothes. */
function viewWork() {
  return '<section>' + secHead("Work", "Three jobs, and what changed") + featuredWork() + '</section>' +
    '<section>' + secHead("Live", "Products you can open", "Live on the web, not screenshots.") + liveRows() + '</section>' +
    '<section>' + secHead("Capability", "What each project used", "Pick a project to see the skills it put to work.") + '<div>' + buildMap() + '</div></section>' +
    workIndex(secHead("All work", "Every case study"));
}
export function viewNew(route) {
  if (route === "#/work") return viewWork();
  if (route.indexOf("#/work/") === 0) return viewCase(route.slice(7), caseDrawing);
  if (route === "#/masters-union") return viewMasters(projectDrawing);
  if (route === "#/trip") return '<section>' + secHead("Lately", "What I’ve been up to",
    "One trip, stop by stop: how each stretch went, and what it changed in how I work.") + tripJourney(RECENT[0]) + '</section>';
  var one = /^#\/lab\/(\d+)$/.exec(route), experiment = one && EXPERIMENTS[+one[1]];
  return experiment ? viewLab(experiment) : null;
}
