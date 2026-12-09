# Story mode's film

"Hear my story" on the site plays one video. This folder makes it, with
[Remotion](https://www.remotion.dev) (React, rendered frame by frame in a
headless Chromium). Remotion is free for individuals; check its licence
before using it for a company of four or more people.

## How it stays in sync

Everything hangs off one word-level timeline:

1. `scripts/timeline.py` lays the narration's recordings
   (`assets/images/story/<chapter>-<line>.mp3`) end to end, has Whisper
   time every word of each one, and writes `src/timeline.json` and the
   captions, `assets/images/story/film.en.vtt`. Caption text is always the
   script's own wording.
2. Scenes ask that timeline when a word is spoken:
   `cue("cordelia-4", "Twenty percent")` is the second those words start.
   A number counts up as it is said; a truck pulls up on "truck"; the bus
   leaves as the valley is named. Nothing is shown before it is said.
3. `Story.tsx` places each recording at its line's start, so picture,
   voice and captions share one clock.

## Layout

| Path | What it is |
| --- | --- |
| `src/Story.tsx` | the whole film: chapters, crossfades, chapter cards, narration |
| `src/scenes/` | one component per chapter (`trip.tsx` holds the opening climb and the Mumbai-to-Kasol journey) |
| `src/kit/Person.tsx` | the illustrated, jointed character and the cast, with poses and a walk cycle |
| `src/kit/world.tsx`, `things.tsx` | scenery, vehicles, devices, icons |
| `src/kit/graphics.tsx` | stat cards, chips, kinetic words, lesson cards, trend lines |
| `src/lib/clock.ts` | the timeline: `cue`, easing, springs |
| `scripts/timeline.py` | the word timeline and the captions |
| `render.mjs` | renders the film, poster and captioned copy, and updates `STORY_FILM` in the site source |

## After changing the story

From the repository root, in this order:

1. Re-record the changed lines (`scripts/render-story-voice.py`; see its header for the Chatterbox setup).
2. Export the story with its chapter titles:

   ```
   node -e 'const s=require("fs").readFileSync("design/avinash-console.html","utf8");const S=eval(s.match(/var STORY = (\[[\s\S]*?\n\s*\]);/)[1]);console.log(JSON.stringify(S.map(c=>({id:c.id,title:c.title||"",head:c.head||"",sub:c.sub||"",org:c.org||"",when:c.when||"",lines:c.lines.map(l=>typeof l=="string"?{t:l,m:""}:{t:l.t,m:l.m||""})}))))' > story.json
   ```

3. Rebuild the timeline and captions, with the Python that has faster-whisper:
   `python film/scripts/timeline.py story.json assets/images/story`
4. If a line's words changed, update that chapter's scene: a `cue()` for a
   phrase that is no longer said fails the render with the line's text.
5. `cd film && npm ci && node render.mjs` (about 40 minutes on four cores).
   It writes `film.mp4`, `film-poster.webp`, the captioned copy
   `film-captioned.mp4` (captions burned in, for sharing; not published on
   the site) and updates `STORY_FILM`.
6. Check the captions against the finished film:
   `python scripts/story-captions.py check assets/images/story/film.mp4 assets/images/story/film.en.vtt`
7. `node scripts/build-site.mjs && node scripts/qa-story.cjs`.

While working on a scene, `node render.mjs --stills 250,262` renders single
frames (seconds into the film) to `out/`, and `--from 247 --to 280` a clip.
`npm run studio` opens Remotion's editor.

The thumbnail (`src/Thumbnail.tsx`) is rendered with every full render, or
alone with `node render.mjs --thumb`, to `film-thumbnail.jpg` (1920x1080) and
`film-thumbnail-720.jpg` (1280x720).

The renderer uses Playwright's headless Chromium at
`/opt/pw-browsers/...`; set `CHROMIUM_EXECUTABLE_PATH` to use another.
