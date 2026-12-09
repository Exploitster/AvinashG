---
title: "feat: Story as a real video player, intro scroll fix, PageSpeed pass"
date: 2026-12-07
type: feat
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
depth: standard
---

# feat: Story as a real video player, intro scroll fix, PageSpeed pass

## Goal Capsule

- Objective: A visitor who opens "Hear my story" watches one smooth video that never stalls. They can scrub, skip 10 seconds, change speed and turn captions off, and the captions match the voice. A visitor who opens the homepage sees the scroll-through monitor intro instead of landing past it, and the site scores well on Google PageSpeed.
- Means: pre-render the existing story film to an MP4 with a WebVTT caption track and play it in a custom player (KTD1, KTD2, KTD6). Lock page scroll while the opening loader is up (KTD5).
- Authority: the user's request and the settled decisions below, then `AGENTS.md`, then this plan.
- Stop conditions: stop and report if the rendered video cannot stay in sync with the recordings. Stop and report if PageSpeed mobile performance cannot reach 90 without removing approved content.
- Execution profile: one PR. The work continues on `claude/charming-ptolemy-uk1lrk`, which already has PR #22 open.
- Who finishes: `ce-work` implements, then `lfg` reviews and ships.

---

## Product Contract

### Summary

Replace the line-by-line story player with a pre-rendered video and a YouTube-style control bar and captions. Stop the homepage intro from being consumed behind the opening loader. Tune the page for PageSpeed.

### Problem Frame

The story player strings 52 separate mp3 files together with timers. It moves from one line to the next only when each file reports that it ended. When a phone drops that event, or a file is slow to load, the film stalls between lines. Captions advance by estimated word timings, so they drift away from the voice. The only navigation is previous and next chapter, so the film feels like slides rather than a video.

On the homepage, the opening loader covers the page for several seconds, but the page underneath still scrolls. In testing, three mouse-wheel notches during the loader moved the page 360px, a third of the intro's 1062px runway, before the visitor saw it. A larger flick uses up the whole runway, and the visitor lands on the portfolio as though the page had scrolled itself.

### Requirements

- R1. The story plays as one continuous video, with no pauses between lines or chapters beyond those in the film itself.
- R2. The viewer can drag a timeline scrubber to any point, and see elapsed and total time.
- R3. The viewer can skip back 10 seconds and forward 10 seconds, by button and by keyboard.
- R4. The viewer can choose a playback speed from 0.75x up to 2x.
- R5. Captions show the narration in step with the voice, and the viewer can turn them on and off.
- R6. Chapters stay reachable: the script list jumps to a chapter's start time, and the timeline marks chapter boundaries.
- R7. The film's script, voice, scenes and infographics stay as they are now.
- R8. Opening the homepage never consumes the monitor intro behind the loader. When the loader ends, the visitor starts at the top of the intro, unless they pressed "Skip intro".
- R9. The video downloads only when the visitor opens the story. It adds no weight to the page load.
- R10. The homepage meets PageSpeed targets on mobile and desktop (see Success Criteria), with no regression to the QA audit.

### Key Decisions

- Continuous video with YouTube-style controls replaces the line-by-line player. (session-settled: user-directed — chosen over the current per-line mp3 player with previous/next chapter only: it stalls midway and reads as slides.) Governs R1, R2, R3, R4, R6.
- Captions must stay in sync and be switchable. (session-settled: user-directed — chosen over captions advanced by estimated beat timing: they drift.) Governs R5.
- Script, narration, scenes and infographics are kept. (session-settled: user-directed — chosen over re-writing or re-voicing the story: the user approved them.) Governs R7.
- The intro must not be skipped on load. (session-settled: user-directed — chosen over the current behaviour, where the page scrolls itself into the portfolio: the user reports the intro is skipped.) Governs R8.

### Success Criteria

- Captions start within 0.3 s of the spoken sentence they show, measured on at least five sampled sentences across the film.
- Lighthouse on the built homepage scores Performance 90 or higher on mobile and 95 or higher on desktop, and Accessibility, Best Practices and SEO 95 or higher on both.
- `node scripts/qa-responsive.cjs` stays at 13 devices x 15 routes with 0 failures and 0 warnings.

### Scope Boundaries

- No change to the script, voice, scene drawings or infographic content (R7).
- No server-side or streaming infrastructure (HLS, adaptive bitrate). One progressive MP4 is enough for a 4.7-minute film.
- Not built: picture-in-picture, a playback-quality menu, thumbnail previews while scrubbing. YouTube has these, but the request did not ask for them. A thumbnail sprite would add a download for little gain. Reconsider if visitors ask.
- Not built: a resume-where-you-left-off memory. The film is under five minutes.

#### Deferred to Follow-Up Work

- The content-gap report (what the owner still needs to supply). It is a non-code deliverable written after this work ships, as the user asked.
- The Events Fusion logo, still awaited from the owner.

---

## Planning Contract

### Key Technical Decisions

- KTD1. Pre-render the film to MP4 from the existing in-page engine, recorded frame by frame on a virtual clock, rather than building a live in-browser timeline. A media element gives native seeking, playback rate, buffering and exact sound-to-picture sync. The current stalls come from chaining 52 audio files with timers. The cost is a file of roughly 10 to 15 MB, fetched only on demand (R9). Implements R1–R4 and R7.
- KTD2. Captions are a WebVTT file attached as a track and drawn by the player's own caption layer (track mode hidden, listening to cue changes), rather than burned into the picture or drawn by the browser. The one exception is iOS native fullscreen (KTD6), where the browser draws the same track because the page's own layer cannot show there. Cue times come from each line's recorded start offset in the render plus Whisper word timestamps for sentence splits. Lines with matching sentence counts split at Whisper's sentence ends. Other lines split in proportion to character length. Implements R5.
- KTD3. The film engine stays in `design/avinash-console.html`, reachable only through a render-only switch (a `film-render` query parameter) that the render script sets. This keeps the single-source rule in `AGENTS.md` and keeps re-rendering possible. Visitors never run it, and never download it: the engine (scene drawing, infographics, line-by-line playback) sits in one marked region of the source, which `scripts/build-site.mjs` strips from `docs/index.html`. The render script loads the unstripped source. Under the switch the engine builds its own minimal stage and must not depend on the visitor dialog's controls: element lookups are null-guarded, and it exposes an explicit end-of-film flag for the recorder instead of the recorder reading a button label. Rejected: deleting the engine, which would make the film impossible to re-render; moving it to a separate design file, which splits the source of truth.
- KTD4. Encode at 1280x720, H.264 High profile, constant quality around CRF 26, `+faststart`, AAC 96 kbps, with a WebP poster from an early frame. One rendition. The scenes are smooth gradients that compress well, so a smaller second rendition is not needed.
- KTD5. While the loader is visible on the homepage, the page does not scroll. The root element is set to `overflow: hidden`, and wheel, touchmove and scroll-key input are cancelled. The visitor's first scroll attempt during the loader dismisses the loader instead of moving the page. Wheel input stays cancelled after the loader is removed until no wheel event has arrived for about 250 ms, so the tail of a trackpad flick that dismissed the loader is swallowed whole rather than scrolling through the intro. Key events aimed at the loader's own buttons and links ("Skip intro", résumé) are never cancelled. When the loader closes on `#/` without a skip request, the page is pinned to the top before the intro starts. Implements R8.
- KTD6. Custom controls rather than the `controls` attribute, so every browser gets the same controls and look. Fullscreen applies to the player container so the caption layer stays visible. iOS Safari has no element fullscreen, so it falls back to the video's own fullscreen, with the caption track switched to the browser's own display there (the exception named in KTD2); the page's caption layer resumes on exit. Implements R2–R6.

### High-Level Technical Design

Render and playback pipeline:

```mermaid
flowchart LR
  A[STORY + SCENES engine<br/>design/avinash-console.html<br/>?film-render] -->|virtual clock, 30 fps| B[scripts/render-story-film.cjs]
  M[per-line mp3s<br/>assets/images/story] --> B
  B -->|frames + line start offsets| C[film.mp4 + poster.webp]
  B -->|offsets| D[scripts/story-captions.py<br/>Whisper word timestamps]
  D --> E[film.en.vtt]
  B -->|duration, chapter starts| F[STORY_FILM constant in source]
  C & E & F --> G[Story player in the site<br/>video preload=none + custom controls]
```

Player state, as directional guidance:

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Ready: open story (poster shown, nothing downloaded)
  Ready --> Loading: play
  Loading --> Playing: canplay
  Playing --> Paused: pause / space / tap
  Paused --> Playing: play
  Playing --> Loading: seek beyond buffer / waiting
  Playing --> Ended: ended
  Ended --> Playing: replay
  Loading --> Error: media error
  Error --> Ready: retry (script list stays usable)
  Ready --> Closed: close / Esc
  Playing --> Closed: close / Esc (pauses, keeps position)
```

### Assumptions

- "Slide format" refers mainly to the stop-start stepping between lines. A continuous video with the existing chapter dissolves resolves it. No new animation is added to the scenes.
- Speed choices are 0.75x, 1x, 1.25x, 1.5x, 1.75x and 2x. The request names "1x up to 2x". 0.75x is added because slowing down is part of the YouTube pattern the user cited.
- Captions default to on. The visitor's caption and speed choices are remembered in localStorage.
- Keyboard shortcuts follow YouTube: Space and K play or pause, J and L skip 10 s, the arrow keys skip 5 s, C toggles captions, M mutes, F toggles fullscreen, Shift+< and Shift+> change speed, and 0–9 jump to that tenth of the film.
- On touch screens, a tap while the controls are hidden only reveals them. A tap while they are visible toggles play/pause, after the double-tap window (about 250 ms) has passed. A double-tap on the left or right third skips 10 s and flashes a skip indicator; a double-tap on the middle third does nothing. The controls hide after 2.5 s of playback and come back on tap, pointer move or keyboard focus. They never auto-hide while paused, while a menu is open, or while a control has focus.

---

## Implementation Units

### U1. Render pipeline for the film, captions and chapter times

**Goal:** Make the film a reproducible build artifact: MP4, poster, WebVTT captions, and the timing facts the player needs.

**Requirements:** R1, R5, R6, R7, R9; KTD1, KTD2, KTD3, KTD4.

**Dependencies:** none.

**Files:**
- `scripts/render-story-film.cjs` (new; port the session prototype at `/tmp/claude-0/-home-user-AvinashG/4df63a01-8daf-539d-82d0-9e0f03cf3dba/scratchpad/film.cjs` and `filmmux.py` when present, otherwise write it from KTD1's method. The repo holds no recorder yet)
- `scripts/story-captions.py` (new)
- `design/avinash-console.html` (render-only switch, `STORY_FILM` constant)
- `assets/images/story/film.mp4`, `assets/images/story/film-poster.webp`, `assets/images/story/film.en.vtt` (generated)
- `scripts/build-site.mjs` (copies story assets by extension filter; add `vtt` so `film.en.vtt` ships, and strip the marked film-engine region from `docs/index.html` per KTD3)

**Approach:**
1. Add the render-only switch. With `film-render` in the query string, the page opens the story at 1280x720 stage size with only the stage visible: no top bar, no caption strip, no controls. The engine draws and times the film exactly as today, but builds its own stage and does not touch the visitor dialog's controls (KTD3). It sets an end-of-film flag the recorder polls.
2. The recorder sets the virtual clock, fakes media playback from the mp3 durations, and syncs Web Animations to the virtual clock on every frame. It records 30 fps stage frames into ffmpeg, logs each line's start offset, then mixes the mp3s in at those offsets.
3. The caption script transcribes each line's mp3 with word timestamps. It splits each script line into sentence cues of at most two caption lines and writes WebVTT cues offset by each line's start time. Cue text is the script's own wording, never Whisper's.
4. The recorder writes the film duration and each chapter's start time into the `STORY_FILM` constant in the source.

**Patterns to follow:** the session prototype named under Files, when present, `scripts/lib/browser.cjs` for launching, `scripts/render-story-voice.py` for the Whisper and ffmpeg conventions.

**Test scenarios:**
- Running the render on a clean checkout produces all three files and updates `STORY_FILM` with 13 chapter starts in ascending order.
- The VTT parses (WEBVTT header, cue times monotonic, no overlap). Every cue's text appears verbatim in `STORY`.
- Five sampled sentence cues start within 0.3 s of the sentence onset in the mixed audio. Measure by re-transcribing the final MP4's audio with word timestamps.
- Film length equals the sum of line durations and gaps, plus the outro, to within 0.5 s.

**Verification:** the MP4 plays end to end in Chromium. Its duration matches `STORY_FILM`. The file is 15 MB or less.

### U2. Video player in the story dialog

**Goal:** Replace the line-by-line controls with a video player that has YouTube-style controls and captions.

**Requirements:** R1–R6, R9; KTD2, KTD6.

**Dependencies:** U1.

**Files:**
- `design/avinash-console.html` (story dialog markup, player CSS, player script; the visitor path no longer calls the line-by-line engine)
- `scripts/qa-story.cjs` (rewritten for the player)

**Approach:**
1. The dialog holds a `video` element with `preload="none"` and `playsinline`. The poster and the track's source are set from script when the dialog first opens, not in the static markup, because a poster attribute downloads even inside a hidden dialog (R9). A caption layer sits over the video, and the control bar sits under it.
2. The control bar has these controls:
   - play/pause
   - back 10 s and forward 10 s
   - a scrubber (pointer drag, click, keyboard, chapter ticks from `STORY_FILM`, buffered range, a time bubble while hovering or dragging)
   - elapsed / total time
   - speed menu, captions toggle and mute/volume
   - the script list as chapters
   - fullscreen
3. Narrow screens: below about 480px the bar becomes two rows. The scrubber and times sit on the top row. The bottom row holds at most six 44px targets: play, back 10, forward 10, captions, speed, and a "more" button whose menu (44px rows) holds mute, chapters and fullscreen. Wider screens show every control in one row.
4. Accessibility: the scrubber is a slider with a spoken value such as "1:20 of 4:43, chapter 3", and its arrow keys step 5 s while the global handler ignores them. Toggles report pressed state. The speed and "more" menus report expanded state, close on Esc and return focus to their button. Global shortcuts skip events that a focused button, slider or menu already handles. The caption layer is not a live region, so screen readers do not read every cue over the voice.
5. Captions: bottom-centred on a semi-opaque dark plate, sized to the video width and never below 11.5px. They rise above the control bar while it shows. On portrait phones they sit in the space below the picture. They must not cover the infographic card's content in any chapter.
6. Keyboard shortcuts and touch gestures follow the Assumptions. Shortcuts apply only while the dialog is open and focus is not in a text field.
7. A centre overlay on the video has four states, each with a 44px or larger control: a large play button over the poster (Ready), a spinner (Loading), a replay button (Ended), and a short message with a Retry button (Error), with the script list still usable. Closing the dialog pauses the video and returns focus to the launcher, as today.
8. The "About N min" label comes from `STORY_FILM`.

**Patterns to follow:** the existing dialog's focus trap and close behaviour (`storyOpen`, `storyClose`). Reuse the footer ride's pointer-capture handling (`rideBind`) for scrubber dragging. Use the site's tap-target and type-size rules from the QA audit.

**Test scenarios:**
- Opening the story downloads no video bytes until play is pressed (request log shows no `film.mp4` request).
- Pressing play starts playback; the scrubber moves; elapsed time increases.
- Dragging the scrubber to 50% sets `currentTime` to half the duration (±1 s). Captions update to the cue at that time.
- Forward 10 adds 10 s. Back 10 subtracts 10 s and clamps at 0. L and J do the same.
- Choosing 1.5x sets `playbackRate` to 1.5. The choice survives closing and reopening the dialog.
- The captions toggle hides the caption layer. C toggles it. The choice persists.
- Clicking chapter 7 in the script list seeks to chapter 7's start time.
- At 320px and 390px widths the control bar fits without horizontal overflow, and every control is at least 44px tall.
- Escape closes the dialog, pauses playback, and returns focus to `#storyLaunch`.
- A failing video source shows the error message with a Retry button, and the script list still opens. Ended shows a replay button that restarts from 0.
- Opening the homepage fetches no poster; opening the story fetches the poster but not the MP4.
- On a touch emulation, one tap with hidden controls reveals them without pausing; a double-tap on the right third adds 10 s without pausing.
- The scrubber exposes a slider role and a readable value; Space on a focused button activates that button only.
- In iOS native fullscreen (emulated or checked on the preview), captions still show.
- In a screenshot of every chapter, the caption does not overlap the infographic card.
- The film shows no links or buttons inside the picture (the no-CTA rule carries over).

**Verification:** `scripts/qa-story.cjs` passes, and a manual watch-through at 1x and 2x shows no stall. After the new dialog markup lands, a short render (the recorder's max-seconds option, about 30 s of film) still runs and finds the end flag, proving U2 did not break re-rendering.

### U3. Keep the homepage intro from being consumed behind the loader

**Goal:** The monitor intro always starts at the top when the loader closes.

**Requirements:** R8; KTD5.

**Dependencies:** none.

**Files:**
- `design/avinash-console.html` (loader script near `window.__vload`, the boot path that runs `render()` and `typeScreen`)
- `scripts/qa-portfolio-refinements.cjs` (new scenario)

**Approach:**
1. While the loader shows on `#/`, set the root element to `overflow: hidden` and cancel wheel, touchmove and scroll keys, except key events aimed at the loader's own buttons and links. The first such input dismisses the loader early, through the same path the loader's own timeout uses. Keep cancelling wheel input after removal until 250 ms pass with no wheel event (KTD5).
2. On dismissal without a skip request, pin the page to the top and reset the intro progress to 0 before the intro listens to scroll.
3. "Skip intro" keeps its current behaviour of jumping to content. Non-home routes are unaffected.

**Patterns to follow:** the existing loader `finish()` and callback list. Mirror the touch-inertia handling in `applyIntro`.

**Test scenarios:**
- Three mouse-wheel notches while the loader shows: when it closes, `scrollY` is 0, the stage is fully opaque and the monitor intro is visible.
- A wheel input during the loader starts its exit within 300 ms and removes it within 800 ms.
- A 1.5 s stream of decaying wheel deltas (a trackpad flick) that starts during the loader leaves `scrollY` at 0 after the stream ends.
- Tabbing to "Skip intro" and pressing Space or Enter skips to content.
- "Skip intro" still lands at the content heading.
- Loading `#/work` directly shows content at the top, with no intro and no scroll lock left behind.
- After the loader closes, normal scrolling plays the intro, as the existing "fast wheel handoff" test expects.

**Verification:** the new scenario and the existing scroll scenarios in `scripts/qa-portfolio-refinements.cjs` pass.

### U4. PageSpeed pass

**Goal:** Measure with Lighthouse and fix the top opportunities until Success Criteria hold.

**Requirements:** R9, R10.

**Dependencies:** U2, U3, so it measures the final page.

**Files:**
- `design/avinash-console.html` (fixes as found)
- `scripts/build-site.mjs` (fixes as found)
- `scripts/qa-lighthouse.cjs` (new; runs Lighthouse on the served `docs/`, mobile and desktop, and prints the four category scores and failing audits)

**Approach:**
1. Run Lighthouse via npm against the local static server, with Playwright's Chromium, for mobile and desktop.
2. Fix in order of measured impact. Likely candidates to confirm, not assume:
   - render-blocking or unused script on first load
   - images without explicit sizes or lazy loading below the fold
   - main-thread work during the loader
   - missing meta description
   - contrast or label findings
3. Record the before and after scores in the PR body.

**Patterns to follow:** `scripts/qa-performance.cjs` for serving and launching; the build's existing terser and clean-css minification.

**Test scenarios:**
- `scripts/qa-lighthouse.cjs` reports mobile Performance ≥ 90 and desktop ≥ 95, and Accessibility, Best Practices and SEO ≥ 95.
- No story media (mp4, mp3, vtt, poster webp) is requested during homepage load.
- The built `docs/index.html` contains none of the film engine's scene-drawing code.

**Verification:** scores meet Success Criteria, and `qa-performance` still passes.

### U5. Documentation

**Goal:** Keep the repo's instructions true after the change.

**Requirements:** R7.

**Dependencies:** U1, U2.

**Files:**
- `AGENTS.md` (story section: the film is rendered with `scripts/render-story-film.cjs` and captions with `scripts/story-captions.py`; re-render after any `STORY` or recording change)
- `assets/images/story/README.md`

**Approach:** Describe the order: narration, then film, then captions. Name the render-only switch and the `STORY_FILM` constant.

**Test expectation:** none, documentation only.

**Verification:** each command named in the docs runs as written.

---

## Verification Contract

- `node scripts/build-site.mjs && node scripts/qa-responsive.cjs`: 13 x 15, 0 failures, 0 warnings.
- `node scripts/qa-story.cjs`: the rewritten player suite.
- `node scripts/qa-portfolio-refinements.cjs`: includes the new loader-scroll scenario and the footer ride.
- `node scripts/qa-journeys.cjs` and `node scripts/qa-performance.cjs`: unchanged suites still pass.
- `node scripts/qa-lighthouse.cjs`: meets Success Criteria.
- Caption sync spot check per U1.
- Vercel preview on PR #22 is Ready. The preview URL comes from Vercel's PR comment (per `AGENTS.md`).

## Definition of Done

- R1–R10 hold, and every unit's verification passes.
- The film, poster and captions are committed under `assets/images/story/`, built into `docs/`, and play on the Vercel preview.
- The line-by-line engine no longer runs for visitors and is not shipped to them. It is reachable only through the render-only switch on the source.
- No leftover scratch code, debug logging or unused player markup in the diff.
- The PR body lists the Lighthouse scores before and after, and the deferred items.

## Sources

- Intro skip reproduction: three wheel notches during the loader moved `scrollY` to 360 of a 1062px runway (session test against `docs/`).
- Loader gate and skip path: `design/avinash-console.html` (`window.__vload`, `finish()`, `skipIntroToContent`).
- Intro progress and landing: `introTick`, `updateIntro`, `applyIntro`, `setupIntroST` in `design/avinash-console.html`.
- Current player: `storyPlayLine`, `storySay`, `storyRenderChapter` in `design/avinash-console.html`.
- Session film recorder: virtual-clock frame capture with Playwright's clock and Web Animations sync, 8583 frames at 30 fps (about 286 s), 0 page errors. A full render took about 25 minutes.
