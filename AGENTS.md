# Working in this repo

This is **not** a framework app. There is no React, no Next.js and no `src/`
directory. It is plain JavaScript modules, plain CSS and HTML templates, put
together by one build script (esbuild) into static files.

## The one rule that matters

Edit `design/`, then build. Everything in `docs/` is **generated**: never edit
it by hand, it is overwritten.

```
node scripts/build-site.mjs
```

| Address | Template | Program | Built to |
| --- | --- | --- | --- |
| `/`, the start page: the whole site on one keyboard | `design/pages/keyboard.html` | `design/keyboard/main.mjs` | `docs/index.html` |
| `/quick-read.html`, the same content as pages, behind the "Quick read" switch | `design/pages/quick-read.html` | `design/read/main.mjs` | `docs/quick-read.html` |

Addresses the site had before still work, on the same section: `/v2.html` and
`/new.html` open the keyboard; `/normal.html`, `/desk.html`, `/new-read.html`
and `/?view=normal` the quick read (`MOVED` in the build script). The site
before December 2026 is in the git history, at `d066d52`.

## Where things are

A change is made **once**: the pages share everything except what makes each
of them itself.

| Path | What it holds |
| --- | --- |
| `design/content/` | every word, number and link on the site, as data. `facts.json` has the résumé link and the film's times, which scripts read too |
| `design/views/` | each section's HTML, from the content; `drawings.mjs`, `featured.mjs` and `icons.mjs` are the parts they share |
| `design/features/` | parts that do something on their own: the assistant, the story player, the rating ride, the capability map, the latency lab |
| `design/core/` | what a page runs on: the router, dialogs, the light or dark theme, the loader, the assistant's address |
| `design/motion/` | the scroll engine, reveals, counters, the trip's sideways track |
| `design/keyboard/`, `design/read/` | what only that page has |
| `design/scenes/` | the three.js scenes: the keyboard and the ride |
| `design/styles/` | the CSS, one file per subject. A page lists the ones it uses, in cascade order. `look.css` comes last over the shared ones: it sets the colours, the type and the surfaces |
| `design/pages/`, `design/parts/` | the page templates, and the HTML they share |

How the parts meet, and the places to add to:

- **A page and the router.** `startRouter(page)` in `core/router.mjs` draws
  every route. What differs between the versions is the adapter each passes
  in: `read/main.mjs` and `keyboard/pages.mjs`.
- **A dialog** calls `addDialog` (`core/dialogs.mjs`) and gets Esc and the tab
  trap. **A theme switch** is any button with `data-theme-switch`. Anything
  with `data-story` opens the story.
- **The keyboard** is one stage (`keyboard/stage.mjs`) that keeps the scene,
  the scroll and the card in step. The rules it follows are pure modules, with
  no page in them: `journey.mjs` (where the stops are, one gesture one stop),
  `drag.mjs` (a tap or a drag) and `keys.mjs` (the key map).
- **A rating** is `features/rating.mjs`, pure as well; the 3D and the drawn
  ride both draw the frames it gives.
- Code behind an `import()` is a separate file, fetched when first needed: the
  scenes, confetti and, on the keyboard, GSAP.
- The site's own links stay in the tab; every other one opens a new tab
  (`core/links.mjs`).

The modules keep to ES5-style code inside (`var`, `function`), with `import`
and `export` between them.

| Path | What it is |
| --- | --- |
| `docs/` | generated output, served by the host |
| `scripts/build-site.mjs` | builds the pages |
| `tests/` | fast tests of the pure modules; `npm test` runs them and the assistant's, in about a second |
| `scripts/render-kb-poster.cjs` | takes the keyboard page's opening pictures (`assets/images/desk/`) |
| `scripts/qa-responsive.cjs` | device-matrix audit, 13 viewports; 21 routes on the keyboard, 19 on the quick read |
| `scripts/qa-keyboard.cjs` | the keyboard's checkpoints, key map, hand, panels, ride, old addresses and fallbacks, in a real browser |
| `scripts/qa-drag.cjs` | moving the board by hand, swipes, and that nothing on screen overlaps |
| `scripts/qa-look.cjs` | the first screens, the loader, the keys on the quick read, the company colours |
| `scripts/qa-journeys.cjs` | a visitor's journeys: pages and links, the loader, the assistant, the ride, no script or storage |
| `scripts/qa-reveals.cjs`, `qa-story.cjs`, `qa-performance.cjs` | motion, the film's player, what loads when. Every script serves `docs/` itself |
| `scripts/lib/` | shared browser launcher, static server and site facts for the scripts |
| `scripts/render-story-voice.py` | re-records story mode's narration with a free, local neural voice (Chatterbox) |
| `film/` | story mode's film, made with Remotion; see `film/README.md` |
| `scripts/story-captions.py` | checks the film's captions against the finished film |
| `scripts/qa-lighthouse.cjs` | Lighthouse (PageSpeed's engine) on the start page, mobile and desktop; `QA_PAGE=quick-read.html` for the quick read |
| `rag/` | the assistant's backend — see `rag/README.md` |
| `planning/` | plans and reports for each round of work; `planning/reports/*-content-gaps.md` lists what only the owner can supply |
| `assets/` | source documents not published by the site, except `assets/images/` (portrait, `logos/`, `places/`, `icons/`), which the build copies to `docs/images/`; see `assets/images/places/CREDITS.md` for sources and licences |

## Before calling a change done

Run the audit. It catches the things that are invisible while reading a diff:
horizontal overflow, tap targets under 40px, type under 11.5px, content stuck
mid-transition, rendered `undefined`, and leaked CSS escape sequences.

```
npm test && node scripts/build-site.mjs && node scripts/qa-responsive.cjs && QA_PAGE=quick-read.html node scripts/qa-responsive.cjs
```

Green means 13 devices x 21 routes (keyboard) and 13 x 19 (quick read) with 0
failures and 0 warnings. `QA_THEME=light` runs either in light mode. Then the
keyboard's own checks, and that everything which moves in on scroll comes to
rest in place:

```
node scripts/qa-keyboard.cjs && node scripts/qa-drag.cjs && node scripts/qa-look.cjs && node scripts/qa-reveals.cjs && node scripts/qa-journeys.cjs
```

The long ones split into independent parts that can run side by side:
`QA_SHARD=1/3` for the audit, and `QA_PART` for `qa-keyboard` (`opening`,
`desktop`, `phone`, `choices`), `qa-drag` (`mouse`, `touch`, `tablet`) and
`qa-journeys` (`pages`, `loader`, `chat`, `parts`).

Run any colour change through a contrast check in both themes.

## The look

Made with the unslop skill.

- **Its world is the desk:** warm neutrals, the green as the only accent,
  Instrument Sans (bundled, OFL), sentence case, no glows or shadows. A
  company is shown by its own logo; pictures of the keyboard belong to the
  keyboard alone (the owner's rule), so never use one to stand for a job.
- **The strongest work comes first:** `ORDER` in `keyboard/keys.mjs` is the
  board's order. The trip is one card on the quick read, with its own page.
- **Icons are one filled, coloured family**, Microsoft's Fluent (MIT), in
  `assets/images/icons/` (`LICENSE.md` there says which were painted to match).
  Use them for every key, button and drawing (`views/icons.mjs`); never an
  outlined icon, and never in place of a company's logo.
- **Cordelia and Chat360 wear their company's colours** on the keyboard
  alone: the card, the page and the key's light (`styles/brands.css`,
  `data-brand`). The quick read keeps the portfolio's own.
- **The loader** is the voice wave with a line from the owner's work
  (`core/loader.js`, `styles/loader.css`). It stays until the board is up
  (`data-min`, `data-max`), only over the front (`data-home`), and the monitor
  lights up as it lifts (`startStage(curtain)`). View résumé is all it offers:
  no Skip.
- **The first screen has no boxes:** plain words, and "Swipe up to explore"
  with a light passing over it, like a phone's lock screen.
- **The drawings** (`views/drawings.mjs`, `styles/drawings.css`) picture each
  case study and project from facts already on its page. They are diagrams and
  say so; never add a step or a figure the page does not have.
- **Headings are whole and layers still** while a page scrolls.
- **Light / Dark:** `html[data-theme="light"]` flips the design tokens, so
  every page follows. The mint bands keep their own tokens, and the story
  player stays dark. The choice is one `localStorage` key, `site-theme`, read
  before the first paint by the script in `design/parts/head.html` (it carries
  over an old `v2-theme` once). Light mode is a soft paper, not white, with
  dark green text that passes AA.

A grid drawn as cells on a coloured ground (`gap: 1px`) shows that ground as a
grey block wherever a row is not full. Give the last cell the whole row, as
`.spec` does; the audit fails on empty cells.

The build fails on a CSS rule nested inside another rule's braces
(`checkCss`).

## The keyboard

### It opens on the desk

Under the loader the page paints a
picture of the desk at once (`.kbs-poster`, `assets/images/desk/`), and the live
scene fades in over it in the same place, then the monitor lights up. The two
must match, and `qa-keyboard` compares them. After any change to the desk, its
lights or the opening camera, take the pictures again:

```
node scripts/build-site.mjs && node scripts/render-kb-poster.cjs && node scripts/build-site.mjs
```

Lighthouse and PageSpeed draw WebGL on the CPU, so the start page scores about
55 for performance there however fast it is on a real graphics card. Judge it by
first and largest paint, and hold the quick read to the 90 / 95 targets.

The scene compiles its shaders in the background before its first frame
(`compileAsync`, in both scenes). A material added later than that stops the
page while it compiles, so create materials while mounting.

### The keys

The keys are a table, `KEYS`, and the scroll order is `ORDER`, both in
`design/keyboard/keys.mjs`. A new section needs a key there; `npm test` checks
that every key leads somewhere. They sit where the owner drew them: the career
on keys 1 to 8, oldest first, the projects on the arrow keys (which still step
along the board when pressed), the pages on the number pad, Ask on the space
bar, Let's connect on both Enters, the story's screen four keys wide. Letters
are plain. The quick read takes the same numbers.

Content keys show only a logo or icon. The company logos are SVGs in
`assets/images/logos/` (`*-mark.svg`, `yapita-word.svg`, `aiesec.svg`): the
official files where the company publishes one, otherwise traced or drawn
to the published mark. They stay sharp at any zoom. A logo with white in it
(Masters' Union) sits on a black square (`dark: true` in `KEYS`), the way
the company shows it.

Logo faces are unlit (`MeshBasicMaterial` at `LOGO_LEVEL` in `kb-scene.mjs`),
so the desk lamp and the bloom never push their whites into a glare; they
keep their own colours in both themes. White tiles (`tile: true`) use the
slightly lower `TILE_LEVEL`.

The checkpoint key is marked by its backlight alone (the ring under it, the
light on its sides and what it spills). Its logo stays at the resting
brightness every key has: a brighter face plus the bloom washes logos out.
Party mode (`kbApi.party(on)`) runs a rainbow across the backlights, the
underglow and the mouse's light strip, never the logos; it is still under
reduced motion.

### Moving about

The scroll glides from stop to stop with Lenis and its Snap add-on
(MIT, `keyboard/glide.mjs`), not CSS scroll snap. One wheel gesture or
one swipe moves exactly one stop: `glide.mjs` hands every wheel and touch event
to the journey (`journey.mjs`), which says whether to step and spends the rest
of the gesture (a coasting trackpad flick, a burst of wheel notches) until the
glide has landed. `tests/journey.test.mjs` and `qa-keyboard` check both.

**The board can be moved by hand** (`dragsBoard` in `stage.mjs`, `drag.mjs`), only once the camera is zoomed in on a key: never on the
desk or in the top view (the owner's rule). A mouse drags the board itself. A
finger on the board always swipes from key to key, at any angle, so on touch the
board moves by the Move button (`#kbMove`): dragged, the board comes with it;
tapped, a finger drags anywhere until Done. The camera only slides: its height
and angle never change, and it stays where it is left (`grab`/`drag`/`release` in
`kb-scene.mjs`, `roam` in `stage.mjs`). The nearest key lights up and shows its
card, and scrolling goes on from it. `scripts/qa-drag.cjs` checks it
(`QA_PART=mouse`, `touch` or `tablet`).

Every new shape is checked by eye and by rule: `qa-drag` also fails when the
card, the view options, the counter, the Move button and the dock overlap or
leave the screen, from 320 to 1920 px.

Pages open in a sheet (`#panelBar` header with Close, then `#view`); its CSS
classes are `sheet-*` because the pages already use `panel-*`. The résumé is
not a key: the bottom dock holds View résumé (left), the Ask bar (middle) and
Top view (right) on every page. Top right (`#kbTools`) are the view options:
Explore / Quick read, party mode, and light or dark, the last two switches
(`role="switch"`, `aria-checked`). On phones the card shows the title, stats
and link; the highlights sit behind See more (`.kb-card-more`), so the card
stays under 40% of the screen.

### The scene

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
`kb-scene.mjs`, text from `HERO` in `keyboard/stage.mjs`). It has no buttons or small
text, since nothing on it can be clicked. Phones and tablets get a larger
layout (`HERO_LAYOUT.compact`); `qa-keyboard` keeps its smallest type at 11.5 CSS
px or more on screen. A checkpoint's screen replaces it while the camera is
on that key.

`kbApi.theme(light)` changes only the room: the air, wall, floor, daylight and
a lower bloom. The walnut, the felt mat, the keycaps, the monitor and the mouse
keep their own materials, as real ones would in a brighter room.

The mouse is modelled in code (`buildMouse`): an ergonomic right-handed
shell about 120 mm long, button seams, rubber side grips, a ribbed wheel that
turns a notch each time the page steps a checkpoint, and a thin light strip
at the back. No free model was realistic enough and unbranded.

## The quick read

The home page (`read/home.mjs`) answers a hiring manager in order: who this is,
the three jobs that matter, what can be opened, the whole path, the person, and
how to get in touch. The header has the main pages, the Explore / Quick read
switch and the theme; Menu lists every section (`MENU` in
`content/sections.mjs`, built by `read/menu.mjs`). The keys the page names
really work. The experience page shows its roles as a route strip
(`routeStrip`). The solo trip pins and scrolls sideways above 760 px and stacks
below it.

## Masters' Union, and the early roles

The 8 key opens `#/masters-union` (`views/masters.mjs`): the programme and the
projects made during it, nothing else. College Fest and AIESEC, which have no
case study, open `#/role/...` (`views/role.mjs`). The owner is in Gurugram and
the programme ends in September 2027 (`PROFILE.base`, `career.mjs`). The market
research agent is named but not described: its page says so until the owner writes it.

## What the host answers with

`scripts/build-site.mjs` also writes `docs/404.html` and `docs/robots.txt`.
`vercel.json` sets the caching and the safety headers for every response.

The scripts use Playwright's own Chromium; set `CHROMIUM_EXECUTABLE_PATH` to
use a different browser binary.

## Content

`planning/reports/2026-12-19-content-audit.md` checks every claim on both
pages against résumé v3 and the owner's other material; what only the owner
can settle is listed there.

Do not invent portfolio content — metrics, companies, projects, achievements,
or technologies. Where something is genuinely not written yet, the page says
so visibly rather than filling the space with plausible text. The assistant in
`rag/` follows the same rule: it answers only from indexed site content and
declines otherwise.

The résumé link is written once: `resumeUrl` in `design/content/facts.json`.
Every button, the build's no-JS fallback and the QA scripts read it from there.

## PR previews

Whenever creating or updating a PR:
- Wait for the Vercel preview deployment to succeed.
- Read the actual preview URL from Vercel’s PR comment.
- Include both the clickable preview URL and PR URL in the final response.
- Never substitute the Vercel dashboard URL for the website preview.
- If deployment fails, investigate and fix it before reporting completion.

## Footer ride (ratings)

The quick read's footer, and the keyboard's `#/rate`, have a rev-to-rate
motorbike (`features/ride.mjs`). It is drawn in 3D by `scenes/ride-scene.mjs`,
fetched only when the ride nears the screen, so three.js stays off the quick
read's first load. The drawn SVG ride (`features/ride-drawing.mjs`) is the
fallback for reduced motion or no WebGL. Ratings are POSTed as `text/plain` JSON to the assistant
Worker's `/api/feedback` route (`rag/worker/src/ratings.mjs`). That route keeps
them in the `portfolio-feedback` KV namespace, which the deploy workflow
creates and binds (`rag/scripts/ensure-feedback-store.mjs`).

The owner reads ratings in either of two places:
- Cloudflare → Storage → KV.
- `GET /api/feedback?key=<FEEDBACK_ADMIN_KEY>`, once that repository secret
  is set.

When nothing is stored yet, the site keeps unsent ratings in localStorage and
retries them (`features/rating-outbox.mjs`).

The rating ride's far valley is a CC0 photograph
(`assets/images/places/himalaya-trek-backdrop.webp`, see its CREDITS) on a
ring round the rider. While the 3D ride loads, the stage shows that photo
and "Starting the engine…", never the drawn bike. The bike is a generic
390-class adventure bike: no maker's name, logo or livery, and no images from
a maker's website.

## Story mode

"Hear my story" opens a video player (`features/story-player.mjs`) with YouTube-style controls: a draggable timeline with chapter
marks, 10-second skips, speeds from 0.75x to 2x, captions on or off, and
chapters, plus the usual keys (Space/K, J/L, arrows, C, M, F, 0-9).

The video is pre-rendered, not played live. It is made in `film/` with
Remotion: illustrated, animated scenes per chapter, cued word by word from
the narration's timeline (`film/scripts/timeline.py`, Whisper word
timestamps), so pictures, numbers, voice and captions share one clock.
`film/render.mjs` writes `film.mp4`, its poster and a captioned copy for
sharing in `assets/images/story/`, and updates `storyFilm` (length and
chapter starts) in `design/content/facts.json`. The captions (`film.en.vtt`) come from the
same timeline and keep the script's wording; `scripts/story-captions.py
check` fails if any is more than 0.3 s out. See `film/README.md`.

The script is first person and never says "Avinash". The narrator is
Chatterbox (Resemble AI, MIT licence, runs locally and free), in its own
default voice, each line spoken in one breath at a conversational pace. The
narration is recorded per line in `assets/images/story/`
(`<chapter>-<line>.mp3`), rendered by `scripts/render-story-voice.py`, which
also has Whisper check every take against the script. Names are respelled
for the voice only (`SAY` in that script), so they are said the local way.

After changing a line in `design/content/story.mjs`, follow "After changing the story" in
`film/README.md`: re-record the line, rebuild the timeline, render the film,
check the captions, then run `node scripts/qa-story.cjs`.
