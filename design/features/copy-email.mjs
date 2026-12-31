import { PROFILE } from "../content/profile.mjs";
import { celebrate } from "../core/celebrate.mjs";

export function copyText(text, done, failed) {
  function fallback() {
    var box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(box);
    box.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    box.remove();
    (ok ? done : failed)();
  }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
  else fallback();
}

export var copyStatus = document.createElement("p");
copyStatus.className = "sr-only";
copyStatus.setAttribute("role", "status");
document.body.appendChild(copyStatus);
export function copyEmail(button) {
  var label = button.querySelector("[data-copy-label]") || button;
  if (button.getAttribute("data-copied")) return;
  var was = label.textContent;
  function say(words) {
    label.textContent = words;
    copyStatus.textContent = words;
    button.setAttribute("data-copied", "1");
    setTimeout(function () { label.textContent = was; button.removeAttribute("data-copied"); copyStatus.textContent = ""; }, 2000);
  }
  copyText(PROFILE.email, function () { say("Copied ✓"); celebrate(button); },
    function () { say(PROFILE.email); });
}
