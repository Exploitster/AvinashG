# Story mode media

## Narration

The files `<chapter id>-<line number>.mp3` are the narration, one per line of `STORY` in `design/avinash-console.html`.

- **How they're made:** recorded locally with Kokoro, a free open-source neural voice under the Apache 2.0 licence, using `scripts/render-story-voice.py`, which also documents the setup.
- **Voice:** `hm_omega`, an Indian male voice, at a conversational pace. The script is first person: I tell my own story.
- **Mood and pauses:** each line's mood sets its pace, and the beats are joined with timed silences, so the pauses fall where the script puts them.

## Pictures

The pictures behind each chapter are not files. They are scenes drawn in code (`SCENES` in the source).

Real footage can still be added for a chapter:
1. Put `<name>.mp4` and its first-frame poster `<name>.webp` in this folder.
2. List the chapter in `STORY_VIDEO`. The clip then plays over the scene.

The build publishes everything here to `docs/images/story/`.
