# Story mode media

"Hear my story" plays one video, `film.mp4`, with captions from
`film.en.vtt`. The poster `film-poster.webp` shows before the visitor
presses play. The build publishes everything here to `docs/images/story/`.

## Narration

The files `<chapter id>-<line number>.mp3` are the narration, one per line of
`STORY` in `design/avinash-console.html`. They are not played on the site:
they are mixed into the film.

- **How they're made:** recorded locally with Chatterbox, Resemble AI's free open-source neural voice under the MIT licence, using `scripts/render-story-voice.py`, which also documents the setup.
- **Voice:** Chatterbox's own default voice, chosen because it sounds the most natural of the voices tried. The script is first person: I tell my own story.
- **Pace:** each line is spoken in one breath, not split into beats, and pauses inside a line are capped, so the telling stays brisk. Each line's mood sets how much feeling goes into it.
- **Checked:** Whisper transcribes every take, and a take that drifts from the script is recorded again.

## The film

The pictures are scenes drawn in code (`SCENES` in the source) with an
infographic card per chapter (`storyGraphic`). `scripts/render-story-film.cjs`
plays them on Playwright's virtual clock, one exact frame at a time, records
the frames, mixes the narration in at the moments each line starts, and
writes `film.mp4`, the poster and the captions. It also updates `STORY_FILM`
in the source: the film's length and where each chapter starts.

The scene code ships only to the recorder. It sits between
`film-engine:start` and `film-engine:end` markers, which the normal build
removes; `build-site.mjs --film-render` keeps it, and the page runs it when
opened with `?film-render`.

## Captions

`scripts/story-captions.py write` has Whisper time every word of each
recording and starts each caption on its first word. The text is always the
script's own wording. `scripts/story-captions.py check film.mp4 film.en.vtt`
transcribes the finished film and fails if any sampled caption is more than
0.3 s from its words.

## After changing the story

In this order:
1. Re-record the changed lines with `scripts/render-story-voice.py` and update `STORY_AUDIO_MS`.
2. Render the film: `node scripts/render-story-film.cjs --python <the Chatterbox venv's python>` (about half an hour).
3. Check the captions with `story-captions.py check`, rebuild, and run `node scripts/qa-story.cjs`.
