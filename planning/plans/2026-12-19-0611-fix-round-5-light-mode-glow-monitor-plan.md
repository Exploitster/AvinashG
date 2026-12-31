---
title: "Round 5: key glow, calm light mode, mobile card, monitor, mouse and content QA - Plan"
date: 2026-12-19
type: fix
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
depth: deep
---

# Round 5: key glow, calm light mode, mobile card, monitor, mouse and content QA - Plan

## Goal Capsule

- **Objective:** A visitor can read every logo on the keyboard while the current checkpoint stands out, and light mode is comfortable to look at in both versions. The mobile card leaves room to scroll. The video plays inline, switching versions keeps the tab and the theme, and the monitor shows only what can be read. The mouse looks like a real mouse, and every claim on the site traces to the owner's own material.
- **Means:**
  - The key highlight moves to the backlight alone (KTD1).
  - One theme key is shared by both pages, with a softer palette and real material colours in the 3D scene (KTD2, KTD3).
  - The mobile card collapses its detail behind "See more" (KTD5).
  - The monitor's hero is cut down to what reads at its size, laid out separately for phone and desktop (KTD6).
  - The mouse is rebuilt procedurally against real proportions (KTD7).
  - A claim-by-claim audit against the résumé (KTD8).
- **Authority:** First the owner's round 5 message and the decisions in Key Decisions below. Then `AGENTS.md`, then this plan.
- **Stop conditions:** Stop and report in any of these cases:
  - a fix needs portfolio content the owner has not supplied;
  - a settled decision proves unworkable;
  - any of the three responsive audits stops being green: `node scripts/qa-responsive.cjs` must stay 13x15 with 0 failures and 0 warnings, and the two below must stay green too.
- **Execution profile:** One PR. The work continues on `claude/charming-ptolemy-uk1lrk` in draft PR Exploitster/AvinashG#26.
- **Who finishes:** `ce-work` implements, then `lfg` simplifies, reviews and ships. Only the owner merges.

---

## Product Contract

### Summary

This round fixes eleven things the owner saw on the round 4 preview:

- **Keys:** the checkpoint key's logo is lost in a bright, pulsing glow.
- **Light mode:**
  - it glares and washes the desk and the icons out;
  - it exists only in v2, and it does not carry across the switch between versions;
  - the normal version has no way to turn it on.
- **Mobile card:** it fills the screen, so there is no room to scroll.
- **Video:**
  - an "Open on YouTube" link the owner does not want;
  - the request that the video play through the YouTube embed.
- **Mode switch:** Interactive opens in a new tab.
- **Monitor:** it shows two buttons that cannot be clicked, plus text too small to read.
- **Mouse:** it does not look real.
- **Content:** the owner wants proof that nothing on the site is invented.

### Problem Frame

The owner reviewed PR #26's preview on a phone and on a desktop. Each item above is something they saw. The common thread is that the 3D version should read like a photograph of a real desk, and light mode should be a calm daytime version of the same desk. Neither should glare or recolour real objects. The site should hold only what the owner actually did.

### Key Decisions

- **Only the backlight marks the current key.** (session-settled: user-directed — chosen over brightening or pulsing the icon itself, which is what round 4 did: the bright, pulsing icon washes the logo out.) Governs R1, R2.
- **Light mode follows UI guidelines, and real materials keep their real colours.** WCAG AA contrast, no near-white floodlight. The walnut desk stays brown, the steel stays steel, the keycaps stay black, the mouse keeps its colour. Only the room's light and the UI chrome change. (session-settled: user-directed — chosen over tinting every 3D material lighter: the owner found that glaring and odd.) Governs R3, R4, R5.
- **One shared theme across both versions.** Light chosen in either version stays light after switching. (session-settled: user-directed — chosen over a v2-only theme stored separately: the owner wants the mode to persist across the switch.) Governs R6, R7.
- **A theme switch in the normal version's main header.** On narrow phones it moves into the menu drawer. (session-settled: user-directed — chosen over no theme control in the normal version; the owner's sentence was cut off at "within the main", read as the main header.) Governs R8.
- **Short mobile card with "See more".** Mobile only; the title, highlights and CTA stay visible, the longer copy before the CTA folds away, and the CTA still opens the page. (session-settled: user-directed — chosen over the current tall card: it covers the screen and leaves no room to scroll.) Governs R9, R10.
- **No "Open on YouTube" link; the video plays through the embed.** (session-settled: user-directed — chosen over an external link: it is not needed, and the embed plays inline.) Governs R11.
- **Switching versions stays in the same tab.** (session-settled: user-directed — chosen over a new tab: it is the same website, only the mode changes.) Governs R12.
- **The monitor drops the buttons and the unreadable text.** Its layout is sized for mobile and for desktop. (session-settled: user-directed — chosen over the full hero replica with nav, pills and lede: those are not clickable and cannot be read.) Governs R13, R14.
- **A realistic mouse.** It is modelled on real, well-regarded free references: CC0/MIT only, with no brand trade dress. (session-settled: user-directed — chosen over the current egg-shaped mouse.) Governs R15.
- **A content audit against the owner's material.** (session-settled: user-directed — chosen over leaving copy that has not been checked: the owner wants no invented content.) Governs R16, R17.

### Requirements

**Keys**
- R1. The current checkpoint key is marked by a brighter backlight: the light around and under the keycap, and its spill onto neighbours and the desk. Optionally the keycap also rises slightly.
- R2. The logo or icon on every keycap renders at its resting brightness whether the key is current, hovered or idle. It never pulses or flashes, and bloom never washes it out. Party mode keeps its rainbow on the backlight, not on the logo faces.

**Light mode**
- R3. Light mode's page surfaces are a soft, low-glare neutral, not near-white. All text and UI meet WCAG AA contrast (4.5:1 body, 3:1 large text and UI glyphs).
- R4. In the 3D scene, light mode changes only the room: background, fog, wall, floor, ambient and lamp light, and bloom. The desk stays walnut, the mat stays dark felt, the keycaps, monitor and mouse keep their materials, and the logos stay legible.
- R5. Light mode never makes icons or logos harder to see than dark mode does, in either version.

**Theme across versions**
- R6. One stored choice drives both pages. An existing `v2-theme` choice is honoured once, so visitors who chose light in round 4 keep it.
- R7. The theme applies before first paint on both pages, with no flash of the other theme on load or after a switch.
- R8. The normal version has a light/dark switch in its main header, shown on the default homepage and in `?view=normal`. Where the header has no room, it appears in the menu drawer instead. It is a labelled switch (`role="switch"`, `aria-checked`) with distinct sun and moon icons.

**Mobile card**
- R9. At 760px and below, the checkpoint card shows:
  - the kicker line;
  - the logo, title and subtitle;
  - the hook;
  - the highlight stats;
  - the CTA.

  The bullet points and chips go behind a "See more" toggle, which expands in place and reads "See less" when open.
- R10. Tapping the CTA still opens the key's page. The collapsed card leaves visible keyboard above it on a 390x844 phone (target: the card no more than about 40% of the viewport height). Desktop cards are unchanged.

**Video, switching, monitor, mouse**
- R11. The story video section has no "Open on YouTube" link. Play replaces the poster with the youtube-nocookie embed and plays inline.
- R12. Interactive on the normal version, and Normal on v2, navigate in the same tab, and the theme carries across (R6).
- R13. The v2 monitor's hero screen shows the headshot, the name, a short role line and the typed headline, with the caret and glitch. It shows no CTA pills, no nav links and no lede paragraph.
- R14. The monitor's text is sized for how large the monitor renders. On a phone (760px or narrower) a dedicated layout uses fewer, larger elements; on desktop the layout keeps a clear hierarchy (headline first, then name and role, then photo). No text on the screen is smaller than it can be read at the default desk and top views.
- R15. The mouse matches a real modern ergonomic mouse:
  - proportions of roughly 120 x 63 x 40 mm;
  - a split between the two buttons and side grips;
  - a rubber wheel;
  - matte plastic with a low clearcoat;
  - a subtle, unbranded RGB strip.

  It sits on the mat to the right of the keyboard, turned slightly inward like a right-handed setup. It has no bright green wheel. The wheel turns a notch with each checkpoint step.

**Content**
- R16. Every factual claim in both sources traces to the owner's material: companies, roles, dates, metrics, projects, places, certifications and education. The material is the published résumé (v3, the file `RESUME_URL` links to; the PDF in `assets/` is an older copy), the content reports in `planning/reports/`, and owner-supplied facts recorded in earlier plans.
- R17. Any claim without a source is removed or replaced with a visible "not written yet" note, in both sources. A report lists every claim checked, its source and the outcome.

### Acceptance Examples

- AE1. On v2 at the Chat360 checkpoint (desktop, dark): the V key's logo looks the same as on an idle key, the green light around the V key is clearly brighter than around other keys, and nothing flashes. Covers R1, R2.
- AE2. A visitor picks Light on v2, presses Normal, lands on the normal homepage already light, then presses Interactive and is back on v2 in the same tab, still light. Covers R6, R7, R12.
- AE3. In light mode on v2's desk view, the desk is walnut brown, the keycaps are black with legible logos, and the room around them is a soft daytime grey. Covers R3, R4, R5.
- AE4. On a 390x844 phone at the AIESEC checkpoint, the card shows title, hook, stats and the CTA with a "See more" button; tapping it reveals the bullets; tapping the CTA opens AIESEC's page. Covers R9, R10.
- AE5. On the normal homepage, Play on the story video plays it inline, and there is no "Open on YouTube" link. Covers R11.

### Success Criteria

- The owner can identify each checkpoint's logo while it is highlighted.
- Light mode reads as calm in screenshots of both versions, and an automated contrast check passes in both themes on both versions.
- All existing QA gates stay green.

### Scope Boundaries

- The 3D rating ride is not themed. It is a scene with its own sky and stays as it is in both themes.
- The story film player stays dark in both themes, as it did in round 4.
- The default homepage's desk intro stays a dark scene in light mode; see Assumptions.
- Considered and not built: live theme sync between two open tabs (a `storage` listener). A second tab picks up the theme on its next load.
- Considered and not built: a third, "system" theme option that follows `prefers-color-scheme`. The owner asked for a two-way switch. A first visit still defaults to dark as today. Build it only if the owner asks.

### Sources

- The owner's round 5 message in this session, which supplied every Key Decision.
- The published résumé v3 at `RESUME_URL` (a Google Drive file, read through the Drive connector): the résumé the audit checks against. Its text holds contact details, so it is kept in the session scratchpad and never committed. `assets/avinash-garudapalli-resume.pdf` predates v3 and is used only for history.
- Earlier plans in `planning/plans/` that record owner-supplied facts.
- `planning/reports/2026-12-09-content-gaps.md` and `planning/reports/2026-10-26-about-content.md`: earlier owner-supplied content.
- `AGENTS.md`: build, QA and content rules.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **The backlight carries the highlight; the logo face's emissive is constant.** In `design/v2/kb-scene.mjs`'s frame loop, `e.top.material.emissiveIntensity` no longer scales with `e.lit` or `e.up`. It stays at one resting value, low enough that bloom does not bloom it (tile logos lower still, as now). The highlight comes from these instead:
  - the key's glow ring (`e.ring` opacity and scale);
  - the keycap body's edge emissive (`e.cap`);
  - the spot light, moved down to plate height under the active cap's top face so it lights the neighbours and the plate, not the key's own logo.

  Their target values rise so the difference stays obvious once the face no longer brightens. Party mode tints rings and caps, not `tops`. Governed by Key Decision 1.
- KTD2. **One storage key, `site-theme`, read by a pre-paint script in both pages.** Both pages are on the same origin, so `localStorage` is shared. The inline head script reads `site-theme` and sets `data-theme` before CSS paints. If `site-theme` is missing it reads `v2-theme` once and copies it over. Writers (`kbSetTheme` in v2, the new header switch in main) write `site-theme`. Governed by Key Decision 3.
- KTD3. **A softer light palette, defined once and copied into both sources.**
  - Surfaces are warm stone neutrals, roughly L* 90–94 for the page and L* 96 for panels, instead of `#F4F6F5`/`#FFFFFF`.
  - Text is a deep green-black.
  - The accent stays the deep green that already clears AA.
  - The values are tuned with the contrast check (U10), not by eye alone.

  The main source gets the same token block, plus overrides for its own hard-coded colours that v2's block does not cover. v2 keeps its v2-only selectors. Governed by Key Decision 2.
- KTD4. **In the 3D scene, `setTheme` touches the room, not the objects.** It drops the `desk.material.color`, `mat.material.color`/`map` and similar material swaps. It changes `scene.background` and fog to a soft daytime grey, wall and floor to muted daylight tones, hemisphere and lamp intensity, `scene.environmentIntensity`, tone-mapping exposure and bloom strength. `DESK_LIGHT` goes away. Governed by Key Decision 2.
- KTD5. **The mobile card's detail sits in a `.kb-card-more` wrapper.** `kbCardHtml` wraps the bullet list and chips in a container with a "See more" toggle button (`aria-expanded`, `aria-controls`). CSS hides the wrapper's content only at 760px and below, unless the toggle has opened it. On desktop the toggle is hidden and the content shows. The open state lasts only for that card's life: showing a new checkpoint's card starts collapsed. Governed by Key Decision 5.
- KTD6. **The monitor hero drops chrome and gets two layouts.** `KB_HERO` in v2 loses `acts`, `nav`, `cta` and `lede`, and gains a short role line taken from the existing kicker text, with no new claim. In `kb-scene.mjs`, `drawHero` draws a desktop layout and a compact layout. The compact one is a larger headshot, then a larger headline, the name and the role line, chosen with the scene's own `narrow()` predicate (portrait aspect, the same test that pulls the camera back), so phones and portrait tablets both get it. `resize()` re-draws the current screen when `narrow()` changes. Governed by Key Decision 8.
- KTD7. **The mouse is rebuilt procedurally, using real dimensions and a real material breakdown.** The network allowlist blocks most asset sites (Sketchfab, Poly Haven, CGTrader). Allowed hosts (GitHub, Hugging Face, Wikimedia) may hold a CC0/MIT mouse model, so look there first. Use one only if it is CC0/MIT, unbranded and under about 300 KB. Otherwise build it:
  - a shell from a lofted profile, with a palm hump at the back, a slight right-hand tilt and a thumb flare;
  - a button split and side grips as separate meshes;
  - a ribbed rubber wheel;
  - matte black plastic (roughness about 0.6, low clearcoat);
  - a thin unbranded RGB light strip that follows the keyboard's colour and party mode.

  It is placed on the mat at the keyboard's right with a slight inward yaw. The wheel turns a notch on each `setActive` change, which ties it to scrolling. Governed by Key Decision 9.
- KTD8. **The content audit is a report plus edits in both sources.** The authority is résumé v3 (`RESUME_URL`); claims added by the résumé-v3 commit (3449c60) are checked against it, never against the older PDF in `assets/`. The implementer takes the v3 text and lists every claim-bearing string in both sources: data tables (`PROFILE`, roles, `EXPERIMENTS`, `KB_KEYS` card bodies, `KB_HERO`), page copy, the assistant's index source, and the story script. Each claim is marked supported, supported elsewhere (citing the owner material), or unsupported. Unsupported copy is removed or replaced with a visible "not written yet" note in both sources. An unsupported line in the recorded story narration is not re-recorded in this round. It is listed in the report for the owner, because re-recording changes the film. Governed by Key Decision 10.
- KTD9. **Same-tab switching honours the existing `data-same-tab` marker in the main source.** Main's `preparePageLink` returns early for anchors with `data-same-tab`, as v2's copy already does, and `#toInteractive` carries it. Governed by Key Decision 7.
- KTD10. **The theme switch in the main header is an icon-only switch.** It reuses v2's `.kbt-switch` look: a track, a thumb, and a moon or sun. It is at least a 40px target, with the accessible name "Light mode" (`aria-label`) and `aria-checked`; that accessible name is what R8's "labelled" means in the header. It sits before the menu button. At 420px and below it hides from the header and a labelled switch appears in the menu drawer. The audit's 320px and 360px widths must stay at 0/0. Governed by Key Decision 4.

### Assumptions

- The cut-off "within the main" means the main header, not the main content area.
- "Click on the city" in the card request means clicking the CTA (or the card), which opens the detailed page.
- The default homepage's desk intro (an SVG scene before the page) stays dark in light mode, like the story player, and the page under it follows the theme. Recolouring its ~125 SVG colour literals is a separate job.
- The mouse wheel turning on each checkpoint step answers "the animation of the mouse". The mouse body itself stays still, as a real mouse does when nobody holds it.
- The role line on the monitor reuses "AI Product Manager" from the existing kicker. It adds no new claim.

### Sequencing

1. U1, U2, U3, U7 and U8 land in that order: U1, U3, U7 and U8 all change `design/v2/kb-scene.mjs`, and U3 needs U2's theme plumbing.
2. U2 (theme plumbing and tokens) comes before U3, U6, U10 and U11, which build or test on it.
3. U4 and U5 are independent of the others.
4. U9 (content audit) is independent and can run at any point.
5. U11 closes the round.

---

## Implementation Units

### U1. The current key glows from the backlight, not the logo

**Goal:** The checkpoint key stands out by its backlight while its logo keeps its resting brightness.

**Requirements:** R1, R2.

**Dependencies:** none.

**Files:** `design/v2/kb-scene.mjs`, `scripts/qa-v2.cjs`.

**Approach:**
1. In the frame loop's per-key block, hold `e.top.material.emissiveIntensity` at one resting value (KTD1). Keep the tile reduction.
2. Move `spot` below the active cap's top face (plate height) before raising it; today it sits just above the key and lights the logo itself. Then raise the active and hovered targets of `e.ring` (opacity, scale), `e.cap` emissive and `spot`, so the current key is still clearly marked.
3. In `partyFrame`, stop tinting `tops.material.emissive` and `tops.material.emissiveIntensity` beyond a fixed value. The rainbow rides the rings, caps, pool, strip and halo.
4. Expose the face emissive through the existing debug handle (`window.__kb`) so the test can read it.

**Patterns to follow:** the existing `e.lit` and `e.up` easing; the tile-logo comment about bloom.

**Test scenarios:**
- At a checkpoint, the current key's face emissive equals an idle key's face emissive.
- At a checkpoint, the current key's ring opacity is above every idle key's.
- Hovering a key does not change its face emissive.
- With party mode on, face emissive stays at its resting value while ring colours change.
- In a screenshot at a checkpoint, the current key's logo face luminance is within a small tolerance of an idle key's logo face (same logo type), while the ring area around it is clearly brighter.

**Verification:** Screenshots at the Chat360 and AIESEC checkpoints show the logo as crisp as on idle keys, with a clearly brighter surround. The `qa-v2` check passes.

### U2. One theme for both versions, with a softer light palette and a header switch on the normal version

**Goal:** Light mode is calm, shared across versions, and reachable from the normal version.

**Requirements:** R3, R5, R6, R7, R8.

**Dependencies:** none.

**Files:**
- `design/avinash-console.html`
- `design/v2/avinash-laptop.html`
- `scripts/qa-v2.cjs`
- `scripts/qa-responsive.cjs`, only if a new check is needed for the switch

**Approach:**
1. Replace v2's pre-paint script with the shared `site-theme` reader (KTD2) and add the same script to the main source's head. Update `kbIsLight` and `kbSetTheme` to read and write `site-theme`, with the one-time `v2-theme` migration.
2. Retune the light token block in v2 (KTD3): page ground, panels, rules, text and accent. Tone down v2-only overrides that use pure white (`.kb-card`, dock, sheet, `.kbs`) to the new panel tone.
3. Copy the token block into the main source, then add main-only overrides for hard-coded dark colours, found by searching hex and rgba literals in its CSS. Keep the mint bands and story scrim as v2 does.
4. Add the header theme switch to the main source (KTD10) and its drawer twin. Wire both to one `setTheme` helper that writes storage, flips `data-theme` and syncs `aria-checked`.

**Patterns to follow:** v2's `.kbt-switch`, `.kbt-theme`, `kbSetTheme`; main's drawer story button for the drawer twin.

**Test scenarios:**
- Choosing light on v2, then loading `index.html?view=normal`, renders light before first paint.
- Choosing dark on main, then loading `v2.html`, renders dark.
- A stored `v2-theme=light` with no `site-theme` loads light on both pages and writes `site-theme`.
- The header switch's `aria-checked` matches the theme after a toggle and after a reload.
- At 390px the header switch is hidden and the drawer switch toggles the theme.
- With storage blocked, both pages load dark without errors.

**Verification:**
- The light-theme audits (U10) pass on both versions.
- All three responsive audits stay 0/0.
- Screenshots of the normal homepage and three content pages in light mode look calm, with no stray dark blocks.

### U3. The 3D scene's light mode changes the room, not the objects

**Goal:** In light mode the desk, mat, keys, monitor and mouse keep their real colours, under soft daylight.

**Requirements:** R4, R5.

**Dependencies:** U2.

**Files:** `design/v2/kb-scene.mjs`.

**Approach:**
1. Rewrite `setTheme` per KTD4: remove the desk and mat material swaps and `DESK_LIGHT`, and keep the felt map.
2. Pick daylight values for background and fog, wall, floor, hemisphere ground colour and intensity, lamp, environment intensity, tone-mapping exposure, bloom strength and underglow pool opacity. The keycap face emissive stays at KTD1's resting value; if logos still bloom in light mode, lower the bloom strength instead.

**Patterns to follow:** the current `setTheme` structure and the round 3 note in `AGENTS.md` on bump maps and NaN pixels under bloom.

**Test scenarios:**
- After switching to light, the desk material colour equals its dark-mode colour.
- After switching to light, the mat keeps its felt map.
- Switching dark, light, dark restores every room value exactly.
- In `qa-v2`, at the desk view in each theme, sample screenshot pixels on a few logo faces and the keycap body beside them: the logo-to-keycap luminance contrast is at least 3:1, and light mode's ratio is not lower than dark mode's (R5).

**Verification:**
- Screenshots of the desk view and top view, in light at 1440x900 and 390x844, show a walnut desk, black keys with legible logos and no glare.
- The top view's mean brightness is not blown out: under about 200 of 255.

### U4. The mobile checkpoint card folds its detail behind "See more"

**Goal:** On phones the card is short enough to leave room to scroll.

**Requirements:** R9, R10.

**Dependencies:** none.

**Files:** `design/v2/avinash-laptop.html`, `scripts/qa-v2.cjs`.

**Approach:**
1. In `kbCardHtml`, wrap the bullets and chips in `.kb-card-more`. Put the "See more" toggle inside `.kb-card-foot`, next to the CTA, where the Key label is hidden on mobile: a separate toggle row pushes several cards past the 40% target. Render the wrapper and toggle only when there is content.
2. In CSS at 760px and below, collapse the wrapper unless it is open, and show the toggle at 44px or taller. On desktop, hide the toggle.
3. Wire the toggle with event delegation on the card. Stop it from starting the hand press or the scroll gesture.
4. Drop the now-redundant mobile `nth-child` hiding rules.
5. Retarget every `.kb-card > ul` rule (base, the 760px block, the short-screen block, light theme) to `.kb-card-more > ul`, so desktop bullets keep their indent, size and colour.

**Patterns to follow:** the existing card CSS block and its `max-height` rule; v2's other `aria-expanded` toggles.

**Test scenarios:**
- At 390x844, every checkpoint's collapsed card height is at most about 40% of the viewport, and the toggle reads "See more".
- Tapping "See more" shows the bullets and sets `aria-expanded="true"`; tapping again hides them.
- Tapping the CTA opens the key's page.
- At 1440x900, the toggle is not visible and the bullets show, with the same computed padding and colour as before the change.
- A key with no bullets or chips renders no toggle.

**Verification:** The `qa-v2` checks pass, and the v2 responsive audit stays 13x19 0/0.

### U5. The story video plays inline, with no "Open on YouTube" link

**Goal:** The video section has one way to play: inline through the embed.

**Requirements:** R11.

**Dependencies:** none.

**Files:** `design/avinash-console.html`, `design/v2/avinash-laptop.html`.

**Approach:**
1. Remove the `Open on YouTube` anchor from `storyVideo()` in both sources. Keep the "5 min · plays from YouTube" note or simplify it.
2. Keep `wireStoryVideo`'s youtube-nocookie iframe swap.
3. Confirm the embed URL carries `autoplay=1&playsinline=1`.

**Test scenarios:**
- The rendered video section contains no link to `youtu.be` or `youtube.com/watch`.
- Clicking Play inserts an iframe whose `src` starts with `https://www.youtube-nocookie.com/embed/`.

**Verification:** A browser check on both pages. The responsive audits stay green.

### U6. Switching versions stays in the same tab

**Goal:** Interactive and Normal navigate in place.

**Requirements:** R12.

**Dependencies:** U2 (theme carry-over).

**Files:** `design/avinash-console.html`, `scripts/qa-v2.cjs`.

**Approach:**
1. Add `data-same-tab` to `#toInteractive`.
2. Make main's `preparePageLink` return early for that marker, mirroring v2 (KTD9).
3. Check that v2's `#kbNormal` already has the marker and is honoured.

**Test scenarios:**
- On `index.html?view=normal`, `#toInteractive` has no `target` attribute after links are prepared.
- Clicking it loads `v2.html` in the same page.

**Verification:** A browser check; covered by a new `qa-v2` assertion.

### U7. The monitor shows only what reads, sized for phone and desktop

**Goal:** The monitor's hero has no fake buttons and no unreadable text, and it reads at both viewport sizes.

**Requirements:** R13, R14.

**Dependencies:** U1 (same file).

**Files:** `design/v2/kb-scene.mjs`, `design/v2/avinash-laptop.html`, `scripts/qa-v2.cjs`.

**Approach:**
1. Trim `KB_HERO` (KTD6).
2. In `drawHero`, remove the top-bar nav and CTA, the lede and the action pills.
3. Lay out the desktop variant with a clear hierarchy, and add a compact variant for narrow viewports.
4. Choose the variant with the scene's `narrow()` predicate.
5. Re-draw from `resize()` when `narrow()` changes.
6. Keep the typing timeline, caret and glitch, with the lede fade removed.

**Patterns to follow:** the existing `setScreen`/`typeFrame`/`drawScreen` timeline; `wrapLines`.

**Test scenarios:**
- `KB_HERO` has no `acts`, `nav`, `cta` or `lede` fields.
- At 390x844 and 768x1024 the scene reports the compact screen layout; at 1440x900 the desktop layout.
- Resizing from 1440x900 to 390x844 switches the layout.
- Legibility floor: the scene exposes, through `window.__kb`, the smallest text's font size on the screen canvas and the screen's projected height in CSS pixels. At the default desk view at 1440x900 and 390x844, the smallest text projects to at least 11.5 CSS px (the site's own type floor), and `qa-v2` fails below it.

**Verification:** Screenshots of the desk view at 1440x900 and 390x844 show a legible headline, name and photo, and no pills.

### U8. A realistic mouse

**Goal:** The mouse reads as a real modern mouse in the desk view.

**Requirements:** R15.

**Dependencies:** U1, U7 (same file).

**Files:** `design/v2/kb-scene.mjs`; any adopted CC0/MIT asset under `assets/images/v2/` with its licence noted in `assets/images/places/CREDITS.md` or a sibling credits file.

**Approach:**
1. Spend one bounded search on allowed hosts for a CC0/MIT, unbranded, small GLB mouse (KTD7). Without a clear licence, build procedurally.
2. Build the shell, button split, side grips, rubber wheel and RGB strip as separate meshes with physical materials.
3. Place the mouse on the mat to the keyboard's right with a slight inward yaw, in contact with the surface and casting a soft shadow.
4. Tie the RGB strip to `setParty` and the hue cycle.
5. Advance the wheel a notch per `setActive` change, eased; under reduced motion it steps to the new notch without easing.

**Patterns to follow:** `mouseGeometry()`; the keycap materials (grain roughness map); the existing hand and keyboard shadow setup.

**Test scenarios:**
- The mouse sits on the mat, with the bottom of its bounding box at the mat's top.
- After `setActive` changes, the wheel's rotation has advanced.
- Under reduced motion, the wheel advances one notch with no intermediate frames.

**Verification:** Desk-view screenshots in dark and light show a believable mouse beside the keyboard. Frame time does not regress noticeably: the `qa-v2` idle and WebGL checks pass.

### U9. Content audit against the owner's material

**Goal:** Nothing on either version is invented.

**Requirements:** R16, R17.

**Dependencies:** none.

**Files:**
- `design/avinash-console.html`
- `design/v2/avinash-laptop.html`
- `planning/reports/2026-12-19-content-audit.md` (new)
- `rag/` index source, if copy changes affect it

**Approach:**
1. Read résumé v3's text (already saved to the session scratchpad as `resume-v3.txt`; if missing, read it again through the Drive connector, and stop under the content stop condition if it cannot be read).
2. Enumerate claim-bearing strings in both sources (KTD8), grouped by section.
3. Mark each claim's source, or mark it unsupported.
4. Fix unsupported copy in both sources.
5. Write the report: a table per section with claim, source, outcome.
6. List any unsupported narration line for the owner.

**Execution note:** Start from the numbers (every digit, %, ×, ₹, "#2", counts) and named entities. Those are where invention would show first.

**Test scenarios:**
- Test expectation: none — this unit changes content, not behaviour. Its proof is the report and a diff review.
- The build's `RESUME_URL` and `STORY_FILM` parity check still passes.

**Verification:**
- Every report row has a source or an outcome of removed or replaced.
- Both sources carry the same fixes.
- The responsive audits show no rendered `undefined` and no empty sections.

### U10. Contrast check in both themes on both versions

**Goal:** Light mode's compliance is measured, not eyeballed.

**Requirements:** R3, R5.

**Dependencies:** U2.

**Files:** `scripts/qa-responsive.cjs`.

**Approach:**
1. `qa-responsive` already fails any text under WCAG AA contrast, with translucent layers composited, on every route of whichever page `QA_PAGE` names. It runs only in the default theme.
2. Add a `QA_THEME` variable (`light` or `dark`, default `dark`). Before each page loads, seed `site-theme` in storage with it (an init script), so the pre-paint script applies it.
3. Print the theme in the summary line.
4. No new script and no new dependency. If the existing check cannot see a surface that matters (for example v2's open sheet), extend it for that surface and say why.

**Patterns to follow:** the existing contrast block in `scripts/qa-responsive.cjs` and how it reads `QA_PAGE`.

**Test scenarios:**
- A deliberate low-contrast element is reported in light mode. Check this once, by hand, while building.
- With `QA_THEME=light`, the three audits (main, `?view=normal`, v2) run at 0/0.

**Verification:** The six audit runs (three pages, two themes) are all 0/0.

### U11. QA, docs and screenshots

**Goal:** The round lands green and documented.

**Requirements:** all.

**Dependencies:** U1–U10.

**Files:** `AGENTS.md`, `scripts/qa-v2.cjs`, `docs/` (generated by the build).

**Approach:**
1. Update `AGENTS.md`:
   - the shared `site-theme` key and the main header switch;
   - the light-mode rule that real materials keep their colours;
   - backlight-only highlighting;
   - the mobile card's "See more";
   - the simplified monitor;
   - the mouse;
   - `QA_THEME=light` for the audits;
   - the content-audit report.
2. Rebuild and run every gate in the Verification Contract.
3. Take review screenshots of each change in both themes at desktop and phone sizes.

**Verification:** Every gate in the Verification Contract passes.

---

## Verification Contract

- `node scripts/build-site.mjs`
- `node scripts/qa-responsive.cjs`: 13x15, 0 failures, 0 warnings.
- `QA_PAGE="index.html?view=normal" node scripts/qa-responsive.cjs`: 13x15, 0/0.
- `QA_PAGE=v2.html node scripts/qa-responsive.cjs`: 13x19, 0/0.
- `node scripts/qa-v2.cjs`: all pass, including the new key-glow, card, same-tab and theme checks.
- The three `qa-responsive` runs above again with `QA_THEME=light`: same counts, 0/0.
- `node scripts/qa-story.cjs` and `node scripts/qa-performance.cjs`: pass.

## Definition of Done

- Every requirement R1–R17 is met and shown in a screenshot or covered by a check.
- Both sources carry the shared changes (theme, video, content), and the build's parity checks pass.
- The content-audit report is committed, and any item that only the owner can resolve is listed in the PR body.
- `AGENTS.md` describes the new behaviour.
