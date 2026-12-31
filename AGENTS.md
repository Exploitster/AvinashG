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
| `/`, the start page for everyone: the keyboard | `design/pages/keyboard.html` | `design/keyboard/main.mjs` | `docs/index.html` |
| `/normal.html`, the normal version, behind the "Normal" switch | `design/pages/normal.html` | `design/normal/main.mjs` | `docs/normal.html` |
| `/desk.html`, the normal version with its older opening; nothing links to it | `design/pages/desk.html` | `design/desk/main.mjs` | `docs/desk.html` |
| `/new.html`, the redesign's keyboard, being compared with the current one (`noindex`) | `design/pages/new.html` | `design/new/main.mjs` | `docs/new.html` |
| `/new-read.html`, the redesign's quick read | `design/pages/new-read.html` | `design/new/read.mjs` | `docs/new-read.html` |

Old addresses still work: `/v2.html` opens the start page, `/?view=normal` the
normal version, and `/normal.html?view=desk` the older opening, on the same
section.

## Where things are

A change is made **once**: the pages share everything except what makes each
of them itself.

| Path | What it holds |
| --- | --- |
| `design/content/` | every word, number and link on the site, as data. `facts.json` has the résumé link and the film's times, which scripts read too |
| `design/views/` | each section's HTML, from the content |
| `design/features/` | parts that do something on their own: the assistant, the story player, the rating ride, the capability map, the latency lab |
| `design/core/` | what a page runs on: the router, dialogs, the light or dark theme, the assistant's address |
| `design/motion/` | the scroll engine, reveals, counters, the trip's sideways track |
| `design/normal/`, `design/keyboard/`, `design/desk/` | what only that page has |
| `design/scenes/` | the three.js scenes: the keyboard and the ride |
| `design/styles/` | the CSS, one file per subject. A page lists the ones it uses, in cascade order |
| `design/pages/`, `design/parts/` | the page templates, and the HTML they share |

How the parts meet, and the places to add to:

- **A page and the router.** `startRouter(page)` in `core/router.mjs` draws
  every route. What differs between the versions is the adapter each passes
  in: `normal/site.mjs` and `keyboard/pages.mjs`.
- **A dialog** calls `addDialog` (`core/dialogs.mjs`) and gets Esc and the tab
  trap. **A theme switch** is any button with `data-theme-switch`. Anything
  with `data-story` opens the story.
- **The keyboard** is one stage (`keyboard/stage.mjs`) that keeps the scene,
  the scroll and the card in step. The rules it follows are pure modules, with
  no page in them: `journey.mjs` (where the stops are, one gesture one stop)
  and `keys.mjs` (the key map).
- **A rating** is `features/rating.mjs`, pure as well; the 3D and the drawn
  ride both draw the frames it gives.
- Code behind an `import()` is a separate file, fetched when first needed: the
  scenes, confetti, the hand-drawn underline and, on the keyboard, GSAP.

The modules keep to ES5-style code inside (`var`, `function`), with `import`
and `export` between them.

| Path | What it is |
| --- | --- |
| `docs/` | generated output, served by the host |
| `scripts/build-site.mjs` | builds the pages |
| `tests/` | fast tests of the pure modules; `npm test` runs them and the assistant's, in about a second |
| `scripts/render-kb-poster.cjs` | takes the keyboard page's opening pictures (`assets/images/desk/`) |
| `scripts/qa-responsive.cjs` | device-matrix audit, 13 viewports; 21 routes on the keyboard, 17 on the normal version |
| `scripts/qa-*.cjs` | journey, motion and performance checks; each serves `docs/` itself |
| `scripts/qa-v2.cjs` | the keyboard's checkpoints, key map, hand, panels, ride and fallbacks, checked in a real browser |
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
npm test && node scripts/build-site.mjs && node scripts/qa-responsive.cjs && QA_PAGE=normal.html node scripts/qa-responsive.cjs
```

Green means 13 devices x 21 routes (keyboard) and 13 x 17 (normal version)
with 0 failures and 0 warnings. Then the keyboard's own checks, and that everything which moves in on scroll
comes to rest in place:

```
node scripts/qa-v2.cjs && node scripts/qa-reveals.cjs
```

Both long ones split into independent parts that can run side by side:
`QA_SHARD=1/3` for the audit, and `QA_PART=opening` (or `desktop`, `phone`,
`choices`) for `qa-v2`.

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

The scene compiles its shaders in the background before its first frame
(`compileAsync`, in both scenes). A material added later than that stops the
page while it compiles, so create materials while mounting.

The keys are a table, `KEYS`, and the scroll order is `ORDER`, both in
`design/keyboard/keys.mjs`. A new section needs a key there; `npm test` checks
that every key leads somewhere.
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

v2's home scroll glides from stop to stop with Lenis and its Snap add-on
(MIT, `keyboard/glide.mjs`), not CSS scroll snap. One wheel gesture or
one swipe moves exactly one stop: `glide.mjs` hands every wheel and touch event
to the journey (`journey.mjs`), which says whether to step and spends the rest
of the gesture (a coasting trackpad flick, a burst of wheel notches) until the
glide has landed. `tests/journey.test.mjs` and `qa-v2` check both. Pages open in a sheet
(`#panelBar` header with Close, then `#view`); its CSS classes are `sheet-*`
because the pages already use `panel-*`. The résumé is
not a key: the bottom dock holds View résumé (left), the Ask bar (middle) and
Top view (right) on every page.

Top right on the keyboard (`#kbTools`) are the view options:
- **Interactive / Normal**: Normal links to `normal.html`, which has no loader
  and no desk intro (`body.normal-view`): it opens on the hero. Its header has a
  Normal / Interactive switch (`.mode-switch`; Interactive goes back to the start
  page in the same tab), and "Hear my story" sits in the menu drawer
  (`#drawerStory`). `desk.html` still shows the homepage's older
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
  `localStorage` key, `site-theme`, read before the first paint by the script in
  `design/parts/head.html` (it carries over an old `v2-theme` once). The normal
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
`kb-scene.mjs`, text from `HERO` in `keyboard/stage.mjs`). It has no buttons or small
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
(`MENU` in `content/sections.mjs`, built by `normal/menu.mjs`), at every width. There is no location or clock
HUD. The footer still lists the main pages from `NAV`, beside it.

The rating ride's far valley is a CC0 photograph
(`assets/images/places/himalaya-trek-backdrop.webp`, see its CREDITS) on a
ring round the rider. While the 3D ride loads, the stage shows that photo
and "Starting the engine…", never the drawn bike. The bike is a generic
390-class adventure bike: no maker's name, logo or livery, and no images from
a maker's website.

## The redesign (`/new.html`, `/new-read.html`)

A second look for the same site, made with the unslop skill and kept beside
the current pages until the owner picks one. It adds nothing to the current
pages: it has its own templates and entry modules in `design/new/`, and lays
`design/styles/new.css` (both), `new-read.css` and `new-keyboard.css` over the
shared styles. Content, sections and features are the shared ones.

- **Its world is the desk:** warm neutrals, the green as the only accent,
  Instrument Sans (bundled, OFL), sentence case, no glows or shadows. A
  company is shown by its own logo; pictures of the keyboard belong to the
  keyboard alone (the owner's rule), so never use one to stand for a job.
- **The strongest work comes first:** `design/new/order.mjs` is the board's
  order there. The trip is one card on the quick read, with its own page.
- **The board** (`new/board.mjs`) moves the shared keys to where the owner drew
  them: the career on keys 1 to 8, oldest first, the projects on the arrow keys
  (which still step along the board when pressed), Ask on the space bar, Let's
  connect on both Enters, the story's screen four keys wide, plain keys in
  graphite. Letters are plain. The quick read takes the same numbers. After a
  change to it, take its opening pictures again:
  `QA_PAGE=new.html node scripts/render-kb-poster.cjs`.
- **The board can be moved by hand** (`dragsBoard` in `stage.mjs`, `drag.mjs`, on by
  `drag` in `NEW_LOOK`), only once the camera is zoomed in on a key: never on the
  desk or in the top view (the owner's rule). A mouse drags the board itself. A
  finger on the board always swipes from key to key, at any angle, so on touch the
  board moves by the Move button (`#kbMove`): dragged, the board comes with it;
  tapped, a finger drags anywhere until Done. The camera only slides: its height
  and angle never change, and it stays where it is left (`grab`/`drag`/`release` in
  `kb-scene.mjs`, `roam` in `stage.mjs`). The nearest key lights up and shows its
  card, and scrolling goes on from it. `scripts/qa-drag.cjs` checks it
  (`QA_PART=mouse`, `touch` or `tablet`).
- **Icons are one filled, coloured family**, Microsoft's Fluent (MIT), in
  `assets/images/icons/` (`LICENSE.md` there says which were painted to match).
  Use them for every key, button and drawing (`new/icons.mjs`); never an
  outlined icon, and never in place of a company's logo.
- **Cordelia and Chat360 wear their company's colours** on the keyboard version
  alone: the card, the page and the key's light (`styles/brands.css`,
  `data-brand`). The quick read keeps the portfolio's own.
- **The loader** is the voice wave with a line from the owner's work
  (`core/loader.js`, `styles/loader.css`), the one `desk.html` uses. On
  `new.html` it stays until the board is up (`data-min`, `data-max`), only
  over the front (`data-home`), and the monitor lights up as it lifts
  (`startStage(curtain)`). View résumé is all it offers: no Skip, on either page.
- **The first screen has no boxes:** plain words, and "Swipe up to explore"
  with a light passing over it, like a phone's lock screen.
- **The drawings** (`new/drawings.mjs`, `styles/new-drawings.css`) picture each
  case study and project from facts already on its page. They are diagrams and
  say so; never add a step or a figure the page does not have.
- **`data-calm`** on the body keeps headings whole and layers still while
  scrolling. **`data-one-tab`** keeps the site's own links in the same tab.
- **Every new shape is checked by eye and by rule:** `qa-drag` also fails when the
  card, the view options, the counter, the Move button and the dock overlap or
  leave the screen, from 320 to 1920 px.
- `scripts/qa-new.cjs` checks what only it does; `QA_PAGE=new.html` and
  `QA_PAGE=new-read.html` run the audit on it, and `qa-reveals` covers it.

## Masters' Union, and the early roles

The M key opens `#/masters-union` (`views/masters.mjs`): the programme and the
projects made during it, nothing else. College Fest and AIESEC, which have no
case study, open `#/role/...` (`views/role.mjs`). The owner is in Gurugram and
the programme ends in September 2027 (`PROFILE.base`, `career.mjs`). The market
research agent is named but not described: its page says so until he writes it.

A grid drawn as cells on a coloured ground (`gap: 1px`) shows that ground as a
grey block wherever a row is not full. Give the last cell the whole row, as
`.spec` does; the audit fails on empty cells.

## Finding your way (normal view)

The homepage has a section map built from its sections at render time
(`normal/page-map.mjs`; `.pagemap` at 1180 px and up, `.mappill` below). The
capability map (`features/capability-map.mjs`) is a different thing. Search
(`normal/search.mjs`) opens
with Cmd/Ctrl+K, `/`, the header button or the menu's "Search this site". The
experience page shows its roles as a route strip (`routeStrip`). The solo trip
pins and scrolls sideways above 760 px and stacks below it.

The build fails on a CSS rule nested inside another rule's braces
(`checkCss`).

The scripts use Playwright's own Chromium; set `CHROMIUM_EXECUTABLE_PATH` to
use a different browser binary.

On `desk.html`, the overview renders the page scaled down *inside* the monitor for
the length of the intro, so anything measured before the spacer is spent
reports the preview's dimensions rather than the layout's. The audit already
scrolls past it; new checks must too.

## What the host answers with

`scripts/build-site.mjs` also writes `docs/404.html` and `docs/robots.txt`.
`vercel.json` sets the caching and the safety headers for every response.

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

The normal version's footer, and the keyboard's `#/rate`, have a rev-to-rate
motorbike (`features/ride.mjs`). It is drawn in 3D by `scenes/ride-scene.mjs`,
fetched only when the ride nears the screen, so three.js stays off the normal
version's first load. The drawn SVG ride (`features/ride-drawing.mjs`) is the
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
