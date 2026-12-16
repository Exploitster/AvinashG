---
title: "feat: v2 laptop portfolio: finish, harden and verify"
date: 2026-12-16
type: feat
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
depth: standard
---

# feat: v2 laptop portfolio: finish, harden and verify

## Goal Capsule

- **Objective:** `/v2.html` ships as a finished, separate version of the portfolio, built from the owner's handwritten notes. It has a real-time 3D laptop and keyboard career walk and a first-person adventure-bike rating ride. It has no known bugs, and its checks pass. The current homepage stays unchanged.
- **Means:** most of v2 is already built in commit `92c1867`. This plan fixes the defects the repo research verified (U1–U4), makes the build and credits sound (U5), and adds QA that tests the real 3D path (U6). It adds only low-risk polish (U7).
- **Authority:** the user's request ("fix those bugs too and keep going"), then the settled decisions below, then `AGENTS.md`, then this plan.
- **Stop conditions:** stop and report if a fix needs new portfolio content, or if a settled decision proves unworkable.
- **Execution profile:** one PR. The work continues on `claude/charming-ptolemy-uk1lrk` in draft PR Exploitster/AvinashG#26.
- **Who finishes:** `ce-work` implements, then `lfg` reviews and ships. Only the owner merges.

---

## Product Contract

### Summary

The owner's notes ask for a laptop version of the portfolio, kept separate from the live site. It should have:

- a realistic keyboard whose keys hold the career, with logos on keys and a hand pressing them;
- a chat bar below the keyboard;
- checkpoint cards linking to case studies;
- a realistic adventure-bike rating ride.

That build exists. A repo audit then found real bugs: WebGL contexts leak, keys fire behind the story player, the skip link goes to the not-found page, and one label fails contrast. It also found that the v2 audit only exercised the fallback. This plan finishes the version.

### Requirements

- **R1.** The keyboard and the ride survive route changes without piling up WebGL contexts or listeners. Leaving home and returning many times must not trigger "Too many active WebGL contexts".
- **R2.** Keyboard shortcuts on the 3D keyboard act only when the keyboard fills the screen and no dialog (story player, chat, any `aria-modal`) is open.
- **R3.** "Skip the keyboard" moves focus and scroll past the keyboard without changing the route.
- **R4.** All text meets WCAG AA contrast, including the logo chips on the static cards.
- **R5.** A future change to the 3D bundle is never served stale from the one-year vendor cache.
- **R6.** The MIT hand model is credited, and the build checks that v2's résumé link and story film facts match the main source.
- **R7.** A committed QA script tests v2's real 3D path over HTTP:
  - key hover and click, physical keys, the chat guard and the story guard;
  - the skip link;
  - context churn;
  - the ride mount and wheelie;
  - the reduced-motion and no-WebGL fallbacks.

  The responsive audit runs v2 over HTTP and is green.
- **R8.** The main site's `qa-responsive` stays 13×15, 0 failures, 0 warnings.

### Key Decisions

These are settled with the owner; see the lfg brief.

- **v2 is a separate page.** It is built from `design/v2/avinash-laptop.html` to `docs/v2.html`, which is noindex. (session-settled: user-approved, chosen over replacing the homepage.) Governs R8.
- **Real-time three.js, first person.** The scenes use free CC0/MIT assets only. (session-settled: user-approved, chosen over pre-rendered stills.) Governs R1, R6, R7.
- **A key click goes to the checkpoint card.** The card holds "Open case study". (session-settled: user-approved.) Governs R2, R7.
- **No Logitech or KTM names, logos or trade dress.** (session-settled: user-approved; trademark safety.)

### Success Criteria

- `node scripts/qa-v2.cjs` prints PASS for every block and exits 0.
- `QA_PAGE=v2.html node scripts/qa-responsive.cjs` reports 0 failures and 0 warnings.
- `node scripts/qa-responsive.cjs` on main reports 0 failures and 0 warnings.
- The Vercel preview serves `/v2.html` with the 3D keyboard and ride.

### Scope Boundaries

- **Not changed:** the content and copy of the main homepage. The content of v2 stays as it is, apart from the credit line.
- **Not done here:**
  - replacing the hand model with the Godot XR Tools hands (see Deferred);
  - adding an HDR environment map, because `dl.polyhaven.org` is not on this session's network allowlist;
  - a single shared renderer for both scenes.

### Deferred to Follow-Up Work

- **CC0 Godot XR Tools gloved hands.** These would give better hands. They need a joint-rename table and a texture-licence check.
- **Poly Haven golden-hour HDRI** (CC0, as an UltraHDR JPEG of about 120 KB). This would add realistic reflections. It needs that host allowed.
- **Merging the duplicated main/v2 source.** v2 is a fork, so content edits must still be made twice. The build check in U5 catches drift in the résumé link and story film facts.

---

## Planning Contract

### Key Technical Decisions

- **KTD1. Release contexts explicitly.** Do not rely on garbage collection.
  - Cache the WebGL probe once and release it with `WEBGL_lose_context`.
  - Each scene's `destroy()` calls `renderer.forceContextLoss()`, disposes its geometries, materials and textures, and removes the listeners it added.
  - Rejected alternative: one renderer for both scenes. That is a larger refactor, and with contexts released, two scenes are well under Android's limit of 8.
- **KTD2. The key guard asks the page.** It does not track state. It bails if `storyOpenNow`, or if any visible scrim holds `[aria-modal="true"]`, or if focus is in an editable field.
- **KTD3. Cache key from content.** The build hashes `docs/vendor/v2-scene.js`, then replaces the `?v=` value in `docs/v2.html`. The source keeps a placeholder token.
- **KTD4. v2 QA is its own script.** It uses `serveDocs()` and `launchBrowser()`, following `qa-performance.cjs` and `qa-story.cjs`. `qa-responsive.cjs` switches from `file://` to `serveDocs()`, so the same audit can load the GLBs. If main's result changes under HTTP, investigate the cause rather than accept new failures. As a last resort, main alone keeps `file://`.

### Assumptions

- SwiftShader WebGL in headless Chromium is a fair stand-in for a GPU in functional checks. It is not a fair stand-in for performance.
- The hand GLBs come from `@webxr-input-profiles/assets`, MIT, "Copyright (c) 2019 Amazon".

---

## Implementation Units

### U1. Stop WebGL context and listener leaks

- **Files:** `design/v2/avinash-laptop.html` (`kbCanWebGL`, mount resize listener), `design/v2/kb-scene.mjs` (`destroy`, visibility listener, idle loop), `design/v2/ride-scene.mjs` (`destroy`).
- **Approach (KTD1):**
  - Cache the probe result.
  - In `destroy()`: `forceContextLoss`, traverse and dispose, clear timers, remove the `visibilitychange` listener.
  - The page removes its resize listener on teardown.
  - The keyboard's idle loop stops after a few seconds of no input. Any hover or press restarts it.
- **Test scenarios:**
  - Go home → work → home 20 times. Active contexts stay at most 3, and Chromium logs no "Too many active WebGL contexts".
  - After the keyboard is idle, it stops scheduling frames. A hover wakes it, and the hovered key lights.

### U2. Keys stand down behind dialogs (R2)

- **Files:** `design/v2/avinash-laptop.html` (`kbBindKeys`).
- **Approach:** apply KTD2.
- **Test scenarios:**
  - With the story open over the pinned keyboard, `M` then `2` leave the scroll position and the hash unchanged.
  - Typing in the chat does not trigger keys.
  - With the story closed, `M` still jumps to the Masters' Union checkpoint.

### U3. Skip link (R3)

- **Files:** `design/v2/avinash-laptop.html`.
- **Approach:** the link's click handler calls preventDefault, scrolls past the pin, and focuses `#kbAfter`.
- **Test scenario:** pressing Enter on the skip link leaves the hash at `#/`, keeps the hero visible (not "Nothing at that address"), and puts focus on `#kbAfter`.

### U4. Logo chip contrast (R4)

- **Files:** `design/v2/avinash-laptop.html` (`.kb-card-logo`).
- **Approach:** give the chip its own dark ink colour.
- **Test expectation:** the responsive audit reports no contrast failure.

### U5. Build: cache key, credit, fact check (R5, R6)

- **Files:** `scripts/build-site.mjs`, `design/v2/avinash-laptop.html`, `docs/images/v2/` (notice), `design/v2/kb-scene.mjs` (stale comment).
- **Approach:**
  - Apply KTD3.
  - Copy the MIT licence text next to the GLBs.
  - Add a short credits line in the v2 footer.
  - The build fails if v2's `RESUME_URL` or `STORY_FILM` differ from main's.
- **Test scenarios:**
  - `docs/v2.html` references `vendor/v2-scene.js?v=<8+ hex>`, and the hash changes when the bundle changes.
  - Changing v2's `RESUME_URL` makes the build throw.

### U6. QA over HTTP (R7, R8)

- **Files:** new `scripts/qa-v2.cjs`; `scripts/qa-responsive.cjs` (`serveDocs`); `scripts/lib/browser.cjs` (`.glb` MIME type); `AGENTS.md` layout table.
- **Approach (KTD4):** blocks for desktop, touch, reduced motion and no WebGL. Each block asserts on `window.__kb` and `window.__ride` and their hooks, and asserts no `pageerror`. SwiftShader's ReadPixels warnings are filtered out.
- **Test scenarios:**
  - Every role key lights and shows its card.
  - A click opens the checkpoint card, with a case-study link.
  - The scenarios from U2 and U3.
  - Context churn, as in U1.
  - The ride mounts on scroll, and revving raises the wheelie pitch.
  - Reduced motion: the static list shows 8 cards, and neither `v2-scene.js` nor a `.glb` is requested.
  - No WebGL: the same static fallback, with the SVG ride kept.

### U7. Low-risk polish

- **Files:** `design/v2/ride-scene.mjs`, `design/v2/kb-scene.mjs`.
- **Approach:**
  - Both scenes already cap the pixel ratio (`maxDpr`). Lower that cap on screens under 600px wide.
  - Pause the ride's frames while the tab is hidden.
  - Nothing else.
- **Test expectation:** none beyond U6. Screenshots confirm nothing regressed.
- **Outcome: no code change, on purpose.** Both mounts already lower the cap on phones: at 760px wide and under, the keyboard uses 1.5 instead of 1.75 and the ride uses 1.25 instead of 1.5. Lowering it again under 600px would soften the keys on exactly the screens where the owner asked for a sharp keyboard. The ride's frames are driven by `requestAnimationFrame`, which browsers already stop in hidden tabs, so a separate pause adds nothing.

---

## Verification Contract

- Run `node scripts/build-site.mjs`.
- Run `node scripts/qa-responsive.cjs` (main).
- Run `QA_PAGE=v2.html node scripts/qa-responsive.cjs`.
- Run `node scripts/qa-v2.cjs`.
- Spot-run `node scripts/qa-journeys.cjs` and `node scripts/qa-performance.cjs` on main.
- Take screenshots of the keyboard and the ride at 1440 and 390.

## Definition of Done

- Every unit is implemented and every check above is green.
- `docs/` is regenerated and committed.
- PR #26 is updated. Its body describes v2 and lists the deferred items.
- The Vercel preview URL for `/v2.html` and the PR URL are reported.

## Sources

- Repo research: `/tmp/compound-engineering-0/ce-plan-research/5d64779e/repo-research.md`. The context leaks, the story key collision and the skip-link 404 were all reproduced there.
- Web research: `/tmp/compound-engineering-0/ce-plan-research/5d64779e/web.md`. It covers the Android 8-context limit, `forceContextLoss`, the CC0 hand and HDRI options, and postprocessing compatibility.
