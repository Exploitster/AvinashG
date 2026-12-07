#!/usr/bin/env node
/**
 * Renders story mode's film: the scenes, infographic cards and narration in
 * design/avinash-console.html, recorded into one video with a caption track.
 *
 *   node scripts/render-story-film.cjs [--max-seconds N] [--python PATH] [--work DIR] [--reuse]
 *
 * Writes, in assets/images/story/:
 *   film.mp4          1280x720 H.264 with AAC narration, fast-start, a key
 *                     frame every two seconds so seeking lands quickly
 *   film-poster.webp  an early frame, shown before the visitor presses play
 *   film.en.vtt       the captions, timed from the recordings
 * and updates STORY_FILM (length, chapter starts and a version for the
 * files' URLs) in the source.
 *
 * How: the page is built with its film engine left in (build-site.mjs
 * --film-render) and opened with ?film-render. Playwright's clock is
 * installed and advanced exactly 1/30 s per frame, and every CSS animation
 * is pinned to that clock, so motion is smooth however slow the machine is.
 * The engine logs when each line of narration starts; the recordings
 * (<chapter>-<line>.mp3, from render-story-voice.py) are mixed in at those
 * times. Captions come from scripts/story-captions.py, which needs the
 * Python environment render-story-voice.py uses (faster-whisper).
 *
 * --max-seconds renders only the start of the film, to check the pipeline
 * quickly; it writes nothing into assets/ and leaves the source alone.
 * A full render takes about half an hour. --reuse with --work DIR skips the
 * recording and encodes again from the frames and timeline an earlier run
 * left in DIR, to change only the encoding.
 */
const { launchBrowser, serveDocs } = require("./lib/browser.cjs");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const STORY = path.join(root, "assets/images/story");
const SRC = path.join(root, "design/avinash-console.html");
const FPS = 30;

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const maxSec = +arg("--max-seconds", 0) || Infinity;
const partial = maxSec !== Infinity;
const python = arg("--python", process.env.STORY_PYTHON || path.join(root, ".tts/bin/python"));
const work = arg("--work") || fs.mkdtempSync(path.join(os.tmpdir(), "story-film-"));
fs.mkdirSync(work, { recursive: true });

function ffmpeg(args, opts) {
  return execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args], Object.assign({ stdio: "inherit" }, opts));
}

async function record() {
  execFileSync(process.execPath, [path.join(root, "scripts/build-site.mjs"), "--film-render"], { stdio: "inherit" });
  const { server, base } = await serveDocs();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.clock.install({ time: new Date("2026-12-01T10:00:00Z") });
    await page.goto(base + "film-render.html?film-render#/contact");
    await page.clock.runFor(3000);
    if (!(await page.evaluate(() => typeof window.__filmStart === "function"))) {
      throw new Error("the page did not enter film-render mode: is the film engine in the source?");
    }
    // stop the clock just ahead of where it is (it is still running), then
    // start the film on it
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);
    await page.evaluate(() => window.__filmStart());

    const raw = path.join(work, "frames.mp4");
    const enc = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", raw], { stdio: ["pipe", "inherit", "inherit"] });
    // Pin every running animation to the virtual clock: each is paused and
    // its time set from the clock, so CSS motion advances in exact frames.
    const step = () => page.evaluate(() => {
      const now = performance.now(), start = window.__anim || (window.__anim = new WeakMap());
      for (const a of document.getAnimations()) {
        if (!start.has(a)) { start.set(a, now - (a.currentTime || 0)); a.pause(); }
        a.currentTime = now - start.get(a);
      }
      return window.__film.ended;
    });
    let frame = 0;
    for (;; frame++) {
      if (frame) await page.clock.runFor(Math.round((frame * 1000) / FPS) - Math.round(((frame - 1) * 1000) / FPS));
      const ended = await step();
      const jpg = await page.screenshot({ clip: { x: 0, y: 0, width: 1280, height: 720 }, type: "jpeg", quality: 92 });
      if (!enc.stdin.write(jpg)) await new Promise(r => enc.stdin.once("drain", r));
      if (ended || frame / FPS >= maxSec) break;
      if (frame % 900 === 0) console.log(`frame ${frame} (${Math.round(frame / FPS)} s)`);
    }
    enc.stdin.end();
    await new Promise(r => enc.on("close", r));
    const film = await page.evaluate(() => window.__film);
    if (errors.length) throw new Error("page errors during the render: " + errors.join("; "));
    const at = t => Math.round(t - film.t0);
    return {
      frames: frame + 1,
      seconds: (frame + 1) / FPS,
      chapters: film.chapters.map(c => ({ id: c.id, ms: at(c.t) })),
      lines: film.lines.map(l => ({ id: l.id, text: l.text, ms: at(l.t) })),
      raw,
    };
  } finally {
    await browser.close();
    if (server) server.close();
    fs.rmSync(path.join(root, "docs/film-render.html"), { force: true });
  }
}

function mux(t, out) {
  const lines = t.lines.filter(l => l.ms < t.seconds * 1000);
  const inputs = ["-i", t.raw], filters = [];
  lines.forEach((l, i) => {
    inputs.push("-i", path.join(STORY, l.id + ".mp3"));
    filters.push(`[${i + 1}:a]adelay=${l.ms}|${l.ms}[a${i}]`);
  });
  filters.push(lines.map((_, i) => `[a${i}]`).join("") + `amix=inputs=${lines.length}:normalize=0,apad[aout]`);
  ffmpeg([...inputs, "-filter_complex", filters.join(";"), "-map", "0:v", "-map", "[aout]", "-shortest",
    "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "30", "-g", String(FPS * 2), "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "64k", "-ac", "1", "-movflags", "+faststart", out]);
}

(async () => {
  const timeline = path.join(work, "timeline.json");
  let t;
  if (process.argv.includes("--reuse")) {
    t = JSON.parse(fs.readFileSync(timeline, "utf8"));
    t.raw = path.join(work, "frames.mp4");
  } else {
    t = await record();
    fs.writeFileSync(timeline, JSON.stringify(t, null, 1));
  }
  console.log(`recorded ${t.frames} frames (${t.seconds.toFixed(2)} s), ${t.lines.length} lines`);
  const outDir = partial ? work : STORY;
  const mp4 = path.join(outDir, "film.mp4");
  mux(t, mp4);
  ffmpeg(["-ss", "3", "-i", mp4, "-frames:v", "1", "-c:v", "libwebp", "-quality", "74", path.join(outDir, "film-poster.webp")]);
  execFileSync(python, [path.join(root, "scripts/story-captions.py"), "write", timeline, STORY, path.join(outDir, "film.en.vtt")], { stdio: "inherit" });
  if (!partial) {
    // the version the page puts in the files' URLs, so a new render is never
    // hidden behind a cached old one
    const hash = require("node:crypto").createHash("sha1");
    for (const f of ["film.mp4", "film-poster.webp", "film.en.vtt"]) hash.update(fs.readFileSync(path.join(STORY, f)));
    const film = { dur: +t.seconds.toFixed(2), ch: t.chapters.map(c => +(c.ms / 1000).toFixed(2)), v: hash.digest("hex").slice(0, 10) };
    const src = fs.readFileSync(SRC, "utf8");
    const next = src.replace(/var STORY_FILM = \{[^\n]*\};/, "var STORY_FILM = " + JSON.stringify(film) + ";");
    if (next === src && !src.includes(JSON.stringify(film))) throw new Error("STORY_FILM not found in the source");
    fs.writeFileSync(SRC, next);
    console.log("STORY_FILM", JSON.stringify(film));
  }
  const mb = fs.statSync(mp4).size / 1048576;
  console.log(`wrote ${mp4} (${mb.toFixed(1)} MB), poster and captions${partial ? " (partial render, in " + outDir + ")" : ""}`);
})().catch(e => { console.error(e); process.exit(1); });
