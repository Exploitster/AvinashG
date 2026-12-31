export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
export function el(id) { return document.getElementById(id); }
export var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
