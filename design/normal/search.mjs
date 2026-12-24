import { PROFILE } from "../content/profile.mjs";
import { WORK } from "../content/work.mjs";
import { SITES } from "../content/products.mjs";
import { MENU } from "../content/sections.mjs";
import { esc, el } from "../core/dom.mjs";
import { storyOpen } from "../features/story-player.mjs";
import { addDialog, closeTransient, dialogOpen } from "../core/dialogs.mjs";
import { celebrate } from "../core/celebrate.mjs";
import { copyText, copyStatus } from "../features/copy-email.mjs";
import { mapListOpen, closeMapList } from "./page-map.mjs";
import { isLight, setTheme } from "../core/theme.mjs";

/* Quick search: ⌘K, Ctrl+K or "/" opens it. The pattern is cmdk's; no
   opening animation, since a keyboard action should answer at once. */
var find = null, findReturn = null;
function findItems() {
  var items = [], seen = {};
  var go = function (label, note, hash, words) {
    if (seen[hash]) return;
    seen[hash] = true;
    items.push({ label: label, note: note, words: words || "", run: function () { window.location.hash = hash; } });
  };
  MENU.forEach(function (group) {
    group.items.forEach(function (i) {
      if (i.path.indexOf("#/work/") !== 0 && i.path.charAt(0) === "#") go(i.label, "Page", i.path, i.note);
    });
  });
  WORK.forEach(function (w) { go(w.org + " case study", w.role, "#/work/" + w.slug, w.title + " " + w.line); });
  SITES.forEach(function (s) { items.push({ label: s.name, note: "Live site", words: s.url, run: function () { window.open(s.url, "_blank", "noopener"); } }); });
  items.push({ label: "Download résumé", note: "Google Drive", words: "cv resume pdf", run: function () { window.open(PROFILE.resume, "_blank", "noopener"); } });
  items.push({ label: "Copy email address", note: "Contact", words: "mail contact " + PROFILE.email, run: function () { copyText(PROFILE.email, function () { copyStatus.textContent = "Copied"; celebrate(el("findBtn")); }, function () { window.location.href = "mailto:" + PROFILE.email; }); } });
  items.push({ label: "Hear my story", note: "Video", words: "film video watch", run: function () { storyOpen(); } });
  items.push({ label: isLight() ? "Switch to dark" : "Switch to light", note: "Theme", words: "theme light dark mode", run: function () { setTheme(!isLight()); } });
  items.push({ label: "Interactive keyboard version", note: "3D", words: "interactive keyboard 3d", run: function () { window.location.href = "./#/"; } });
  return items;
}
function findClose() {
  if (!find) return;
  find.scrim.remove();
  find = null;
  if (findReturn && findReturn.focus && findReturn.isConnected) findReturn.focus({ preventScroll: true });
}
function findPick(i) {
  var item = find && find.shown[i];
  if (!item) return;
  findClose();
  item.run();
}
function findDraw() {
  var words = find.input.value.toLowerCase().split(/\s+/).filter(Boolean);
  find.shown = find.items.filter(function (it) {
    var hay = (it.label + " " + it.note + " " + it.words).toLowerCase();
    return words.every(function (w) { return hay.indexOf(w) >= 0; });
  });
  // a name that starts with what was typed comes first
  var q = words.join(" ");
  if (q) find.shown.sort(function (a, b) { return (b.label.toLowerCase().indexOf(q) === 0) - (a.label.toLowerCase().indexOf(q) === 0); });
  find.at = 0;
  find.list.innerHTML = find.shown.map(function (it, i) {
    return '<li role="option" id="find-' + i + '" data-pick="' + i + '" aria-selected="' + (i === 0) + '"><span>' + esc(it.label) + '</span><small>' + esc(it.note) + '</small></li>';
  }).join("");
  find.none.hidden = find.shown.length > 0;
  find.input.setAttribute("aria-activedescendant", find.shown.length ? "find-0" : "");
}
function findMove(step) {
  if (!find.shown.length) return;
  find.at = (find.at + step + find.shown.length) % find.shown.length;
  Array.prototype.forEach.call(find.list.children, function (li, i) { li.setAttribute("aria-selected", i === find.at); });
  find.input.setAttribute("aria-activedescendant", "find-" + find.at);
  find.list.children[find.at].scrollIntoView({ block: "nearest" });
}
function findOpen() {
  // not over another dialog, nor while the desk's loader is up
  if (find || dialogOpen() || el("vload")) return;
  closeTransient();
  findReturn = document.activeElement;
  var scrim = document.createElement("div");
  scrim.className = "find-scrim";
  scrim.innerHTML = '<div class="find-box" role="dialog" aria-modal="true" aria-label="Search this site">' +
    '<input type="text" role="combobox" aria-expanded="true" aria-controls="findList" aria-label="Search pages, work and actions" placeholder="Search pages, work and actions" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<ul class="find-list" id="findList" role="listbox"></ul><p class="find-none" hidden>Nothing by that name. Try "work" or "résumé".</p></div>';
  document.body.appendChild(scrim);
  find = { scrim: scrim, input: scrim.querySelector("input"), list: scrim.querySelector("ul"), none: scrim.querySelector(".find-none"), items: findItems(), shown: [], at: 0 };
  find.input.addEventListener("input", findDraw);
  scrim.addEventListener("click", function (e) {
    if (e.target === scrim) { findClose(); return; }
    var li = e.target.closest("[data-pick]");
    if (li) findPick(+li.getAttribute("data-pick"));
  });
  findDraw();
  find.input.focus();
}
addDialog({ root: function () { return find.scrim; }, isOpen: function () { return !!find; }, close: findClose, transient: true });
// capture: an open search answers its own keys before anything else sees them
document.addEventListener("keydown", function (e) {
  if (find) {
    if (e.key === "Escape") findClose();
    else if (e.key === "ArrowDown") findMove(1);
    else if (e.key === "ArrowUp") findMove(-1);
    else if (e.key === "Enter") findPick(find.at);
    else if (e.key === "Tab") { /* one field: focus stays in it */ }
    else { e.stopPropagation(); return; }
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
  var chord = (e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "k" || e.key === "K");
  var slash = e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
  if (chord || slash) { e.preventDefault(); findOpen(); return; }
  if (e.key === "Escape" && mapListOpen()) closeMapList(true);
}, true);
if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) el("findBtn").querySelector("[data-mod]").textContent = "Ctrl K";
el("findBtn").addEventListener("click", findOpen);
/* phones and tablets reach the same search from the menu */
var drawerFind = document.createElement("button");
drawerFind.type = "button";
drawerFind.className = "drawer-find";
drawerFind.innerHTML = "<span>Search this site</span><span aria-hidden=\"true\">⌕</span>";
drawerFind.addEventListener("click", findOpen);
el("navBody").parentNode.insertBefore(drawerFind, el("navBody"));
