#!/usr/bin/env node
/**
 * Builds the site in design/ into docs/, which the host serves as it is.
 *
 *   design/pages/keyboard.html -> docs/index.html   the keyboard, the start page
 *   design/pages/normal.html   -> docs/normal.html  the normal version
 *   design/pages/desk.html     -> docs/desk.html    its older opening
 *   design/pages/new.html      -> docs/new.html       the redesign: the keyboard
 *   design/pages/new-read.html -> docs/new-read.html  the redesign: the quick read
 *
 * A page lists what it is made of: parts to include, stylesheets, one module.
 * The styles are minified and inlined, so the first paint waits for nothing.
 * The modules are bundled together, so code that two pages share is one file
 * a visitor downloads once, and what is behind an import() (the 3D scenes,
 * confetti, the hand-drawn underline) arrives only when it is needed.
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import CleanCSS from "clean-css";
import { build as esbuild, transform } from "esbuild";

import { PROFILE } from "../design/content/profile.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const at = (...parts) => resolve(root, ...parts);
const PAGES = { "keyboard.html": "index.html", "normal.html": "normal.html", "desk.html": "desk.html", "new.html": "new.html", "new-read.html": "new-read.html" };

// All deployments name the public address, SITE_URL can override it. It is the
// one the host serves: avinashg.tech only redirects to it, and a canonical
// address that redirects tells a search engine two different things.
const SITE_URL = new URL(process.env.SITE_URL || "https://www.avinashg.tech/").href;
const FACTS = {
  siteUrl: SITE_URL,
  description: "Avinash Garudapalli - AI product manager. Voice AI, generative and " +
    "agentic products, and the business case underneath them.",
  resumeUrl: PROFILE.resume, email: PROFILE.email, linkedin: PROFILE.linkedin,
};

/* ---------- media ----------
   Every image, video and caption file in these folders is published, so
   adding one needs no edit here. The narration's per-line recordings (the
   film's source) and the captioned copy made for sharing stay in assets/.
   Old copies are cleared first, so a file deleted from assets/ does not live
   on in docs/. */
function publishMedia() {
  rmSync(at("docs/images"), { recursive: true, force: true });
  for (const dir of ["", "logos", "places", "story", "desk", "icons"]) {
    const from = at("assets/images", dir), to = at("docs/images", dir);
    mkdirSync(to, { recursive: true });
    for (const name of readdirSync(from)) {
      if (/\.(webp|svg|png|jpe?g|mp4|webm|vtt)$/i.test(name) && name !== "film-captioned.mp4") copyFileSync(resolve(from, name), resolve(to, name));
    }
  }
  copyFileSync(at("assets/images/icons/LICENSE.md"), at("docs/images/icons/LICENSE.md"));
  // the hands are the MIT-licensed WebXR generic hand (Amazon, 2019)
  const hands = at("node_modules/@webxr-input-profiles/assets/dist/profiles/generic-hand");
  mkdirSync(at("docs/images/hands"), { recursive: true });
  for (const side of ["left", "right"]) copyFileSync(resolve(hands, side + ".glb"), at("docs/images/hands", side + ".glb"));
  copyFileSync(resolve(hands, "../../../LICENSE.md"), at("docs/images/hands/LICENSE.md"));
}

/* ---------- scripts ----------
   Everything in vendor/ is cached for a year, so every address there changes
   with its content: bundled files carry a hash, copied ones a ?v=. */
const vendorDir = at("docs/vendor");
async function bundle(entries) {
  const { metafile } = await esbuild({
    entryPoints: entries, outdir: vendorDir, entryNames: "[dir]-[hash]", chunkNames: "[name]-[hash]", outbase: at("design"),
    bundle: true, splitting: true, format: "esm", minify: true, target: "es2020", legalComments: "none", metafile: true, logLevel: "warning",
    absWorkingDir: root,
  });
  const outputs = metafile.outputs, page = (file) => relative("docs", file);
  /* a file and all it imports up front, itself first */
  const withImports = (file, seen = []) => {
    if (!seen.includes(file)) {
      seen.push(file);
      for (const i of outputs[file].imports) if (i.kind === "import-statement") withImports(i.path, seen);
    }
    return seen;
  };
  const outputOf = (source) => {
    const found = Object.keys(outputs).find((o) => outputs[o].entryPoint === relative(root, source));
    if (!found) throw new Error(`nothing was bundled from ${source}`);
    return found;
  };
  return { files: (source) => withImports(outputOf(source)).map(page) };
}
function vendored(file) {
  const bytes = readFileSync(file);
  copyFileSync(file, resolve(vendorDir, basename(file)));
  return `vendor/${basename(file)}?v=${createHash("sha256").update(bytes).digest("hex").slice(0, 8)}`;
}

/* ---------- styles ----------
   A rule typed inside another rule's braces is valid nested CSS to a browser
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
function minifyCss(css, file) {
  checkCss(css, file);
  const result = new CleanCSS({ level: 1 }).minify(css);
  if (result.errors.length) throw new Error(`${file}: ${result.errors.join("\n")}`);
  return result.styles;
}

/* ---------- pages ---------- */
const pagesDir = at("design/pages");
const source = (path) => readFileSync(resolve(pagesDir, path), "utf8");
const include = (html) => html.replace(/<!-- include (\S+) -->\n?/g, (_, path) => include(source(path)));
const moduleOf = (html) => /<script type="module" src="([^"]+)"><\/script>/.exec(html)[1];

async function buildPage(name, bundled) {
  let html = include(source(name));
  const css = [], links = /<link rel="stylesheet" href="([^"]+)">\n/g;
  for (const [, path] of html.matchAll(links)) css.push(minifyCss(source(path), path));
  const main = moduleOf(html), files = bundled.files(resolve(pagesDir, main));
  // a function each time: a replacement string treats $' and $& as patterns,
  // and minified code can hold them
  let styled = false;
  html = html.replace(links, () => (styled ? "" : ((styled = true), `<style>${css.join("")}</style>\n`)));
  html = html.replace(/<script type="module"[^>]*><\/script>/, () =>
    files.slice(1).map((f) => `<link rel="modulepreload" href="${f}">\n`).join("") + `<script type="module" src="${files[0]}"></script>`);
  html = html.replace(/(<script defer src=")([^"]+)/g, (_, tag, path) => tag + vendored(resolve(pagesDir, path)));
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, path) => `<script>${source(path)}</script>`);
  html = html.replace(/\{\{(\w+)\}\}/g, (_, fact) => {
    if (fact === "sceneChunks") return JSON.stringify(bundled.files(at("design/scenes/kb-scene.mjs")).filter((f) => !files.includes(f)));
    if (fact === "fontUrl") return vendored(at("node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2"));
    if (!(fact in FACTS)) throw new Error(`${name}: no fact called ${fact}`);
    return FACTS[fact];
  });
  html = html.replace(/<!--[\s\S]*?-->\n?/g, "");
  for (const [whole, code] of [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]) {
    const small = await transform(code, { minify: true, target: "es2017" });
    html = html.replace(whole, () => `<script>${small.code.trim()}</script>`);
  }
  writeFileSync(at("docs", PAGES[name]), html);
  console.log(`built docs/${PAGES[name]} (${(html.length / 1024).toFixed(1)} KB)`);
}

publishMedia();
rmSync(vendorDir, { recursive: true, force: true });
mkdirSync(vendorDir, { recursive: true });
// the redesign's typeface, under the SIL Open Font License, which travels with it
copyFileSync(at("node_modules/@fontsource-variable/instrument-sans/LICENSE"), resolve(vendorDir, "instrument-sans-LICENSE.txt"));
const bundled = await bundle(Object.keys(PAGES).map((name) => resolve(pagesDir, moduleOf(source(name)))));
for (const name of Object.keys(PAGES)) await buildPage(name, bundled);

/* what the host answers with at an address that is not there, and what it
   tells crawlers; both work at any depth, so their links start at the root */
writeFileSync(at("docs/404.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nothing at that address - Avinash Garudapalli</title>
<meta name="robots" content="noindex">
<style>
body { margin: 0; min-height: 100vh; display: grid; place-content: center; gap: 16px; padding: 24px; box-sizing: border-box; background: #161412; color: #f1ebe1; font: 17px/1.55 system-ui, sans-serif; }
h1 { margin: 0; font-size: clamp(1.8rem, 6vw, 2.8rem); font-weight: 500; line-height: 1.1; }
p { margin: 0; max-width: 34rem; color: #b7afa3; }
a { color: #8ccbac; display: inline-block; padding: 10px 16px 10px 0; }
</style>
</head>
<body>
<h1>Nothing at that address</h1>
<p>The page may have moved. Everything on this site starts from the first page.</p>
<p><a href="/">Go to the start</a><a href="/#/work">See the work</a><a href="mailto:${PROFILE.email}">Email me</a></p>
</body>
</html>
`);
writeFileSync(at("docs/robots.txt"), "User-agent: *\nAllow: /\n");

/* The keyboard had its own address, /v2.html, while it was being made. Links
   to it still work: they open the start page, on the same section. */
writeFileSync(at("docs/v2.html"), `<!doctype html>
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
