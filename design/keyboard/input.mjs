import { dialogOpen } from "../core/dialogs.mjs";
import { keyByCode } from "./keys.mjs";
import { atHome, press, offer, step, goTo, gliding, stopMoving } from "./stage.mjs";

/* The visitor's own keyboard does what the one on screen does: a key opens
   its part of the site, the paging keys step along the board, and Esc closes
   a page or goes back to the desk. close: how a page is closed. */
var MODIFIERS = { Shift: "ShiftLeft", Control: "ControlLeft", Alt: "AltLeft" };

function typing(t) {
  return !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
}
// the key a physical key means: letters by the character they type, so
// other layouts work; the number pad by position, mirrored on the digits
// unless the number row holds keys of its own
function meant(e) {
  var c = e.code;
  if (/^Digit\d$/.test(c) && !keyByCode("Digit1")) c = "Numpad" + c.slice(5);
  if (c === "Period" || c === "NumpadComma") c = "NumpadDecimal";
  if (/^Numpad|^Digit|^F[1-4]$/.test(c)) return keyByCode(c);
  var letter = (e.key || "").toLowerCase();
  return /^[a-z]$/.test(letter) ? keyByCode("Key" + letter.toUpperCase()) : null;
}

export function startInput(close) {
  var modifier = null, closedAt = 0;

  // capture: this runs before a dialog's own Esc closes it, so that Esc is
  // the dialog's alone
  document.addEventListener("keydown", function (e) {
    if (modifier && !MODIFIERS[e.key]) modifier.clean = false;
    if (dialogOpen() || typing(e.target)) return;
    // Esc: closes an open page first; on the keyboard it goes to the top,
    // but not straight after a close
    if (e.key === "Escape") {
      if (!atHome()) { e.preventDefault(); close(); closedAt = Date.now(); return; }
      if (stopMoving()) return;
      if (Date.now() - closedAt >= 600 && !e.repeat) press("top");
      return;
    }
    if (!atHome() || e.repeat) return;
    if (MODIFIERS[e.key]) { modifier = { key: e.key, clean: true }; return; }
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (e.code === "Slash" || e.code === "NumpadDivide") { e.preventDefault(); press("ask"); return; }
    var onBoard = !e.target || e.target === document.body || e.target === document.documentElement;
    // Space and Enter, on a board that gives them something to do
    var big = onBoard && /^(Space|Enter)$/.test(e.code) && keyByCode(e.code);
    if (big) { e.preventDefault(); press(big.id); return; }
    // paging keys move one key at a time, the way the wheel does
    if (gliding() && onBoard) {
      // by code, not key: with NumLock off the numpad sends Home, PageUp and the arrows too
      var dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, Space: 1 }[e.code];
      if (dir) { e.preventDefault(); step(dir); return; }
      if (e.code === "Home" || e.code === "End") { e.preventDefault(); goTo(e.code === "Home" ? 0 : "last"); return; }
    }
    // Enter and Space keep working on buttons, links and the page scroll
    if (e.code === "Space" || (e.code === "Enter" && e.target && e.target.tagName !== "BODY")) return;
    var k = meant(e);
    if (!k) return;
    e.preventDefault();
    press(k.id);
  }, true);

  document.addEventListener("keyup", function (e) {
    var m = modifier; modifier = null;
    if (!m || m.key !== e.key || !m.clean) return;
    if (dialogOpen() || typing(e.target) || !atHome()) return;
    var k = keyByCode(MODIFIERS[e.key]);
    if (!k) return;
    // Alt on its own would open the window menu in some browsers
    e.preventDefault();
    if (k.id === "linkedin") offer(k.id);
    else press(k.id);
  });
  // a modifier used with the mouse, the wheel or another window is not a shortcut
  function spoil() { modifier = null; }
  ["pointerdown", "wheel"].forEach(function (t) { window.addEventListener(t, spoil, { passive: true, capture: true }); });
  window.addEventListener("blur", spoil);
  document.addEventListener("visibilitychange", spoil);
}
