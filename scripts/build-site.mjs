#!/usr/bin/env node
/**
 * Wraps the portfolio's two sources into standalone pages for the host.
 *
 *   design/v2/avinash-laptop.html  -> docs/index.html   the keyboard, the start page
 *   design/avinash-console.html    -> docs/normal.html  the normal version
 *
 * Both are authored as fragments because the Claude Artifact host supplies the
 * document shell. The site's own host does not, so the viewport meta in
 * particular has to be added here or phones render the site at a 980px
 * fallback width.
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { minify } from "terser";
import CleanCSS from "clean-css";
import { createRequire } from "node:module";

const { resumeUrl, storyFilm } = createRequire(import.meta.url)("./lib/site.cjs");

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(root, "design/avinash-console.html");
const OUT = resolve(root, "docs/normal.html");
const KB_SRC = resolve(root, "design/v2/avinash-laptop.html");
const KB_OUT = resolve(root, "docs/index.html");

const RESUME_URL = resumeUrl(readFileSync(SRC, "utf8"));
mkdirSync(resolve(root, "docs/images"), { recursive: true });
for (const image of ["avinash-portrait.webp", "avinash-portrait-480.webp", "avinash-portrait-768.webp", "avinash-portrait-glitch-480.webp", "avinash-portrait-glitch-768.webp", "avinash-portrait-glitch-960.webp", "share-card.jpg"]) {
  copyFileSync(resolve(root, "assets/images", image), resolve(root, "docs/images", image));
}
/* Organisation logos, place photographs, the desk's opening pictures, and
   story mode's film, poster and captions: every image, video and caption
   file in these folders is published, so adding one needs no edit here. The
   narration's per-line recordings (the film's source) and the captioned
   copy made for sharing stay in assets/. Stale copies are cleared first so
   a file deleted from assets/ does not live on in docs/. */
for (const dir of ["logos", "places", "story", "desk"]) {
  const from = resolve(root, "assets/images", dir);
  const to = resolve(root, "docs/images", dir);
  rmSync(to, { recursive: true, force: true });
  if (!existsSync(from)) continue;
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    if (/\.(webp|svg|png|jpe?g|mp4|webm|vtt)$/i.test(name) && name !== "film-captioned.mp4") copyFileSync(resolve(from, name), resolve(to, name));
  }
}

/* GSAP is vendored rather than fetched.
 *
 * The source carries CDN URLs because it is also previewed as a fragment in
 * the Claude Artifact host, which has no build step to rewrite anything. The
 * deployed site should not depend on a third party staying up, and the QA
 * harness loads the built file over file:// with no network at all - a CDN
 * script there would silently fail and every motion assertion would go with
 * it. So the build copies the exact installed version next to the page and
 * points the tags at it. Version drift is impossible: these are the same
 * files npm resolved, not a URL that might serve something else later.
 */
/* [ file inside node_modules, name written to docs/vendor/, exact CDN URL in
   the source ]. The CDN URL is listed rather than derived: SplitType ships at
   /umd/index.min.js but is vendored under a descriptive name, so anything that
   infers one from the other silently stops matching. */
const VENDOR = [
  ["gsap/dist/gsap.min.js", "gsap.min.js",
   "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"],
  ["gsap/dist/ScrollTrigger.min.js", "ScrollTrigger.min.js",
   "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js"],
  // loaded on first use only: an underline in the hero (main page), and a
  // burst of confetti on the rare moments worth it
  ["canvas-confetti/dist/confetti.browser.js", "confetti.browser.js",
   "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.js"],
  ["rough-notation/lib/rough-notation.iife.js", "rough-notation.iife.js",
   "https://cdn.jsdelivr.net/npm/rough-notation@0.5.1/lib/rough-notation.iife.js", "main only"],
];
const vendorDir = resolve(root, "docs/vendor");
mkdirSync(vendorDir, { recursive: true });
for (const [from, to] of VENDOR) copyFileSync(resolve(root, "node_modules", from), resolve(vendorDir, to));
function vendorize(body, isMain) {
  for (const [, to, cdn, only] of VENDOR) {
    if (only && !isMain && !body.includes(cdn)) continue;
    if (!body.includes(cdn)) {
      throw new Error(`vendored ${to} but the source never referenced ${cdn}`);
    }
    // the version rides in the URL, so the host can cache these for a year
    // and an upgrade is still fetched at once
    body = body.split(cdn).join("vendor/" + to + "?v=" + /@([^/]+)\//.exec(cdn)[1]);
  }
  if (body.includes("cdn.jsdelivr.net")) {
    throw new Error("a CDN URL survived vendoring - add it to VENDOR or fix the version in the source");
  }
  return body;
}

/* The 3D scenes are ES modules bundled with three.js, and the hands are the
   MIT-licensed WebXR generic hand (Amazon, 2019). Each bundle's URL carries
   its content hash because /vendor/ is cached for a year: a hand-written
   version would serve a stale scene after a change. The keyboard page gets
   the keyboard and the ride in one bundle; the normal page gets the ride
   alone, loaded only when the footer ride nears the screen. */
async function bundleScene(entry, file, globalName) {
  const { build: esbuild } = await import("esbuild");
  await esbuild({
    entryPoints: [resolve(root, entry)],
    bundle: true, minify: true, format: "iife", globalName,
    target: "es2019", outfile: resolve(vendorDir, file), logLevel: "warning",
  });
  const hands = resolve(root, "node_modules/@webxr-input-profiles/assets/dist/profiles/generic-hand");
  mkdirSync(resolve(root, "docs/images/v2"), { recursive: true });
  for (const side of ["left", "right"]) copyFileSync(resolve(hands, side + ".glb"), resolve(root, "docs/images/v2/hand-" + side + ".glb"));
  copyFileSync(resolve(hands, "../../../LICENSE.md"), resolve(root, "docs/images/v2/HAND-LICENSE.md"));
  return createHash("sha256").update(readFileSync(resolve(vendorDir, file))).digest("hex").slice(0, 10);
}
function stampHash(name, placeholder, hash) {
  return (body) => {
    if (!body.includes(placeholder)) throw new Error(name + " no longer loads its scene bundle with ?v=" + placeholder);
    return body.split(placeholder).join(hash);
  };
}

/* The keyboard page is a copy of the main source, so facts written once in the
   main source must match there: a stale résumé link or film would ship
   silently. */
function checkV2Facts(v2) {
  const main = readFileSync(SRC, "utf8");
  if (resumeUrl(v2) !== RESUME_URL) throw new Error("design/v2/avinash-laptop.html: RESUME_URL differs from the main source");
  if (JSON.stringify(storyFilm(v2)) !== JSON.stringify(storyFilm(main))) throw new Error("design/v2/avinash-laptop.html: STORY_FILM differs from the main source");
}

for (const obsolete of ["vendor/kb-scene.js", "vendor/SplitText.min.js", "vendor/ScrambleTextPlugin.min.js", "images/avinash-portrait-glitch.gif"]) {
  rmSync(resolve(root, "docs", obsolete), { force: true });
}

const DESCRIPTION =
  "Avinash Garudapalli - AI product manager. Voice AI, generative and " +
  "agentic products, and the business case underneath them.";

// All deployments name the preferred public domain; SITE_URL can override it.
const SITE_URL = new URL(
  process.env.SITE_URL || "https://avinashg.tech/"
).href;

/* A rule typed inside another rule's braces is valid nested CSS to a browser
   but not to the minifier, which then drops the outer rule's layout: the
   footer's links once ran together that way. Fail the build instead. */
function checkCss(css, file) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/g, '""');
  const open = [];
  let prelude = "";
  for (const ch of text) {
    if (ch === "{") {
      if (open.length && !open[open.length - 1]) throw new Error(`${file}: "${prelude.trim()}" is nested inside another CSS rule`);
      open.push(prelude.trim().startsWith("@"));
      prelude = "";
    } else if (ch === "}") { open.pop(); prelude = ""; }
    else if (ch === ";") prelude = "";
    else prelude += ch;
  }
}

async function build(src, out, edit) {
const source = readFileSync(src, "utf8");
for (const [, css] of source.matchAll(/<style>([\s\S]*?)<\/style>/g)) checkCss(css, src);
let body = vendorize(source, src === SRC);
if (edit) body = edit(body);
let page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${DESCRIPTION}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${SITE_URL}">
<meta property="og:url" content="${SITE_URL}">
<meta property="og:title" content="Avinash Garudapalli">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:type" content="website">
<meta property="og:image" content="${new URL("images/share-card.jpg", SITE_URL).href}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Avinash Garudapalli - AI product manager">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='%23000000'/><circle cx='16' cy='16' r='7' fill='%2379B397'/></svg>">
<style>
  :root { color-scheme: dark; }
  html, body { margin: 0; }
  /* The intro lives at the very top of the page, so any swipe that ran past
     the top edge fired Chrome's pull-to-refresh and reloaded the whole site
     mid-animation - caught on a real phone recording, where it looked like the
     intro randomly restarting. overscroll-behavior does not make html a scroll
     container, so unlike overflow-x: clip it leaves position: sticky alone. */
  html { overscroll-behavior-y: none; }

  img { max-width: 100%; }
  [hidden] { display: none !important; }
</style>
</head>
<body>
${body}
<noscript>
<style>.kbs, .kbs-veil, .kbs-dock, .kbs-dock-fade, .kbs-tools, .stage, .vload, .topbar, #spacer, #view, .site-footer, .edge-rail, .intro-resume { display: none !important; } .offline-profile { max-width: 760px; margin: 60px auto; padding: 24px; color: #f4f4f4; font: 18px/1.6 system-ui, sans-serif; } .offline-profile a { color: #79B397; display: inline-block; margin: 10px 18px 10px 0; }</style>
<main class="offline-profile">
<h1>Avinash Garudapalli - AI Product Manager</h1>
<p>Enterprise Voice AI product work and end-to-end business ownership at Nosh House Cafe.</p>
<p>Enable JavaScript to explore the interactive case studies. You can also read the résumé or contact me directly.</p>
<a target="_blank" rel="noopener noreferrer" href="${RESUME_URL}">Download résumé</a>
<a href="mailto:avinashdev.garudapalli2027@mastersunion.org">Email Avinash</a>
<a target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/avinashdevg/">LinkedIn</a>
</main>
</noscript>
</body>
</html>
`;

// Compress only the published output; the authored source stays readable.
page = page.replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => {
  const result = new CleanCSS({ level: 1 }).minify(css);
  if (result.errors.length) throw new Error(result.errors.join("\n"));
  return "<style>" + result.styles + "</style>";
});
const inlineScripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
for (const match of inlineScripts) {
  const result = await minify(match[1], { format: { inline_script: true, comments: false } });
  // A function, not a string: a replacement string treats $' $` $& as
  // patterns, and minified code can contain them (null===$'...' did once).
  page = page.replace(match[0], () => "<script>" + result.code + "</script>");
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, page);
console.log(`built ${out} (${(page.length / 1024).toFixed(1)} KB)`);
}

const rideHash = await bundleScene("design/v2/ride-scene.mjs", "ride-scene.js", "RideScene");
await build(SRC, OUT, stampHash("design/avinash-console.html", "RIDE_SCENE_HASH", rideHash));
checkV2Facts(readFileSync(KB_SRC, "utf8"));
const sceneHash = await bundleScene("design/v2/scene.mjs", "v2-scene.js", "V2Scene");
await build(KB_SRC, KB_OUT, stampHash("design/v2/avinash-laptop.html", "V2_SCENE_HASH", sceneHash));

/* The keyboard had its own address, /v2.html, while it was being made. Links
   to it still work: they open the start page, on the same section. */
writeFileSync(resolve(root, "docs/v2.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Avinash Garudapalli</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE_URL}">
<script>location.replace("./" + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=./"></noscript>
</head>
<body><a href="./">Avinash Garudapalli</a></body>
</html>
`);
