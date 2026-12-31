import { PROFILE } from "./profile.mjs";
import { WORK } from "./work.mjs";

/* the footer's short list of the main pages */
export var NAV = [
  { path: "#/work", label: "Work" },
  { path: "#/experience", label: "Experience" },
  { path: "#/about", label: "About" },
  { path: PROFILE.resume, label: "Download résumé" },
  { path: "#/contact", label: "Contact" }
];

export var MENU = [
  { group: "Start here", items: [
    { path: "#/", label: "Home", note: "AI product work and business ownership" },
    { path: "#/work", label: "Work", note: "Selected case studies and all projects" },
    { path: "#/experience", label: "Experience", note: "Roles, dates and responsibilities" },
    { path: "#/about", label: "About", note: "Story, education and interests" },
    { path: PROFILE.resume, label: "Download résumé", note: "Open the résumé in Google Drive" },
    { path: "#/contact", label: "Contact", note: "Email, LinkedIn and phone" }
  ] },
  { group: "Project index", expandable: true, items: WORK.map(function (w) {
    return { path: "#/work/" + w.slug, label: w.org, note: w.role };
  }) },
  { group: "Explore further", expandable: true, items: [
    { path: "#/thinking", label: "Product Thinking", note: "How I move from discovery to measurement" },
    { path: "#/lab", label: "Experiments", note: "Live demos, prototypes and concepts" },
    { path: "#/story", label: "Personal story", note: "How I think and learn" },
    { path: "#/beyond", label: "Beyond work", note: "Travel, sport and leadership" }
  ] }
];

/* A place on this site that can be linked to: a page in the menu, the
   on-site résumé, or a case study. Anything else is not a page here. */
var PAGES = ["#/resume", "#/trip", "#/masters-union", "#/role/college-fest", "#/role/aiesec"];
MENU.forEach(function (group) {
  group.items.forEach(function (item) { if (item.path.indexOf("#/") === 0) PAGES.push(item.path); });
});
export function isPage(route) { return PAGES.indexOf(route) >= 0; }
