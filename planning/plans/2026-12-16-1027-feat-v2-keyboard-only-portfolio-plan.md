---
title: "v2 keyboard-only portfolio - Plan"
date: 2026-12-16
type: feat
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
depth: deep
---

# v2 keyboard-only portfolio - Plan

## Goal Capsule

- **Objective:** A visitor to `/v2.html` gets the whole portfolio from one realistic 3D desktop keyboard. They see a desk setup, zoom to a top view and scroll key to key through the site in order. Each section opens over the keyboard and closes back to the same key. The homepage stays unchanged.
- **Means:** One persistent three.js scene sits behind a hash router. The router shows every section's existing content in a glass panel, and a single key table drives the scene, the scroll checkpoints, physical keys and the accessible fallback (KTD1, KTD2, KTD3).
- **Authority:** First the owner's request and the decisions settled in this session (Key Decisions below). Then `AGENTS.md`, then this plan.
- **Stop conditions:** Stop and report in any of these cases:
  - a change needs portfolio content that does not exist;
  - a settled decision proves unworkable;
  - the main-site audit (`node scripts/qa-responsive.cjs`) stops being 13x15 with 0 failures and 0 warnings.
- **Execution profile:** One PR. The work continues on `claude/charming-ptolemy-uk1lrk` in draft PR Exploitster/AvinashG#26.
- **Who finishes:** `ce-work` implements, then `lfg` simplifies, reviews and ships. Only the owner merges.

---

## Product Contract

### Summary

`/v2.html` stops being "a 3D keyboard plus a normal page below it". It becomes the keyboard alone, and every part of the site is a key on it:

- company logos sit on letter keys, the projects on F1–F4, navigation on the numpad and actions on the left side;
- "Hear my story" is a volume roller;
- scrolling glides a top-down camera from key to key, and a realistic hand appears only to press;
- opening a key shows its section in a panel over the dimmed keyboard;
- a slim Ask bar stays fixed at the bottom.

### Problem Frame

The owner reviewed the current v2 and found four problems:

- it still looks fake;
- the logos are blurry;
- the laptop should be a desktop;
- the site "exits" the keyboard into ordinary sections.

They want the keyboard to be the whole interface, styled black and green like the main site.

### Key Decisions

- **Replace the current `/v2.html` in PR #26, homepage untouched.** (session-settled: user-approved — chosen over a new `/v3.html`: the owner chose to replace v2.) Governs R1.
- **Desktop intro, then a fixed top view.** (session-settled: user-approved — chosen over keyboard-only-on-black and the laptop: the owner asked for a desktop and a top view.) Governs R2, R3.
- **The camera glides over a still keyboard.** (session-settled: user-approved — chosen over turning the keyboard under a fixed camera or a 360° orbit: this is what the owner meant by "rotating".) Governs R4.
- **Scroll visits the whole site in order.** (session-settled: user-approved — chosen over experiences-only and physical left-to-right order.) Governs R5.
- **Content opens in a glass panel over the dimmed keyboard.** (session-settled: user-approved — chosen over showing it on the monitor or on a card anchored to the key.) Governs R8, R9.
- **A realistic hand, shown only for a press.** (session-settled: user-approved — chosen over a hologram hand or no hand.) Governs R12.
- **Content keys show the logo or icon only. Other keys get plain legends, dimmer.** (session-settled: user-approved — chosen over a logo with a small letter, or blank keys.) Governs R10, R11.
- **Key map.** Numpad keys navigate, left-side keys act, letters carry logos, F1–F4 hold the projects and the volume roller plays the story. (session-settled: user-approved — chosen over putting the projects on the numpad.) Governs R6, R7.
- **Ask bar fixed at the bottom. The ride opens from a key.** (session-settled: user-approved — chosen over Ask only from a key, or dropping the ride.) Governs R13, R14.
- **Phones show the same 3D keyboard, zoomed to one area.** (session-settled: user-approved — chosen over a 2D grid or pinch zoom.) Governs R15.
- **No Logitech or KTM names, logos or trade dress. Free CC0/MIT assets only.** (session-settled: user-approved — chosen over branded replicas, for trademark safety.) Governs R18.

### Requirements

**Page and scene**

- R1. `/v2.html` (source `design/v2/avinash-laptop.html`, output `docs/v2.html`, noindex) is replaced. `design/avinash-console.html` and `docs/index.html` do not change.
- R2. The page opens on a desktop setup on pure black: a monitor showing the owner's name and title, a full-size keyboard with a green underglow, and a mouse.
- R3. The first scroll zooms the camera down to a top view of the keyboard. The page never shows ordinary sections below the keyboard.

**Checkpoints and key map**

- R4. Each further scroll step glides the camera to the next checkpoint key, with a slight tilt or turn per move. The keyboard stays still, and the scroll rests on each checkpoint.
- R5. The checkpoints come in this order:
  1. About
  2. Hear my story
  3. College Fest, AIESEC, Yapita, Cordelia, Chat360, Nosh House, Events Fusion and Masters' Union, oldest first
  4. the four projects
  5. Lab
  6. Beyond
  7. the trip
  8. Thinking
  9. Résumé
  10. Let's connect
- R6. The keys are mapped as follows.

  | Area | Keys |
  |---|---|
  | Letters | F College Fest, A AIESEC, Y Yapita, C Cordelia, V Chat360, N Nosh House, E Events Fusion, M Masters' Union |
  | F-row | F1–F4: the four projects |
  | Top right | the volume roller: Hear my story |
  | Numpad | 7 About, 8 Experience, 9 Work, 4 Lab, 5 Thinking, 6 Beyond, 1 Trip, 2 YouTube, 3 Story, 0 Résumé, `.` Contact, Enter Let's connect |
  | Left side | Esc top/intro, Tab Ask, Caps Résumé, Shift Let's connect, Ctrl LinkedIn, Alt Rate the ride |

- R7. The visitor's physical keys trigger the same actions, within the limits in KTD6.

**Interaction and content**

- R8. Hovering a content key shows its highlight card, and each checkpoint shows the same card. The story key's card carries a "Hear my story" button.
- R9. Clicking or tapping a content key presses it and opens its content in a dark glass panel with green borders over the dimmed keyboard. X or Esc closes the panel and returns to the same key.
- R10. Content keys show only their logo or icon, as sharp as the source images allow. Other keys show crisp plain legends, dimmer, on black keycaps with a faint green edge. They press when clicked but open nothing.
- R11. The look is pure black, with green RGB light and green key borders matching the main site's green.
- R12. A realistic, properly lit hand appears only to press a key, then retreats out of frame. It has skin, a dark sleeve and a soft shadow on the keys.
- R13. A slim Ask bar, backed by the existing chat, is fixed at the bottom of the screen.
- R14. Alt opens the existing 3D bike rating ride in the panel.

**Devices and access**

- R15. Phones show the same 3D keyboard zoomed in on one area at a time. Scrolling glides to the next key, and a tap opens it.
- R16. With reduced motion, without WebGL, or after the WebGL context is lost, the visitor can still reach every key and its content through an accessible DOM keyboard, and the physical shortcuts still work.
- R17. No content is invented. The page reuses the existing copy, data, `RESUME_URL` and `STORY_FILM`, and the story never says "Avinash".
- R18. The page uses free CC0/MIT assets only, with no brand marks of keyboard or bike makers.

### Acceptance Examples

- AE1. Covers R9. **Given** the camera is at the Chat360 checkpoint, **when** the visitor clicks V, **then** the hand presses V and the Chat360 case study opens in the panel. **When** they then press Esc, **then** the panel closes and the camera is back on V.
- AE2. Covers R16. **Given** reduced motion is on, **when** the page loads, **then** a flat keyboard of buttons with the same logos is shown. Every key's content opens from it.
- AE3. Covers R7, KTD6. **Given** the keyboard is showing and nothing is focused, **when** the visitor presses and releases Shift alone, **then** Let's connect opens. **When** they type a capital letter with Shift held, **then** nothing opens.

### Success Criteria

- The owner reads the desk shot and the top view as real hardware rather than a mock-up. Check this with side-by-side screenshots against the current v2 in the PR.
- Every logo key is legible at the top view on a 1440×900 desktop and on a 390×844 phone.

### Scope Boundaries

- The main site is out of scope, apart from shared data that both pages already read.
- New portfolio copy, new logos and new photos are out of scope. Where an asset is too small, the gap goes in the content-gaps report.
- Considered and not built: a postprocessing bloom library. The glow is built so it reads without bloom (KTD4). Add the library only if screenshots show the glow is flat.
- Considered and not built: a separate overlay-stack manager. Panels use normal document scroll (KTD1), which removes the scroll-lock conflict this manager would solve. Revisit only if a modal inside a panel shows the wrong key on close.

#### Deferred to Follow-Up Work

- A higher-detail hand mesh: subdivide the GLB in Blender and add a CC0 skin texture, or export a CC0 MPFB hand. This needs offline tools that this environment does not have.
- Vector or ≥512 px logos from the owner. Today's 128–160 px rasters cap how sharp the logo keycaps can be.

### Open Questions

- Gate on merging: the owner should confirm that physical Tab, Ctrl and Caps behave acceptably as adapted in KTD6.

### Deferred / Open Questions

These are review items left for the author. They do not block implementation.

#### From 2026-12-16 review

- **Single-key shortcuts may need an off switch** — KTD6 physical keys (P2, design-lens, confidence 75)

  Letters, digits and `/` act on a single keypress. WCAG 2.1.4 asks that such shortcuts can be turned off or remapped, or work only while the keyboard has focus, so speech-input users do not trigger them by accident. Whether to add a toggle (for example in the Ask bar) is the owner's call.

### Sources

- `/tmp/compound-engineering-0/ce-plan-research/964adeed/best-practices.md`: three.js r187 rendering, textures, hand and performance research. This file is machine-local.
- `/tmp/compound-engineering-0/ce-plan-research/964adeed/spec-flow.md`: flow and edge-case analysis. This file is machine-local.
- Prior plan: `planning/plans/2026-12-16-0510-feat-v2-laptop-portfolio-plan.md`. It covers WebGL context lifetime, idle drawing and QA hooks.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Panels are the existing router, rendered over a persistent stage.** `#/` is the keyboard: a scroll runway with a fixed full-viewport canvas and no ordinary sections. Every other route renders its existing view function into `#view`, styled as a glass panel. The panel scrolls with the document, so the existing reveals, the audit's scroll checks and the back button keep working.
  - **Closing:** close goes back in history when the previous entry was home in this session. Otherwise it sets `#/`. Either way the saved home scroll position is restored, so the camera lands on the same key.
  - **New panel routes:**
    - `#/trip` holds the existing `tripJourney(RECENT[0])`;
    - `#/youtube` holds the existing YouTube section;
    - `#/rate` holds the existing `rideMarkup()`;
    - `#/lab/<n>` shows `viewLab()` focused on one project.
  - **Glass:** the blur and tint sit on a separate fixed backdrop layer behind `#view`. Never put `backdrop-filter` or a transform on `#view` or its ancestors: either one makes that element the containing block for `position: fixed`, which breaks the ScrollTrigger pins in the trip journey and the Work scroller.
  - **Why:** reusing the view functions keeps every piece of content and needs no content rewrite (R9, R14, R17). The ride is the one exception: it assumes a single mount, so leaving `#/rate` must tear it down (U1).
- KTD2. **The scene mounts once and outlives route changes.** Today `render()` → `motionRoute()` → `kbSetup()` destroys and rebuilds the scene on every route. In the new design the stage is created once, outside `#view`.
  - **While a panel is open,** the scene freezes on the current checkpoint, dims and stops drawing. Freezing first cancels any press in progress: the hand is hidden, the press queue is cleared and the pressed key is released. The route still fires at the dip of the press, as `kbDo` does today.
  - **Why:** there is no WebGL context churn, and the return to the same key is exact.
- KTD3. **One key table drives everything.** `KB_KEYS` in the page replaces `KB_ROLES` and `KB_EXTRAS`. Each entry holds:
  - id, `e.code`, matching letters for `e.key`, kind, logo or icon, label;
  - checkpoint index, if any;
  - action: a route, the film, LinkedIn, Ask or top.

  The scene's key specs, the scroll checkpoints, physical-key handling, the hover cards and the DOM keyboard (KTD8) are all generated from it.
- KTD4. **The rendering recipe.** It follows the best-practices research:
  - `NeutralToneMapping`, and the background is pure `#000`;
  - a RoomEnvironment PMREM at low intensity, with a key light and a green rim light;
  - `PCFShadowMap` with `shadow.radius`, since PCFSoft is gone in r187. The one live shadow is tightly framed on the hand and updates only while something moves;
  - keycap and contact AO is baked into the deck texture at load;
  - the green glow comes from emissive key rims, an underglow strip and additive gradient planes, so it reads without bloom.

  Do not add a postprocessing dependency unless the U2 screenshots show the glow is flat (see Scope Boundaries). Pick the tone mapping with a side-by-side screenshot of Neutral, AgX and ACES during U2.
- KTD5. **Keycap textures.**
  - **Content keys** (the logo keys, F1–F4, the numpad navigation keys and the left-side action keys): each gets its own CanvasTexture at 512 px per key unit. The logo is drawn at its native size times an integer factor where possible. The textures use mipmaps, `LinearMipmapLinearFilter`, the renderer's maximum anisotropy and sRGB.
  - **Plain keys:** they share one 4096 px atlas, with legends drawn at that resolution.
  - **Wide wordmarks:** Chat360, Cordelia, Masters' Union and Yapita are about 4:1, so they get an icon-crop of their mark on 1u keys, as the current crops do.
  - **Camera height:** the top view frames keys large enough for the source resolution.
- KTD6. **Physical keys, adapted to browser and accessibility limits.** (session-settled: user-approved — the key map is settled. This KTD adapts only the physical triggers the browser does not allow.)
  - **Letters** match on `e.key`, so AZERTY and QWERTZ layouts work.
  - **The numpad** matches on `e.code`. The digit row mirrors it for laptops without a numpad.
  - **Shift, Ctrl and Alt** fire only when pressed and released alone, detected on keyup with no other key between. The keyup handler calls `preventDefault` so Firefox's menu bar stays closed.
  - **Physical Tab keeps focus movement**, as WCAG 2.1.1 requires. The on-screen Tab key opens Ask, and the physical `/` opens Ask.
  - **Ctrl alone** opens the LinkedIn card with its link, because a keyup cannot open a new tab. A click on the 3D key opens LinkedIn directly.
  - **Caps** opens the Résumé panel route, not a popup.
  - **Esc** closes an open panel or overlay first. On the bare keyboard it goes to the intro, but not within 600 ms of a close.
  - **Ignored:** a modifier held with another key, repeats, typing in inputs and keys pressed while a dialog is open. A lone-modifier candidate is also cancelled by any pointerdown, wheel, window blur or `visibilitychange` between its keydown and keyup, so Ctrl+wheel zoom, Shift+click and Alt+Tab open nothing.
  - **While a panel is open,** only Esc and the panel's own controls respond. Opening a panel moves focus to its heading; closing it returns focus to the key's DOM button (KTD8).
  - **Conflict call-out:** physical Tab differs from the settled key map. Caps Lock still toggles the visitor's caps state.
- KTD7. **The camera path.** Checkpoint poses are computed from key positions: a top view over the key, with a small yaw or tilt that alternates with the travel direction.
  - **Scroll:** native window scroll drives progress. There is no ScrollTrigger pin, because the canvas is fixed.
  - **Moves:** frame-rate-independent damping eases the camera between poses. After a scroll settles, a resting snap scrolls to the nearest checkpoint.
  - **Camera up:** the up vector is set for top-down, to avoid the `lookAt` singularity.
  - **Phones:** the camera frames a window narrow enough that keys render at 44 CSS px or more.
- KTD8. **The DOM keyboard is the accessibility layer and the fallback.** A list of real buttons, one per content key, is generated from `KB_KEYS`.
  - **With 3D:** it is visually hidden but focusable. Focusing a button moves the camera to that key.
  - **Fallback:** with reduced motion, no WebGL or a lost context, it is shown as a flat, styled keyboard.

  Physical shortcuts work in both modes.
- KTD9. **The hand.** It keeps the MIT WebXR hand. The realism comes from:
  - normals smoothed at load;
  - a procedurally painted skin texture (generated, so no licence issue);
  - `MeshPhysicalMaterial` sheen, a warm rim light and the contact shadow;
  - a dark sleeve: a cuff and forearm mesh attached to the wrist, so the hand never ends in a cut-off edge (R12).

  Do not use `transmission`, because it adds a scene pass every frame. The hand is invisible at rest. For a press it enters from below the frame, arcs to the key, presses and leaves, then `visible = false`.

### High-Level Technical Design

The page owns the content, the routes and the input. The scene module only draws, and reports which key a point hits.

```mermaid
flowchart TB
  KEYS[KB_KEYS table] --> SPECS[scene key specs]
  KEYS --> CP[checkpoint list]
  KEYS --> DOMKB[DOM keyboard buttons]
  KEYS --> PHYS[physical key handler]
  ROUTER[hash router render] -->|"#/"| HOME[home runway + cards]
  ROUTER -->|other routes| PANEL[existing view in glass panel]
  HOME -->|scroll progress| SCENE[persistent keyboard scene]
  CP --> HOME
  PANEL -->|open/close| SCENE
  SCENE -->|hover/pick id| INPUT[page input handlers]
  DOMKB --> INPUT
  PHYS --> INPUT
  INPUT -->|press + route/action| ROUTER
```

The stage moves through these states:

```mermaid
stateDiagram-v2
  [*] --> Desk
  Desk --> TopView: first scroll
  TopView --> Checkpoint: scroll rests
  Checkpoint --> Checkpoint: scroll to next key
  Checkpoint --> Pressing: click, tap or physical key
  Pressing --> Panel: route action
  Pressing --> Checkpoint: overlay action (film, Ask, LinkedIn)
  Panel --> Checkpoint: X, Esc or back
  TopView --> Desk: Esc or scroll to top
  Desk --> Fallback: reduced motion, no WebGL or context lost
```

### Assumptions

- The YouTube key opens the existing YouTube section of the story film (the facade in the source). Numpad 3 opens the written `#/story` page, and the roller plays the film.
- Checkpoint keys: Résumé uses Caps and Let's connect uses the numpad Enter. Both keys trigger the same action as their duplicates.
- The header navigation and the footer are removed from the v2 keyboard view. Their links are all keys. The footer credit moves into the panel's footer, so it shows on every panel.
- The old SVG desk stage and `DESK_INTRO` are dropped from v2. The audit's monitor-text check gets a v2 branch (U7).
- The four projects map to `EXPERIMENTS[0..3]`, in their current order.

### Sequencing

U1 → U2 → U3 → U4 → U5 → U6 → U7.

---

## Implementation Units

### U1. Key table, persistent stage and panel routes

- **Goal:** Make `#/` the keyboard runway and every other route a panel over it, driven by `KB_KEYS`.
- **Requirements:** R1, R3, R5, R6, R9, R13, R14, R17. KTD1, KTD2, KTD3.
- **Dependencies:** none.
- **Files:** `design/v2/avinash-laptop.html`, `scripts/build-site.mjs` (only if the facts check needs new names), `scripts/qa-v2.cjs`.
- **Approach:**
  1. Replace `KB_ROLES` and `KB_EXTRAS` with `KB_KEYS`, keeping the role, project and icon data they read today.
  2. Split `render()`. The home branch renders only the runway and the hover card. Other routes render the view into `#view` with `panel` styling and a close button. The stage, canvas, Ask dock and DOM keyboard live outside `#view` and are created once.
  3. Add the `#/trip`, `#/youtube`, `#/rate` and `#/lab/<n>` routes, built from existing view pieces.
  4. Stop `motionRoute()` from tearing down the keyboard on route changes.
  5. Remove the header nav, the old home sections and the footer ride from the keyboard view.
  6. When the router leaves `#/rate`, tear the ride down: destroy its 3D scene, clear its state (`R.api`, loading, locked, sent, visible, the animation frame) and disconnect its observers, so the next visit mounts a fresh ride.
- **Patterns to follow:** the existing `render()` scroll restoration (`routeScrollPositions`), `viewLab`, `tripJourney`, `rideMarkup`, `askBar`.
- **Test scenarios:**
  - Loading `#/` shows the canvas stage and no `section` elements below it.
  - Loading `#/work/chat360` directly shows the case study in a panel, with the keyboard stage behind it.
  - From the Cordelia checkpoint, opening `#/work/cordelia-cruises` and then closing returns to the same scroll position and checkpoint.
  - `#/rate` shows the ride, and rating "Loved it" still works.
  - Opening `#/rate`, closing it and opening it again gives a working 3D ride again (`#rideStage.is-3d`), and live WebGL contexts do not grow.
  - The `#/trip` journey still pins and scrubs horizontally inside the panel.
  - The browser back button from a panel returns to the keyboard at the same key.
  - Twelve panel open and close cycles create no new WebGL contexts.
- **Verification:** `qa-v2` panel and route checks pass, and every audit route renders a panel without overflow.

### U2. Desktop intro and the realistic keyboard look

- **Goal:** Rebuild the scene on pure black as a monitor, keyboard and mouse, with green RGB, crisp keycaps and a volume roller.
- **Requirements:** R2, R10, R11, R18. KTD4, KTD5.
- **Dependencies:** U1 (key specs).
- **Files:** `design/v2/kb-scene.mjs`, `design/v2/scene.mjs`, `design/v2/teardown.mjs` (if new resources need freeing).
- **Approach:**
  1. Drop the laptop, mug and wood desk.
  2. Add a monitor on a stand with the screen texture (reuse `drawScreen`), a black desk mat and a mouse.
  3. Build the keyboard: a black deck, black PBR keycaps with green emissive rims, an underglow strip and glow planes.
  4. Put the volume roller (a knurled cylinder) top right, with equalizer bars that pulse on hover and while the film plays.
  5. Bake AO and contact shadows into the deck texture.
  6. Paint the content keys logo-only per KTD5, and the plain keys from the 4096 atlas with dimmer legends.
- **Patterns to follow:** the current `kb-scene.mjs` structure (merged plain caps, per-key groups for special keys, idle render loop, `teardown`).
- **Test scenarios:**
  - After mount, every content key's texture has mipmaps and anisotropy equal to the renderer's maximum.
  - A screenshot at the top view on 1440×900 shows every logo key readable. Review it by eye in the PR.
  - The scene stops drawing after the idle timeout (draw calls while idle: 0).
- **Verification:** before and after screenshots of the desk shot and top view are attached to the PR, and idle drawing is 0.

### U3. Camera: zoom to top view, then glide key to key

- **Goal:** Scroll zooms from the desk to the top view, then glides through the R5 checkpoints and rests on each.
- **Requirements:** R3, R4, R5, R15. KTD7.
- **Dependencies:** U1, U2.
- **Files:** `design/v2/kb-scene.mjs`, `design/v2/avinash-laptop.html`.
- **Approach:**
  1. The scene exposes `setProgress(p)` (0 = desk, 1 = top view) and `focus(id)` (the camera pose over a key).
  2. The page maps scroll position to the zoom, then to the checkpoint index, and snaps to the nearest checkpoint after the scroll settles.
  3. On phones the camera frames a narrow window so keys are at least 44 CSS px wide.
- **Patterns to follow:** the current `cameraFor` lerp, `kbUpdate`, `kbScrollTo` jump handling.
- **Test scenarios:**
  - Scrolling one checkpoint at a time from the top visits About, Story, F, A, Y, C, V, N, E, M, F1–F4, Lab, Beyond, Trip, Thinking, Résumé and Connect, in that order.
  - Pressing N from the About checkpoint moves the camera straight to N, without the hand visiting the keys in between.
  - On a 390×844 phone the active key projects at 44 CSS px wide or more.
  - Resizing or rotating the phone keeps the active key on screen.
- **Verification:** the `qa-v2` checkpoint-order and phone key-size checks pass.

### U4. The press-only realistic hand

- **Goal:** The hand appears only for a press, then disappears, with a realistic skin and sleeve.
- **Requirements:** R12. KTD9.
- **Dependencies:** U2.
- **Files:** `design/v2/hands.mjs`, `design/v2/kb-scene.mjs`.
- **Approach:**
  1. Load only the right hand.
  2. Add a right-hand-only loader as a new export. `ride-scene.mjs` also uses `loadHands` and `rig()`, so their defaults stay as they are.
  3. Smooth its normals, and paint the skin texture (albedo with subtle creases and nail tint, plus a roughness map) on a canvas.
  4. Use sheen and a rim light, add a contact shadow, and attach the dark sleeve cuff and forearm.
  5. Drive a press timeline: enter from below the frame, arc to the key, dip, retreat, then hide.
  6. Expose `handVisible()` for QA.
- **Patterns to follow:** `hands.mjs` `rig`, `pose`, `pointing`, `tipOffset`.
- **Test scenarios:**
  - At rest on a checkpoint, `handVisible()` is false.
  - Clicking a key makes `handVisible()` true during the press, and false again within 1.5 s.
  - Two quick clicks on different keys end with the second key pressed and the hand hidden afterwards.
  - After a panel opened by a click is closed, `handVisible()` is false.
- **Verification:** the `qa-v2` hand lifecycle check passes, and screenshots mid-press are attached to the PR.

### U5. Input: hover cards, picks and physical keys

- **Goal:** Hover, tap, click and physical keys all reach the same key actions.
- **Requirements:** R7, R8, R9, R13. KTD6.
- **Dependencies:** U1, U3.
- **Files:** `design/v2/avinash-laptop.html`.
- **Approach:**
  1. Hover shows the key's card. The story card has a "Hear my story" button.
  2. A click or tap presses the key, then runs its action.
  3. The physical handler follows KTD6: lone-modifier detection on keyup, `e.key` letters, the numpad and digit row, and Esc priority.
  4. On touch devices, a tap shows the card and opens the key at the same time. Touch devices have no hover.
- **Patterns to follow:** `kbBindKeys` (input and dialog guards), `kbDo`, `kbShowCard`.
- **Test scenarios:**
  - Pressing physical V opens the Chat360 case study.
  - Pressing Numpad7 or Digit7 opens About.
  - Shift pressed and released alone opens Let's connect. Typing Shift+A opens nothing.
  - Ctrl held during a wheel event, then released, opens nothing.
  - Physical Tab moves focus and opens nothing. `/` focuses the Ask input.
  - Ctrl alone shows the LinkedIn card, and clicking the Ctrl key opens LinkedIn in a new tab.
  - Esc with a panel open closes it and returns focus to the key's DOM button. Other shortcuts do nothing while the panel is open. A second Esc within 600 ms does nothing, and a later one goes to the intro.
  - Keys typed in the Ask input or while the story dialog is open trigger nothing.
- **Verification:** the `qa-v2` key-map checks pass.

### U6. Accessible DOM keyboard and fallbacks

- **Goal:** Every key is reachable without 3D, and a lost WebGL context falls back cleanly.
- **Requirements:** R16. KTD8.
- **Dependencies:** U1, U5.
- **Files:** `design/v2/avinash-laptop.html`, `design/v2/kb-scene.mjs` (context-loss callback).
- **Approach:**
  1. Generate the DOM keyboard from `KB_KEYS`: visually hidden but focusable with 3D, and a styled flat keyboard in fallback.
  2. A `webglcontextlost` event triggers the fallback.
  3. Reduced motion uses the fallback, with the same panels.
- **Test scenarios:**
  - With reduced motion, the flat keyboard lists all 20 checkpoint keys plus the other content keys, and opening Cordelia shows its panel. Covers AE2.
  - Without WebGL, `v2-scene.js` and `.glb` files are never fetched, and every key works.
  - Forcing a context loss mid-session shows the fallback keyboard with no JS errors.
  - Tabbing to a DOM key and pressing Enter opens its content.
- **Verification:** the `qa-v2` fallback checks pass.

### U7. QA, audit and docs

- **Goal:** The checks prove the new structure, and the docs describe it.
- **Requirements:** all. This unit holds the verification for every unit above.
- **Dependencies:** U1–U6.
- **Files:** `scripts/qa-v2.cjs`, `scripts/qa-responsive.cjs` (a v2-only branch for the home checks), `AGENTS.md`, `planning/reports/` (content gap: logo resolution).
- **Approach:**
  1. Rewrite `qa-v2` around the scenarios in U1–U6, keeping the WebGL-context and idle-draw checks.
  2. In `qa-responsive`, give the v2 run (`QA_PAGE=v2.html`) its own versions of the checks that depend on the old home page, leaving every main-page path unchanged:
     - the trip check runs on `#/trip`;
     - the product-link and brand-chip checks run on `#/lab` and the panel footer;
     - the menu-drawer check becomes a count of the DOM keyboard's content keys;
     - the map, stage and scroll-cue check becomes a wait on the keyboard stage;
     - the reduced-motion check reads the flat DOM keyboard and the new scene's monitor text;
     - the "page nearly empty" check on `#/` counts the DOM keyboard's text;
     - the v2 route list adds `#/trip`, `#/youtube`, `#/rate` and `#/lab/0`.
  3. Add the logo-resolution gap to the latest content-gaps report.
- **Test scenarios:** Test expectation: none -- this unit is the test harness for U1–U6.
- **Verification:** the commands in the Verification Contract all pass.

---

## Verification Contract

| Gate | Command | Pass |
|---|---|---|
| Build | `node scripts/build-site.mjs` | exits 0, and the v2 facts check passes |
| Main audit | `node scripts/qa-responsive.cjs` | 13×15, 0 failures, 0 warnings, unchanged from before |
| v2 audit | `QA_PAGE=v2.html node scripts/qa-responsive.cjs` | 0 failures, 0 warnings |
| v2 checks | `node scripts/qa-v2.cjs` | every check passes, including the WebGL context, idle-draw, hand, key-map and fallback checks |
| Homepage untouched | `git diff origin/main -- design/avinash-console.html docs/index.html` | no change beyond what is already on the branch |
| Preview | the Vercel PR comment | `/v2.html` on the preview serves the new bundle hash |

## Definition of Done

- R1–R18 hold. Each unit's verification passes, and every gate in the Verification Contract is green.
- The PR #26 body describes the keyboard-only v2 and the KTD6 key adaptations, and carries desk and top-view screenshots.
- No dead code from the old laptop scene, the old home sections or abandoned attempts is left in the diff.
- The owner gets the preview URL for `/v2.html` and the PR URL.
