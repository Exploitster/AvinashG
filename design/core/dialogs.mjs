/* The dialogs' shared manners: Tab stays inside the open one, Esc belongs to
   the topmost, and one that only helps you move about (the menu) steps aside
   when something else opens or the page changes.

   A dialog: { root: () => node, isOpen: () => bool, close: fn } and,
   optionally, escape: what Esc does when that is not simply closing, key: the
   dialog's own shortcuts, transient: steps aside. */
var dialogs = [];
export function addDialog(dialog) { dialogs.push(dialog); }
export function closeTransient() {
  dialogs.forEach(function (d) { if (d.transient && d.isOpen()) d.close(); });
}

/* is something open that the page behind must not react to? */
export function dialogOpen() {
  return dialogs.some(function (d) { return !d.transient && d.isOpen(); });
}

function trapTab(e, root) {
  var focusable = Array.prototype.filter.call(root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex="0"]'), function (n) {
    return n.getClientRects().length && getComputedStyle(n).visibility !== "hidden";
  });
  var first = focusable[0], last = focusable[focusable.length - 1], at = document.activeElement;
  if (!first) return;
  if (e.shiftKey && (at === first || !root.contains(at))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (at === last || !root.contains(at))) { e.preventDefault(); first.focus(); }
}
document.addEventListener("keydown", function (e) {
  // the last one added sits on top
  for (var i = dialogs.length - 1; i >= 0; i--) {
    var d = dialogs[i];
    if (!d.isOpen()) continue;
    if (e.key === "Tab") trapTab(e, d.root());
    if (e.key === "Escape") { e.preventDefault(); (d.escape || d.close)(); return; }
    if (d.key) d.key(e);
    return;
  }
});
