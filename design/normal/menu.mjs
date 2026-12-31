import { PROFILE } from "../content/profile.mjs";
import { MENU } from "../content/sections.mjs";
import { esc, el } from "../core/dom.mjs";
import { addDialog } from "../core/dialogs.mjs";

/* The menu drawer: every section of the site, at every width. */
function renderMenu() {
  el("navBody").innerHTML = MENU.map(function (g) {
    var items = g.items.map(function (i) {
      return '<a class="drawer-link' + (i.path === PROFILE.resume ? ' drawer-download' : '') + '"' + (i.path === PROFILE.resume ? ' id="menuResume"' : '') + ' href="' + i.path + '">' +
        '<span class="dl-name">' + esc(i.label) + '</span>' +
        '<span class="dl-note">' + esc(i.note) + '</span>' +
      '</a>';
    }).join("");
    return g.expandable
      ? '<details class="drawer-projects"><summary>' + esc(g.group) + '</summary>' + items + '</details>'
      : '<div class="drawer-group"><div class="drawer-group-name">' + esc(g.group) + '</div></div>' + items;
  }).join("");
}

var menuOpen = false;
var lastFocus = null;

function openMenu() {
  if (menuOpen) return;
  menuOpen = true;
  lastFocus = document.activeElement;
  el("navScrim").hidden = false;
  var d = el("navDrawer");
  d.setAttribute("aria-hidden", "false");
  // next frame so the transition runs from the closed position
  requestAnimationFrame(function () { d.classList.add("open"); });
  el("navToggle").setAttribute("aria-expanded", "true");
  document.body.classList.add("menu-open");
  el("navClose").focus();
}

function closeMenu() {
  if (!menuOpen) return;
  menuOpen = false;
  var d = el("navDrawer");
  d.classList.remove("open");
  d.setAttribute("aria-hidden", "true");
  el("navScrim").hidden = true;
  el("navToggle").setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

renderMenu();
addDialog({ root: function () { return el("navDrawer"); }, isOpen: function () { return menuOpen; }, close: closeMenu, transient: true });
el("navToggle").addEventListener("click", function () { menuOpen ? closeMenu() : openMenu(); });
el("navClose").addEventListener("click", closeMenu);
el("navScrim").addEventListener("click", closeMenu);

/* the page the visitor is on, marked in the list */
export function markMenu(route) {
  Array.prototype.forEach.call(document.querySelectorAll("#navBody .drawer-link"), function (link) {
    var href = link.getAttribute("href");
    var here = href === "#/" ? route === "#/" : (route === href || route.indexOf(href + "/") === 0 || (href === "#/about" && (route === "#/story" || route === "#/beyond")));
    if (here) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
