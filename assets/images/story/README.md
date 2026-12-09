# Story mode media

"Hear my story" plays one video, `film.mp4`, with captions from
`film.en.vtt`. The poster `film-poster.webp` shows before the visitor
presses play. The build publishes the film, poster and captions to `docs/images/story/`.

## Narration

The files `<chapter id>-<line number>.mp3` are the narration, one per line of
`STORY` in `design/avinash-console.html`. They are not played on the site:
they are mixed into the film.

- **How they're made:** recorded locally with Chatterbox, Resemble AI's free open-source neural voice under the MIT licence, using `scripts/render-story-voice.py`, which also documents the setup.
- **Voice:** Chatterbox's own default voice, chosen because it sounds the most natural of the voices tried. The script is first person: I tell my own story.
- **Pace:** each line is spoken in one breath, not split into beats, and pauses inside a line are capped, so the telling stays brisk. Each line's mood sets how much feeling goes into it.
- **Checked:** Whisper transcribes every take, and a take that drifts from the script is recorded again.

## The film

Made in `film/` with Remotion: illustrated, animated scenes for every
chapter, each cued word by word from the narration's timeline, so what
moves on screen moves with the voice and a number appears as it is said.
See `film/README.md`.

## Captions

`film.en.vtt` is written by `film/scripts/timeline.py` from the same word
timeline the animation uses; the text is always the script's own wording.
`scripts/story-captions.py check film.mp4 film.en.vtt` transcribes the
finished film and fails if any sampled caption is more than 0.3 s from its
words. `film-captioned.mp4` is a copy with the captions burned in, for
sharing; the build does not publish it or the narration files.

## After changing the story

Follow "After changing the story" in `film/README.md`.
