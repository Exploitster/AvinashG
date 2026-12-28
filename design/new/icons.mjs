import { drawIconsWith } from "../views/parts.mjs";

/* The redesign's icons: one filled, coloured family (assets/images/icons/). */
export function icon(name, size, cls) {
  return '<img class="ico' + (cls ? " " + cls : "") + '" src="images/icons/' + name + '.svg" alt="" width="' + size + '" height="' + size + '" loading="lazy" decoding="async">';
}
/* the shared pages ask for their small pictures by kind */
var KINDS = { mountain: "tent", award: "trophy", calculator: "calculator", voice: "mic", growth: "growth", clock: "clock", support: "headset", cost: "coins",
  channels: "megaphone", design: "design", board: "board", document: "document", code: "code", ai: "model", map: "map", train: "train", truck: "truck", bus: "bus",
  foot: "walk", home: "home", pin: "pin", weight: "scales", store: "store", workflow: "flow" };
export function useColourIcons() { drawIconsWith(function (kind) { return icon(KINDS[kind] || "flow", 32); }); }
