# Working in this repo

This is **not** a framework app. There is no bundler, no build step for the
site's JavaScript, and no component tree. Treat anything that assumes
Next.js, React, or a `src/` directory as out of date — that draft was removed
once the single-file site replaced it.

## The one rule that matters

The site has two pages, each written as one file: markup, CSS, data, views and
the motion engine, in plain ES5-style JavaScript with no build step.

| Address | Source | Built to |
| --- | --- | --- |
| `/`, the start page for everyone: the keyboard | `design/v2/avinash-laptop.html` | `docs/index.html` |
| `/normal.html`, the normal version, behind the "Normal" switch | `design/avinash-console.html` | `docs/normal.html` |

"The main source" below means `design/avinash-console.html`, and "v2" the
keyboard. Old addresses still work: `/v2.html` opens the start page and
`/?view=normal` the normal version, on the same section.

Everything in `docs/` is **generated**. Never edit it by hand, it is overwritten.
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
| `design/avinash-console.html` | the normal version — edit this |
| `docs/` | generated output, served by the host |
| `scripts/build-site.mjs` | wraps both sources into standalone pages |
| `scripts/render-kb-poster.cjs` | takes the keyboard page's opening pictures (`assets/images/desk/`) |
| `scripts/qa-responsive.cjs` | device-matrix audit, 13 viewports; 19 routes on the keyboard, 15 on the normal version |
| `scripts/qa-*.cjs` | journey, motion and performance checks; each serves `docs/` itself |
| `design/v2/` | the keyboard, the start page: the whole site on one 3D desktop keyboard, with each page opening in a panel over it. Its own copy of the source plus the three.js scenes, which the build bundles into `docs/vendor/v2-scene.js` |
| `scripts/qa-v2.cjs` | the keyboard version's checkpoints, key map, hand, panels, ride and fallbacks, checked in a real browser |
| `scripts/lib/` | shared browser launcher, static server and site facts for the scripts |
| `scripts/render-story-voice.py` | re-records story mode's narration with a free, local neural voice (Chatterbox) |
| `film/` | story mode's film, made with Remotion; see `film/README.md` |
| `scripts/story-captions.py` | checks the film's captions against the finished film |
| `scripts/qa-lighthouse.cjs` | Lighthouse (PageSpeed's engine) on the start page, mobile and desktop; `QA_PAGE=normal.html` for the normal version |
| `rag/` | the assistant's backend — see `rag/README.md` |
| `planning/` | plans and reports for each round of work; `planning/reports/*-content-gaps.md` lists what only the owner can supply |
| `assets/` | source documents not published by the site, except `assets/images/` (portrait, `logos/`, `places/`), which the build copies to `docs/images/`; see `assets/images/places/CREDITS.md` for sources and licences |

## Before calling a change done

Run the audit. It catches the things that are invisible while reading a diff:
horizontal overflow, tap targets under 40px, type under 11.5px, content stuck
mid-transition, rendered `undefined`, and leaked CSS escape sequences.

```
node scripts/build-site.mjs && node scripts/qa-responsive.cjs && QA_PAGE=normal.html node scripts/qa-responsive.cjs
```

Green means 13 devices x 19 routes (keyboard) and 13 x 15 (normal version)
with 0 failures and 0 warnings. Then the keyboard's own checks:

```
node scripts/qa-v2.cjs
```

### The keyboard opens on the desk

There is no loader and no page of text before the keyboard. The page paints a
picture of the desk at once (`.kbs-poster`, `assets/images/desk/`), and the live
scene fades in over it in the same place, then the monitor lights up. The two
must match, and `qa-v2` compares them. After any change to the desk, its
lights or the opening camera, take the pictures again:

```
node scripts/build-site.mjs && node scripts/render-kb-poster.cjs && node scripts/build-site.mjs
```

Lighthouse and PageSpeed draw WebGL on the CPU, so the start page scores about
55 for performance there however fast it is on a real graphics card. Judge it by
first and largest paint, and hold the normal version to the 90 / 95 targets.

`design/v2/avinash-laptop.html` is a copy of the main source, so a content
change must be made in both. The build fails if their `RESUME_URL` or
`STORY_FILM` differ.

In v2 the keys are a table, `KB_KEYS`, and the scroll order is `KB_ORDER`,
both in `design/v2/avinash-laptop.html`. A new section needs a key there.
Content keys show only a logo or icon. The company logos are SVGs in
`assets/images/logos/` (`*-mark.svg`, `yapita-word.svg`, `aiesec.svg`): the
official files where the company publishes one, otherwise traced or drawn
to the published mark. They stay sharp at any zoom. A logo with white in it
(Masters' Union) sits on a black square (`dark: true` in `KB_KEYS`), the way
the company shows it.

Logo faces are unlit (`MeshBasicMaterial` at `LOGO_LEVEL` in `kb-scene.mjs`),
so the desk lamp and the bloom never push their whites into a glare; they
keep their own colours in both themes. White tiles (`tile: true`) use the
slightly lower `TILE_LEVEL`.

v2's home scroll glides from stop to stop with Lenis and its Snap add-on
(MIT, bundled into `v2-scene.js`), not CSS scroll snap. One wheel gesture or
one swipe moves exactly one stop: `kbGesture`, Lenis's `virtualScroll` hook,
takes every wheel and touch event, steps with `kbStepStop`, and swallows the
rest of the gesture (a coasting trackpad flick, a burst of wheel notches)
until the glide has landed. `qa-v2` checks both. Pages open in a sheet
(`#panelBar` header with Close, then `#view`); its CSS classes are `sheet-*`
because the copied source already uses `panel-*` inside pages. The résumé is
not a key: the bottom dock holds View résumé (left), the Ask bar (middle) and
Top view (right) on every page.

Top right on the keyboard (`#kbTools`) are the view options:
- **Interactive / Normal**: Normal links to `normal.html`, which has no loader
  and no desk intro (`body.normal-view`): it opens on the hero. Its header has a
  Normal / Interactive switch (`.mode-switch`; Interactive goes back to the start
  page in the same tab), and "Hear my story" sits in the menu drawer
  (`#drawerStory`). `normal.html?view=desk` still shows the homepage's older
  opening, a loader and then a zoom into a drawn desk. Nothing links to it, but
  the journey, performance and refinement checks cover it.
- **Party** and **Light** are switches (`role="switch"`, `aria-checked`), each
  with its own icon: a party popper, and a moon or sun in the thumb.
- **Party mode**: `kbApi.party(on)` runs a rainbow across the key backlights,
  the underglow and the mouse's light strip; the logos keep their colour. It
  is still under reduced motion.
- **Light / Dark mode**: `html[data-theme="light"]` flips the design tokens,
  so every page follows. The mint bands keep their own tokens, and the story
  player stays dark. The choice is shared by both versions: one
  `localStorage` key, `site-theme`, read by an identical pre-paint script in
  each source's head (it carries over an old `v2-theme` once). The normal
  view has the same switch in its header (`#themeToggle`, in the menu drawer
  as `#drawerTheme` under 420px). Light mode is a soft paper (`#E6E3DC`), not
  white, with dark green text that passes AA. `kbApi.theme(light)` changes
  only the room: the air, wall, floor, daylight and a lower bloom. The walnut,
  the felt mat, the keycaps, the monitor and the mouse keep their own
  materials, as real ones would in a brighter room. Audit either page in
  light mode with `QA_THEME=light`.

Run any colour change through a contrast check in both themes.

The desk scene aims to look photographed, not drawn: tapered keycaps with a
grain in their roughness, a walnut desk top on steel legs (with a floor and a
wall behind, so it reads as a desk, not the floor), an aluminium monitor stand, a desk
lamp's pool of light, a keyboard cable, and on screens wider than 760px a
bloom pass (`EffectComposer`, `UnrealBloomPass`). Keep bump maps off large flat
surfaces: seen straight down from the top view they can give NaN pixels, and
the bloom spreads a NaN over the whole frame, which renders black.

The monitor shows the headshot (`avinash-portrait-768.webp`), the headline
typed letter by letter, then the name, the role and "Metacognist &
Philomath" (`setScreen` and `drawHero` in
`kb-scene.mjs`, text from `KB_HERO` in the page). It has no buttons or small
text, since nothing on it can be clicked. Phones and tablets get a larger
layout (`HERO_LAYOUT.compact`); `qa-v2` keeps its smallest type at 11.5 CSS
px or more on screen. A checkpoint's screen replaces it while the camera is
on that key.

The checkpoint key is marked by its backlight alone (the ring under it, the
green on its sides and the light it spills). Its logo stays at the resting
brightness every key has: a brighter face plus the bloom washes logos out.
The small light that follows the active key sits at plate height for the
same reason. Party mode colours the backlight, never the logos.

On phones the checkpoint card shows the title, stats and link; the
highlights sit behind a See more button (`.kb-card-more`), so the card stays
under 40% of the screen and the visitor has room to scroll. Desktop shows
everything.

The mouse is modelled in code (`buildMouse`): an ergonomic right-handed
shell about 120 mm long, button seams, rubber side grips, a ribbed wheel that
turns a notch each time the page steps a checkpoint, and a thin light strip
at the back. No free model was realistic enough and unbranded.

The header holds the name (left) and, on the right, Hear my story (or the
version switch), Let's connect, the theme switch and Menu. Every section
(Home, Work, Experience, About, résumé, Contact) is in the menu drawer
(`MENU`, built by `renderMenu`), at every width. There is no location or clock
HUD. The footer still lists the main pages from `NAV`.

The rating ride's far valley is a CC0 photograph
(`assets/images/places/himalaya-trek-backdrop.webp`, see its CREDITS) on a
ring round the rider. While the 3D ride loads, the stage shows that photo
and "Starting the engine…", never the drawn bike. The bike is a generic
390-class adventure bike: no maker's name, logo or livery, and no images from
a maker's website.

## Finding your way (normal view)

The homepage has a section map built from its sections at render time
(`paintPageMap` and `.pagemap` at 1180 px and up, `.mappill` below). `paintMap`
is a different thing: it paints the capability map. Search (`findOpen`) opens
with Cmd/Ctrl+K, `/`, the header button or the menu's "Search this site". The
experience page shows its roles as a route strip (`routeStrip`). The solo trip
pins and scrolls sideways above 760 px and stacks below it.

`canvas-confetti` and `rough-notation` are copied to `docs/vendor/` by the
build and loaded only when first needed (`loadLib`). The build also fails on a
CSS rule nested inside another rule's braces (`checkCss`).

The scripts use Playwright's own Chromium; set `CHROMIUM_EXECUTABLE_PATH` to
use a different browser binary.

With `?view=desk`, the overview renders the page scaled down *inside* the monitor for
the length of the intro, so anything measured before the spacer is spent
reports the preview's dimensions rather than the layout's. The audit already
scrolls past it; new checks must too.

## Content

`planning/reports/2026-12-19-content-audit.md` checks every claim on both
pages against résumé v3 and the owner's other material; what only the owner
can settle is listed there.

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

The normal version's footer has a rev-to-rate motorbike (`rideMarkup` and `rideFrame`
in the source). Both sources draw it in 3D with `design/v2/ride-scene.mjs`:
the main site loads it alone from `docs/vendor/ride-scene.js` (global
`RideScene`, stamped with `RIDE_SCENE_HASH` by the build) only when the ride
nears the screen, so three.js stays off that page's first load. The drawn
SVG ride is the fallback for reduced motion or no WebGL. Ratings are POSTed as `text/plain` JSON to the assistant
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

The video is pre-rendered, not played live. It is made in `film/` with
Remotion: illustrated, animated scenes per chapter, cued word by word from
the narration's timeline (`film/scripts/timeline.py`, Whisper word
timestamps), so pictures, numbers, voice and captions share one clock.
`film/render.mjs` writes `film.mp4`, its poster and a captioned copy for
sharing in `assets/images/story/`, and updates `STORY_FILM` (length and
chapter starts) in the source. The captions (`film.en.vtt`) come from the
same timeline and keep the script's wording; `scripts/story-captions.py
check` fails if any is more than 0.3 s out. See `film/README.md`.

The script is first person and never says "Avinash". The narrator is
Chatterbox (Resemble AI, MIT licence, runs locally and free), in its own
default voice, each line spoken in one breath at a conversational pace. The
narration is recorded per line in `assets/images/story/`
(`<chapter>-<line>.mp3`), rendered by `scripts/render-story-voice.py`, which
also has Whisper check every take against the script. Names are respelled
for the voice only (`SAY` in that script), so they are said the local way.

After changing a line in `STORY`, follow "After changing the story" in
`film/README.md`: re-record the line, rebuild the timeline, render the film,
check the captions, then run `node scripts/qa-story.cjs`.
