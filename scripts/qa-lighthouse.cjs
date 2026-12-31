#!/usr/bin/env node
/**
 * Lighthouse, the engine behind Google PageSpeed Insights, on the built
 * start page, mobile and desktop, with Playwright's own Chromium.
 *
 *   node scripts/qa-lighthouse.cjs [--strict]
 *   QA_PAGE=normal.html node scripts/qa-lighthouse.cjs   (the normal version)
 *
 * Prints the four category scores, the Core Web Vitals and the audits that
 * cost the most. With --strict it fails below the targets: Performance 90 on
 * mobile and 95 on desktop, and 95 for Accessibility, Best Practices and SEO.
 *
 * Lighthouse is not a dependency of the site: it runs through npx (free,
 * Apache-2.0), or LIGHTHOUSE_BIN names an installed copy. Serves docs/
 * itself, compressed as the host serves it; QA_BASE_URL points it at a
 * deployed copy instead.
 */
const { chromium } = require("playwright");
const { serveDocs } = require("./lib/browser.cjs");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const strict = process.argv.includes("--strict");
const TARGETS = {
  mobile: { performance: 90, accessibility: 95, "best-practices": 95, seo: 95 },
  desktop: { performance: 95, accessibility: 95, "best-practices": 95, seo: 95 },
};
const VITALS = ["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index"];

// async on purpose: the static server runs in this process, and a
// synchronous child would stop it answering Lighthouse's requests
async function lighthouse(url, preset, out) {
  const args = [url, "--quiet", "--output=json", "--output-path=" + out, "--only-categories=performance,accessibility,best-practices,seo",
    "--chrome-flags=--headless=new --no-sandbox"];
  if (preset === "desktop") args.push("--preset=desktop");
  const env = Object.assign({}, process.env, { CHROME_PATH: process.env.CHROMIUM_EXECUTABLE_PATH || chromium.executablePath() });
  const bin = process.env.LIGHTHOUSE_BIN;
  await promisify(execFile)(bin || "npx", bin ? args : ["--yes", "lighthouse@12", ...args], { env, maxBuffer: 64 << 20 });
  return JSON.parse(fs.readFileSync(out, "utf8"));
}

(async () => {
  const { server, base } = await serveDocs();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lighthouse-"));
  let failed = false;
  try {
    for (const preset of ["mobile", "desktop"]) {
      const r = await lighthouse(base + (process.env.QA_PAGE || ""), preset, path.join(dir, preset + ".json"));
      const scores = Object.fromEntries(Object.entries(r.categories).map(([k, c]) => [k, Math.round(c.score * 100)]));
      console.log(`\n${preset}: ` + Object.entries(scores).map(([k, v]) => `${k} ${v}`).join(", "));
      console.log("  " + VITALS.map(id => `${r.audits[id].title}: ${r.audits[id].displayValue}`).join("; "));
      const costly = Object.values(r.audits)
        .filter(a => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "manual" && a.scoreDisplayMode !== "notApplicable")
        .sort((a, b) => a.score - b.score)
        .slice(0, 8);
      for (const a of costly) console.log(`  - ${a.title}${a.displayValue ? " (" + a.displayValue + ")" : ""}`);
      for (const [k, min] of Object.entries(TARGETS[preset])) {
        if (!(scores[k] >= min)) { failed = true; console.log(`  below target: ${k} ${scores[k]} < ${min}`); }
      }
    }
  } finally {
    if (server) server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  if (failed && strict) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
