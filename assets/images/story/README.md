# Story mode media

## Narration

The files `<chapter id>-<line number>.mp3` are the narration, one per line of `STORY` in `design/avinash-console.html`.

- **How they're made:** recorded locally with Chatterbox, Resemble AI's free open-source neural voice under the MIT licence, using `scripts/render-story-voice.py`, which also documents the setup.
- **Voice:** Chatterbox's own default voice, chosen because it sounds the most natural of the voices tried. The script is first person: I tell my own story.
- **Pace:** each line is spoken in one breath, not split into beats, and pauses inside a line are capped, so the telling stays brisk. Each line's mood sets how much feeling goes into it.
- **Checked:** Whisper transcribes every take, and a take that drifts from the script is recorded again.

## Pictures

The pictures behind each chapter are not files. They are scenes drawn in code (`SCENES` in the source).

Real footage can still be added for a chapter:
1. Put `<name>.mp4` and its first-frame poster `<name>.webp` in this folder.
2. List the chapter in `STORY_VIDEO`. The clip then plays over the scene.

The build publishes everything here to `docs/images/story/`.
