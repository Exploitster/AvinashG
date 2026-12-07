# Working in this repo

This is **not** a framework app. There is no bundler, no build step for the
site's JavaScript, and no component tree. Treat anything that assumes
Next.js, React, or a `src/` directory as out of date — that draft was removed
once the single-file site replaced it.

## The one rule that matters

`design/avinash-console.html` is the source of truth. It is the entire site:
markup, CSS, data, views, and the motion engine, in one file, plain ES5-style
JavaScript with no build step.

`docs/index.html` is **generated**. Never edit it by hand — it is overwritten.
After changing the source, run:

```
node scripts/build-site.mjs
```

That wrapper exists because the source is authored as a fragment (the Claude
Artifact host supplies the document shell) while GitHub Pages does not. The
viewport meta in particular has to be added there, or phones render the site
at a 980px fallback width.

## Layout

| Path | What it is |
| --- | --- |
| `design/avinash-console.html` | the site — edit this |
| `docs/index.html` | generated output, served by GitHub Pages |
| `scripts/build-site.mjs` | wraps the fragment into a standalone page |
| `scripts/qa-responsive.cjs` | device-matrix audit, 13 viewports x 15 routes |
| `scripts/qa-*.cjs` | journey, motion and performance checks; each serves `docs/` itself |
| `scripts/lib/` | shared browser launcher, static server and site facts for the scripts |
| `scripts/render-story-voice.py` | re-records story mode's narration with a free, local neural voice (Chatterbox) |
| `scripts/render-story-film.cjs` | records story mode's film, poster and captions from the scenes and narration |
| `scripts/story-captions.py` | times the film's captions from the recordings, and checks them against the finished film |
| `scripts/qa-lighthouse.cjs` | Lighthouse (PageSpeed's engine) on the homepage, mobile and desktop |
| `rag/` | the assistant's backend — see `rag/README.md` |
| `assets/` | source documents not published by the site, except `assets/images/` (portrait, `logos/`, `places/`), which the build copies to `docs/images/`; see `assets/images/places/CREDITS.md` for sources and licences |

## Before calling a change done

Run the audit. It catches the things that are invisible while reading a diff:
horizontal overflow, tap targets under 40px, type under 11.5px, content stuck
mid-transition, rendered `undefined`, and leaked CSS escape sequences.

```
node scripts/build-site.mjs && node scripts/qa-responsive.cjs
```

Green means 13 devices x 15 routes with 0 failures and 0 warnings.

The scripts use Playwright's own Chromium; set `CHROMIUM_EXECUTABLE_PATH` to
use a different browser binary.

Note that the overview renders the page scaled down *inside* the monitor for
the length of the intro, so anything measured before the spacer is spent
reports the preview's dimensions rather than the layout's. The audit already
scrolls past it; new checks must too.

## Content

Do not invent portfolio content — metrics, companies, projects, achievements,
or technologies. Where something is genuinely not written yet, the page says
so visibly rather than filling the space with plausible text. The assistant in
`rag/` follows the same rule: it answers only from indexed site content and
declines otherwise.

The résumé link is written once: `RESUME_URL` at the top of the loader script
in `design/avinash-console.html`. Every button, the build's no-JS fallback and
the QA scripts read it from there.

## PR previews

Whenever creating or updating a PR:
- Wait for the Vercel preview deployment to succeed.
- Read the actual preview URL from Vercel’s PR comment.
- Include both the clickable preview URL and PR URL in the final response.
- Never substitute the Vercel dashboard URL for the website preview.
- If deployment fails, investigate and fix it before reporting completion.

## Footer ride (ratings)

The homepage footer has a rev-to-rate motorbike (`rideMarkup` and `rideFrame`
in the source). Ratings are POSTed as `text/plain` JSON to the assistant
Worker's `/api/feedback` route (`rag/worker/src/worker.js`). That route keeps
them in the `portfolio-feedback` KV namespace, which the deploy workflow
creates and binds (`rag/scripts/ensure-feedback-store.mjs`).

The owner reads ratings in either of two places:
- Cloudflare → Storage → KV.
- `GET /api/feedback?key=<FEEDBACK_ADMIN_KEY>`, once that repository secret
  is set.

When nothing is stored yet, the site keeps unsent ratings in localStorage and
retries them.

## Story mode

"Hear my story" in the header opens a video player (`sv*` functions in the
source) with YouTube-style controls: a draggable timeline with chapter
marks, 10-second skips, speeds from 0.75x to 2x, captions on or off, and
chapters, plus the usual keys (Space/K, J/L, arrows, C, M, F, 0-9).

The video is pre-rendered, not played live. The pictures are scenes drawn in
code on a canvas (`SCENES`), and each chapter has an infographic card
(`storyGraphic`), styled in the film's own journal look rather than the
site's. That code sits between `film-engine:start` and `film-engine:end`
markers: the normal build strips it, and only the recorder
(`scripts/render-story-film.cjs`, via `build-site.mjs --film-render` and
`?film-render`) runs it. The recorder writes `film.mp4`, its poster and
`film.en.vtt` in `assets/images/story/`, and updates `STORY_FILM` (length
and chapter starts) in the source. The captions come from
`scripts/story-captions.py`, which times each one from Whisper's word
timestamps and keeps the script's wording; its `check` command fails if any
is more than 0.3 s out. See `assets/images/story/README.md`.

The script is first person and never says "Avinash". The narrator is
Chatterbox (Resemble AI, MIT licence, runs locally and free), in its own
default voice, each line spoken in one breath at a conversational pace. The
narration is recorded per line in `assets/images/story/`
(`<chapter>-<line>.mp3`), rendered by `scripts/render-story-voice.py`, which
also has Whisper check every take against the script. Names are respelled
for the voice only (`SAY` in that script), so they are said the local way.

After changing a line in `STORY`, in this order: re-record it and update
`STORY_AUDIO_MS`, render the film again, check the captions, then run
`node scripts/qa-story.cjs`. Export the lines for the renderer with:

```
node -e 'const s=require("fs").readFileSync("design/avinash-console.html","utf8");const S=eval(s.match(/var STORY = (\[[\s\S]*?\n\s*\]);/)[1]);console.log(JSON.stringify(S.map(c=>({id:c.id,lines:c.lines.map(l=>typeof l=="string"?{t:l,m:""}:{t:l.t,m:l.m||""})}))))' > story.json
```
