/* Renders story mode's film with Remotion.

     node render.mjs                 film.mp4, poster, and the captioned copy
     node render.mjs --stills 12,95  PNG frames at those seconds, into out/
     node render.mjs --from 250 --to 290   a clip of that span, into out/
     node render.mjs --thumb         only the thumbnail, film-thumbnail.jpg
     node render.mjs --meta          only update STORY_FILM in the site source

   The narration and the word timeline must be current first: see README.md.
   Writes to ../assets/images/story/. */
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const story = path.join(here, "..", "assets", "images", "story");
const pub = path.join(here, "public");
const out = path.join(here, "out");
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const browserExecutable = process.env.CHROMIUM_EXECUTABLE_PATH ||
  ["/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"].find((p) => fs.existsSync(p));

/* STORY_FILM in the site source: the film's length, where each chapter's
   picture arrives (the player's chapter marks and jumps), and a version
   from the media's bytes so the files can be cached for a year. */
function writeMeta() {
  const T = JSON.parse(fs.readFileSync(path.join(here, "src", "timeline.json"), "utf8"));
  const ch = T.chapters.map((c, i) => (i === 0 ? 0 : +(T.chapters[i - 1].end + 0.15).toFixed(2)));
  const h = crypto.createHash("sha256");
  for (const f of ["film.mp4", "film.en.vtt", "film-poster.webp"]) h.update(fs.readFileSync(path.join(story, f)));
  const meta = JSON.stringify({ dur: +T.total.toFixed(2), ch, v: h.digest("hex").slice(0, 10) });
  const src = path.join(here, "..", "design", "avinash-console.html");
  const html = fs.readFileSync(src, "utf8");
  if (!/var STORY_FILM = \{[^\n]*\};/.test(html)) throw new Error("STORY_FILM not found in the source");
  fs.writeFileSync(src, html.replace(/var STORY_FILM = \{[^\n]*\};/, `var STORY_FILM = ${meta};`));
  console.log("STORY_FILM", meta);
}
if (process.argv.includes("--meta")) {
  writeMeta();
  process.exit(0);
}

// the narration and the fonts are served to the renderer from public/
fs.mkdirSync(path.join(pub, "audio"), { recursive: true });
fs.mkdirSync(path.join(pub, "fonts"), { recursive: true });
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(story)) if (/^[a-z0-9]+-\d+\.mp3$/.test(f)) fs.copyFileSync(path.join(story, f), path.join(pub, "audio", f));
for (const [pkg, files] of [["@fontsource/inter", [500, 600, 700, 800].map((w) => `inter-latin-${w}-normal.woff2`)], ["@fontsource/fraunces", [600, 700].map((w) => `fraunces-latin-${w}-normal.woff2`)]])
  for (const f of files) fs.copyFileSync(path.join(here, "node_modules", pkg, "files", f), path.join(pub, "fonts", f));

const serveUrl = await bundle({ entryPoint: path.join(here, "src", "index.ts"), publicDir: pub });
const chromiumOptions = { gl: "swangle" };

// the thumbnail: a still of its own (src/Thumbnail.tsx), 1920x1080 and 1280x720
async function renderThumb() {
  const thumb = await selectComposition({ serveUrl, id: "Thumbnail", browserExecutable });
  const png = path.join(out, "thumbnail.png");
  await renderStill({ serveUrl, composition: thumb, output: png, browserExecutable, chromiumOptions });
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", png, "-q:v", "2", path.join(story, "film-thumbnail.jpg")]);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", png, "-vf", "scale=1280:-2", "-q:v", "2", path.join(story, "film-thumbnail-720.jpg")]);
}
if (process.argv.includes("--thumb")) {
  await renderThumb();
  process.exit(0);
}

const composition = await selectComposition({ serveUrl, id: "Story", browserExecutable });
const fps = composition.fps;

const stills = arg("--stills");
if (stills) {
  for (const s of stills.split(",")) {
    const output = path.join(out, `still-${s}.png`);
    await renderStill({ serveUrl, composition, frame: Math.round(Number(s) * fps), output, browserExecutable, chromiumOptions });
    console.log(output);
  }
  process.exit(0);
}

const from = arg("--from"), to = arg("--to");
const clip = from !== undefined;
// A near-lossless master first; the files people get are encoded from it.
const master = path.join(out, "master.mp4");
const outputLocation = clip ? path.join(out, `clip-${from}-${to}.mp4`) : master;
let last = -1;
await renderMedia({
  serveUrl, composition, codec: "h264", outputLocation, browserExecutable, chromiumOptions,
  crf: clip ? 23 : 16, x264Preset: "medium", pixelFormat: "yuv420p", audioCodec: "aac", audioBitrate: "192k",
  concurrency: Number(process.env.RENDER_CONCURRENCY || 4),
  frameRange: clip ? [Math.round(Number(from) * fps), Math.min(composition.durationInFrames - 1, Math.round(Number(to) * fps))] : undefined,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`render ${Math.round(progress * 100)}%`); } },
});
console.log(outputLocation);
if (clip) process.exit(0);

// The site's copy: flat illustration compresses well with x264's animation
// tuning, so crf 28 stays sharp at 1080p and keeps the file under 15 MB
// (scripts/qa-story.cjs). The voice needs no more than 96 kbps AAC.
const x264 = (crf) => ["-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", String(crf), "-pix_fmt", "yuv420p"];
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", master, ...x264(28),
  "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", path.join(story, "film.mp4")]);

// the poster: the trail at fourteen thousand feet
await renderStill({ serveUrl, composition, frame: Math.round(8 * fps), output: path.join(out, "poster.png"), browserExecutable, chromiumOptions });
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", path.join(out, "poster.png"), "-vf", "scale=1280:-2", "-c:v", "libwebp", "-quality", "80", path.join(story, "film-poster.webp")]);

// the copy to share: captions burned in, so they show wherever the file is played
const vtt = path.join(story, "film.en.vtt");
const style = "FontName=Inter,FontSize=20,PrimaryColour=&H00FFFFFF,BackColour=&H99000000,BorderStyle=4,Outline=0,Shadow=0,MarginV=36,Bold=1";
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", master, "-vf",
  `subtitles=${vtt}:fontsdir=${path.join(pub, "fonts")}:force_style='${style}'`,
  ...x264(25), "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
  path.join(story, "film-captioned.mp4")]);
await renderThumb();
writeMeta();
console.log("done");
