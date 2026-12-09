/* The film's two typefaces, loaded from public/fonts (render.mjs copies them
   there from @fontsource): Inter for labels, Fraunces for headlines. */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const faces: [string, string, string][] = [
  ["Inter", "500", "inter-latin-500-normal.woff2"],
  ["Inter", "600", "inter-latin-600-normal.woff2"],
  ["Inter", "700", "inter-latin-700-normal.woff2"],
  ["Inter", "800", "inter-latin-800-normal.woff2"],
  ["Fraunces", "600", "fraunces-latin-600-normal.woff2"],
  ["Fraunces", "700", "fraunces-latin-700-normal.woff2"],
];

export const fontsReady = Promise.all(
  faces.map(([family, weight, file]) => loadFont({ family, weight, url: staticFile(`fonts/${file}`), format: "woff2" })),
);
