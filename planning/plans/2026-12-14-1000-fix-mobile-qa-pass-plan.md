---
title: "fix: Pre-submission QA pass: mobile layout, motion glitches, release reconciliation"
date: 2026-12-14
type: fix
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
depth: standard
---

# fix: Pre-submission QA pass: mobile layout, motion glitches, release reconciliation

## Goal Capsule

- Objective: The owner submits the portfolio tomorrow. Before then, anyone who opens it on a phone or a computer should see a finished, polished site. That means the YouTube story video, no torn or clipped layouts, no copy that reads wrong on a phone, smooth animations, and PageSpeed scores held.
- Means: one PR, a fix pass inside the existing design. Reconcile the two open PRs so a single merge ships everything (KTD1), then fix each defect the audit found (U2-U7).
- Authority: the user's request and the settled decisions below, then `AGENTS.md`, then this plan.
- Stop conditions: stop and report if a fix would need a redesign, or new portfolio content the owner has not supplied. Stop and report if a settled decision turns out not to work.
- Execution profile: one PR. The work continues on `claude/charming-ptolemy-uk1lrk`, whose PR Exploitster/AvinashG#25 is open and holds the YouTube section.
- Who finishes: `ce-work` implements, then `lfg` reviews and ships. Only the owner can merge.

---

## Product Contract

### Summary

The user reports "a lot of UI issues" on mobile, and says the YouTube video is missing on both mobile and desktop. A fresh audit (below) found the cause of the missing video: PR #25 was never merged. It also found a set of concrete defects. This plan fixes them without changing the design.

### Problem Frame

**Audit, 2026-12-14.** Two passes on the built site, branch head `eec8eff`:
- A phone walkthrough at 390x844 of all 15 routes, in full-page captures and in-viewport interaction captures (intro, menu, flip card, chat popup, video facade, the experience track).
- A desktop walkthrough at 1440x900.

Findings:

1. **YouTube video missing live.** The "Watch" section exists on this branch. It is not on `main`, because PR Exploitster/AvinashG#25 is still open and unmerged. PR Exploitster/AvinashG#24 (loader-quote race fix) is also open. With two PRs open, it is easy to miss one.
2. **Joined grids tear while scrolling.** On every device, the scroll-depth motion (`measure()`, `add(".rel a, .contact-cell", 12, true)`) moves each cell of a joined, hairline-bordered grid at a slightly different rate. This affects the contact grid and the "Where this leads" / "Keep reading" link lists. The shared borders split apart: black gaps open between the contact cells, and the last link card hangs below its frame with no bottom border.
3. **Desktop wording on phones, and a broken sentence.** The capability hint reads "Optional: click a project to trace the skills it put to work. Double-click to open its case study. or use the button underneath." Phones have no click or double-click, and "or" follows a full stop.
4. **Email splits mid-word.** `avinashdev.garudapalli2027@mastersunion.org` breaks as "…@mastersu / nion.org" in the contact grid and as "…@mastersunio / n.org" in the footer card, at both phone and desktop widths.
5. **Icon placeholders read as broken images on phones.** On the Story page and in Beyond / Leadership, cards without a photo show an icon panel (`iconPanel()` → `.recent-depiction`). On phones each one stacks as a full-width, roughly 150px-tall dark box holding a single small icon, so it looks as though a picture failed to load.
6. **Photo caption is illegible.** The Story page's wide Himalaya photo carries the caption "The 14,000-ft Himalayan trek - four days, 20–25 kg carried", in dark text on a near-transparent white fade over a bright sky.
7. **Experience track labels clip on phones.** In the pinned horizontal "road" of roles, each card's label row (name + date link, `white-space: nowrap`) is wider than the 240px card on phones. "CORDELIA CRUISES NOV 2023 →" and "YAPITA HEALTH JUN 2023 →" are cut off at the card or viewport edge. The cards are also small in a near-empty full-screen mint field.

Checked and working: no horizontal overflow on any route, no console errors, menu, flip card front and back, chat popup layout, video facade and click-to-play, footer ride, story player, desktop layout.

The chat answered "could not answer just now" in this sandbox. That is because the sandbox network blocks the assistant Worker's host, not because of a site defect.

### Requirements

- R1. One merge of PR #25 ships every finished change: the YouTube section, the green ask bar, the film thumbnail, the loader-quote race fix from PR #24, and this pass.
- R2. Joined grids (contact cells, related-link lists) keep their borders intact at every scroll position.
- R3. Copy in the capability section reads correctly on phones and on computers.
- R4. The email address wraps at a natural point, and never mid-word, wherever it is shown.
- R5. Cards without a photo do not show large empty boxes on phones.
- R6. Photo captions are legible on any photo.
- R7. On phones, the experience track's card labels are fully visible, and the cards read at phone scale.
- R8. PageSpeed (Lighthouse) scores stay at or above the last measured values (mobile perf 94, desktop 99, other categories 96+). Anything Lighthouse reports as lacking that the site can fix is fixed.
- R9. The existing QA bar holds: `qa-responsive` passes 13 devices x 15 routes with 0 failures and 0 warnings, and qa-story, qa-journeys, qa-portfolio-refinements, qa-performance and qa-heading-typing all pass.

### Key Decisions

- The story video plays from YouTube as a click-to-load facade, in a "Watch" section right after the ask bar. (session-settled: user-directed — chosen over self-hosting or an always-loaded iframe: the user wants it streamed and managed from YouTube.) Governs R1.
- The ask field keeps its green outline. (session-settled: user-directed — chosen over the old subtle border: visitors missed the chat.) Governs R1.
- The case-study flip cards, with their tightened spacing, stay as they are. (session-settled: user-directed — chosen over static cards showing every detail: avoid overloading visitors.) Constrains R2-R7.
- The intro must not auto-scroll or be skipped. (session-settled: user-directed — chosen over a page that scrolls itself in.) Constrains every unit: no change to loader or intro scroll handling.
- No invented content. (session-settled: user-directed, AGENTS.md — chosen over plausible filler.) Constrains R5: icon placeholders get smaller; they are not replaced with stock imagery or new text.

### Success Criteria

- With the page scrolled to any position, every cell of `.contact-grid` and `.rel` sits flush against its neighbour, with gaps of 1px or less, and stays inside its container.
- At 320, 360 and 390px wide, no `.hs-name` overflows its `.hs-card`.
- Lighthouse mobile performance is 94 or higher and desktop performance is 99 or higher. Accessibility and SEO stay at 100. Best Practices reaches 100 when YouTube's image host is reachable; in a sandbox that blocks it, 96 is the expected score.
- Every QA script listed in R9 passes.

### Scope Boundaries

- No redesign, new sections or new portfolio content. Creative suggestions go to the owner in a separate report for them to decide on.
- The intro's scroll-driven crossfade, where the monitor briefly overlaps the hero, is the existing design and is left as it is.
- The live chat assistant (Worker) and its deploy are out of scope. Only the owner's deploy environment can test it.
- Merging the PR is the owner's call.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Consolidate by merging PR #24's branch into PR #25's branch.** `claude/trusting-pasteur-qiedok` changes only `showFact`/`claimFact` in the source, plus the generated file. Merging it into `claude/charming-ptolemy-uk1lrk` means one merge of PR #25 ships both, and GitHub then marks #24 merged as well. This avoids asking the owner to merge two PRs in the right order the night before a deadline.
- KTD2. **Move the depth motion from the cells to their container.** Apply the scroll-depth transform to `.rel` and `.contact-grid` as whole units, at the same rate (12), instead of to each cell. The section keeps its layered motion and the hairline grid can no longer tear. Standalone cards (`.live-card`, `.work-item`) are separate boxes with margins between them, so they keep per-item variation.
- KTD3. **Wrap the email before "@".** Insert `<wbr>` before "@" wherever the email is displayed. This is a single helper used by the three display sites. The `href` does not change.
- KTD4. **Shrink icon placeholders on phones; do not hide them.** Below 780px, `.recent-depiction` becomes a compact tile, with reduced padding and a 40px icon. It stays as a visual anchor but no longer reads as a missing photo. Desktop does not change.
- KTD5. **Caption scrim.** `.photo-plate figcaption` gets a dark gradient scrim with light text, the standard treatment for captions over photos. The drawn-plate caption (light artwork) keeps its current light scrim.
- KTD6. **Experience track at phone scale.** At 600px and below, cards are `min(78vw, 320px)` wide and the label row may wrap. The pinned distance is already computed from `track.scrollWidth`, so it adapts without JS changes.
- KTD7. **Neutral capability copy.** Use one sentence that is true on every device: "Optional: pick a project to trace the skills it put to work, then open its case study with the button underneath." Desktop double-click keeps working; it just isn't advertised.

### Assumptions

- The YouTube video's visibility settings (Public or Unlisted, embedding allowed) are correct. Its thumbnail host is unreachable from this sandbox.
- Lighthouse cache-lifetime findings come from the local test server, which sends no cache headers. Production cache headers live in `vercel.json` and already cover images and vendor files.

---

## Implementation Units

### U1. Reconcile releases

**Goal:** R1. **Files:** none authored; a git merge of `origin/claude/trusting-pasteur-qiedok` into `claude/charming-ptolemy-uk1lrk`, then rebuild `docs/index.html`.
**Approach:** fetch, merge, resolve the generated `docs/index.html` by rebuilding it, then re-run `qa-journeys`.
**Test scenarios:** `node scripts/qa-journeys.cjs` passes three times in a row, including "simultaneous fresh tabs claim distinct session quotes". `qa-portfolio-refinements` still passes its video check.

### U2. Stop joined grids tearing

**Goal:** R2. **Files:** `design/avinash-console.html` (`measure()` movers list); `scripts/qa-portfolio-refinements.cjs`.
**Approach:** KTD2. Replace `add(".rel a, .contact-cell", 12, true)` with `add(".rel, .contact-grid", 12)`.
**Test scenarios:** on the home, Story and a case-study route, scroll through each grid in steps. At each step, assert that every `.contact-cell` in a row shares the row's top, and that consecutive `.rel a` rects are contiguous (gaps of 1px or less) and inside the `.rel` rect.

### U3. Copy and email wrapping

**Goal:** R3, R4. **Files:** `design/avinash-console.html`.
**Approach:** KTD7 for the capability `secHead` description; KTD3 helper used at the contact grid, the footer reach card and the contact page.
**Test scenarios:** the capability description contains no "click" and no ". or"; each displayed email contains `<wbr>@`; at 390px no email line breaks inside "mastersunion".

### U4. Phone-scale placeholders and captions

**Goal:** R5, R6. **Files:** `design/avinash-console.html` (CSS).
**Approach:** KTD4 and KTD5.
**Test scenarios:** at 390px, every `.recent-depiction` is 120px tall or less. The plate caption's computed colour is light over a dark scrim. qa-responsive stays green.

### U5. Experience track on phones

**Goal:** R7. **Files:** `design/avinash-console.html` (CSS).
**Approach:** KTD6.
**Test scenarios:** at 320, 360 and 390px, every `.hs-name` right edge is no further right than its `.hs-card` right edge. Scrubbing to the end of the pin shows the last card fully inside the viewport.

### U6. PageSpeed

**Goal:** R8. **Files:** whatever Lighthouse names; most likely none.
**Approach:** run `node scripts/qa-lighthouse.cjs` after U2-U5 and compare with the baseline. Fix any real, site-side opportunity. Record the scores in the PR.
**Test scenarios:** the scores meet the Success Criteria.

### U7. QA coverage

**Goal:** keep the fixes from regressing. **Files:** `scripts/qa-portfolio-refinements.cjs`.
**Approach:** add the U2, U3 and U5 assertions as one "mobile polish" block at 390px, plus the U2 check at 1440px.

---

## Verification Contract

Run `node scripts/build-site.mjs`, then: `qa-responsive`, `qa-portfolio-refinements`, `qa-journeys` (3 times), `qa-story`, `qa-performance`, `qa-heading-typing` and `qa-lighthouse`. Also do a fresh 390px walkthrough of the routes the defects were on, captured and inspected.

## Definition of Done

R1-R9 are met. All QA passes. The branch is pushed and PR #25's description lists the consolidation and the fixes. The Vercel preview is ready and its URL has been read from Vercel's PR comment.

## Sources

- Audit captures, scratchpad `qa/` (session-local).
- `AGENTS.md` (QA bar, generated-file rule, content rule).
- Previous plan: `planning/plans/2026-12-07-0944-feat-story-video-player-intro-fix-plan.md`.
