---
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan
status: active
---

# Portfolio feedback round 1

## Goal capsule

Implement every item in *Portfolio Feedback 1* (PDF) on the single-file site
`design/avinash-console.html`, then rebuild `docs/`, keep the QA audit green,
and ship it on PR #22's branch with a verified Vercel preview.

Constraints carried from the repo (AGENTS.md):

- Do not invent portfolio content: metrics, companies, tools or results.
- `docs/index.html` is generated only.
- Plain ES5, no build step for site JavaScript.
- The audit must be green: 13 devices x 15 routes, 0 failures, 0 warnings.

## Units

| # | Item | Where | Approach | Verify |
|---|---|---|---|---|
| U1 | Chat360 case card: deeper key decision, detailed outcomes, tools and AI efficiency | `caseSummary`, `CASE_DECISIONS` | Add a structured `CASE_DETAIL` record for chat360 built only from sentences already in `WORK[chat360]` (inits, learnings). Outcomes list each metric with what produced it. Add a "Tools I worked with" group, sorted by stage, plus the AI-assisted prototyping line (Figma, Lovable, Claude AI). | Visual check at 390/1440 |
| U2 | Metric cards: no grey corners, add shadow | `.readouts`, `.ro` CSS | Stop using the 1px-gap hairline grid (its grey background showed through the rounded corners). Use separate cards with a border and an elevation shadow. | Screenshot |
| U3 | Latency lab: purpose, action and logic clear; more interactive | `labMarkup`, `labUpdate`, `labBind` | Add a 3-step "what / what you do / how it works" header. Toggles highlight the stages they shrink. A "Play a call" button animates caller speech → silence (scaled to the current total) → AI reply. Add a running next-step hint. | qa-journeys plus manual click-through |
| U4 | Loader smooth, never stuck | loader script and CSS | Animate the wave in CSS (compositor) rather than a JS rAF loop on a busy main thread. Minimum read time 1.6 s, leave as soon as ready, hard cap 6 s. | qa-performance |
| U5 | Native scroll and overscroll | `setupLenis`, Lenis loader | Stop loading Lenis; use native wheel and touch scrolling. All call sites are already guarded with `if (lenis)`. | Manual, qa-responsive |
| U6 | First-screen buttons disappear on scroll | intro frame loop | Fade the whole `.intro-actions` group (not only the cue) and remove it from hit-testing and the accessibility tree when hidden. | New assertion in the audit flow |
| U7 | Photo credits removed | `PHOTOS`, photo plates, story frame | Replace the CC BY-SA photos (Kasol, Udaipur) with CC0 or public-domain images. If none are reachable, drop those plates. Remove the credit badges; keep the source records in `CREDITS.md`. | Grep for "Photo:" in the built page |
| U8 | My development as a road journey | `viewAbout` | A scroll-driven SVG road winds between checkpoints (existing six chapters: what I learnt, how my POV changed). A rider marker travels along the road with scroll. Ends with a worked famous case (the Houston airport baggage-wait complaints), framed as "based on design principles, this is how I'd go", not as Chat360 work. | Screenshot plus reduced-motion static fallback |
| U9 | Story film | `STORY`, scenes, narration | Rewrite in first person with no "Avinash", weighted to recent roles (Nosh House, Chat360, Cordelia). Add infographic overlays in a new visual language (paper, ink and highway-sign style, not the site's dark green console). Voice: Indian male via local Kokoro `hm_omega`/`hm_psi`, faster tempo. Re-render the mp3s and the preview MP4. | qa-story; listen to samples |
| U10 | Footer: rev-to-rate bike | `renderFooter` | Handlebar POV canvas with moving road. Hold or drag the throttle to rev: levels 1-5, past 5 = "loved it" → wheelie, scene clears, thank-you. Optional note field. The >5-only prompt to get a portfolio made. Ratings stored in Supabase `portfolio_feedback` (insert-only RLS, publishable key), viewable in the Supabase table editor. | Insert round-trip from the browser; RLS blocks select |

## Assumptions (no human answer this run)

- **Database:** the user's active Supabase project, with a dedicated table that only allows inserts. The endpoint is one constant, so it can move.
- **Voice:** Sarvam needs a paid key, and the user rejected paid tools. Use Kokoro's Hindi male voices reading the English script.
- **Famous case:** the Houston airport baggage claim, a widely cited example of perceived waiting time. It connects to my latency learning without claiming it as my work.
