# Content audit: every claim on the site, checked against your material

Date: 19 December 2026

This report checks every claim-bearing string on the site against what you have supplied: every number, name, date, tool, place and achievement. The question for each one is whether it comes from your own material, or whether it was written without a source.

## What changed after this audit

Fixes 1, 2 and 4 to 22 under "Fixes needed" are applied in both sources, and the About page's "Running Nosh House brings" now reads "brought". Fix 3 (where you are based) waits for you to confirm Gurugram or Mumbai. Fix 23 (the trip draft) stays labelled as a draft until you rewrite it. The story narration and the film's frames are unchanged this round; the lines under "Story narration" are for you to approve before they are re-recorded.

### 21 December: the new résumé PDF

You sent the résumé v3 as a PDF (`AvinashdevGarudapalli_C7_MU_v3.pdf`). It matches D3, so it settles "Two versions of v3" below: the site follows it. Both sources now match it in these places:

- Yapita: the AI agent resolved **7%** of inbound patient queries (the site said 10%).
- Nosh House: "30% higher customer acquisition", not "weekly"; the operations initiative now says what the résumé says (loyalty frameworks and standard SOPs), not "revenue per order".
- Chat360: "5 touchpoints unified", not "5 channels live".
- Beyond: tug of war and the 400m "at a school sports event", not "on the same day".
- Skills: exactly the résumé's two lists (11 business, 8 technical). Confluence, AI workflow, Automation, AI product development, Revenue growth, Cross-functional execution, Process optimization and SOP design are gone.

The story film is unchanged; none of its lines carry these numbers. The résumé button still opens the Google Drive file; replace that file with the new PDF so the download matches the site.

## What was checked

- `design/avinash-console.html`, the main site: `PROFILE`, `IMPACT`, `TRACE`, `CAPS`, `WORK` (all five case studies), `CASE_DECISIONS`, `CASE_DEPTH`, `CASE_WALK`, `JOURNEY`, `EXPERIMENTS`, `PROCESS`, `EDUCATION`, `CERTS`, the skills lists, `BEYOND`, `RECENT` (the trip), `RESULT_CARDS`, `SITES`, `STORY`, the loader lines, `ASK_SUGGESTIONS`, and the text written inside the views: `viewHome`, `viewWork`, `viewCase`, `viewLab`, `viewThinking`, `viewAbout`, `viewStory`, `viewBeyond`, `viewExperience`, `viewResume`, `viewContact`, `renderFooter`, the header HUD and the desk scene.
- `design/v2/avinash-laptop.html`, the keyboard version. Its data tables (`PROFILE` through `SITES`, plus `STORY` and the `CASE_*` tables) and its About, Beyond, Experience, Thinking, Story and Contact views match the main source exactly. Only its own additions were checked separately: `KB_KEYS`, the card bodies built in `kbCardBody` / `kbCardHtml`, `kbHomeHtml`, `KB_HERO`, and the monitor screens drawn by `design/v2/kb-scene.mjs`.
- The assistant (`rag/`). Its index is built from the rendered site (`rag/scripts/build-rag-index.mjs`), plus any `.txt` files in `rag/sources/`. That folder does not exist, and `index-data.json` is not committed, so the assistant has no content of its own. The Worker's prompt and its suggested questions make no portfolio claims. The assistant is covered by the site rows below and has no table of its own.
- `scripts/build-site.mjs`: the meta description and the no-JavaScript fallback.

## Sources, and how they are cited

| Short name | What it is |
| --- | --- |
| **R3** | The published résumé v3, as body text (contact lines left out). The primary source. |
| **D3** | The résumé v3 you uploaded as a Word file on 17 December (`AvinashdevGarudapalli_C7_MU_v3.docx`). It has fuller bullets than R3, and several numbers R3 leaves out (see "Two versions of v3" below). |
| **OLD** | `assets/avinash-garudapalli-resume.pdf`, the résumé before v3. Used only as backup; a claim is not marked unsupported just because OLD lacks it. |
| **Sitemap** | The sitemap you gave at the start, in September. It is not kept in the repository. The first draft's content file (`src/lib/content.ts` at commit `3588089`) says its vendor names, bot-builder components and similar labels "come directly from the sitemap specification he provided". Claims that appear word for word in that first draft and in no résumé are cited to it. |
| **Gaps report** | `planning/reports/2026-12-09-content-gaps.md` |
| **About report** | `planning/reports/2026-10-26-about-content.md`. It records that the About page's personal interpretation follows your own explanation. |
| **Loader report** | `planning/reports/2026-10-30-skills-and-intro.md`, which lists the 16 loader lines. |
| **Round-1 plan** | `planning/plans/2026-12-04-1000-feat-portfolio-feedback-round-1-plan.md`, with your *Portfolio Feedback 1* PDF. |
| **Your 4 Dec message** | Your corrections: the Cordelia app was a revamp, the QA tool was Convin, Voice AI ran in support and in sales lead filtering, and the story should show the team ("I might be the jockey"). Applied in commit `cf1781d`. |
| **Your 9 Dec message** | The trip: no bike and no flights, train and bus, and a hitchhiked truck between Udaipur and Jaipur. |
| **Live products** | Commit `ec876d5`, which records the three live sites you gave (Tragenie, Nosh House and BlankStore on lovable.app). |

Outcomes:
- **Supported**: in R3 or D3.
- **Supported elsewhere**: in OLD, the sitemap, a planning file or one of your messages; the row names which.
- **Unsupported**: no source found.
- **Mismatch**: a source says something different; the row gives both versions.

Wording that only interprets a fact without adding one is not listed (for example "Resilience is easier to claim than to carry uphill"). Nor are interface labels such as "View selected work".

## Summary

| Outcome | Count |
| --- | --- |
| Supported | 82 |
| Supported elsewhere | 44 |
| Unsupported | 26 |
| Mismatch | 12 |
| **Total claims checked** | **164** |

Most of the site holds up. Every headline number traces to your résumé v3. The problems fall into five groups:

1. **The College Fest numbers were never updated on two surfaces.** The Beyond page, the story film data and the keyboard version's College Fest card still say "7–8 sponsors, 20 stalls, the university's first engineering fest, no budget and no mandate". v3 says 8 sponsorships, 20 commercial vendors, a flagship event with 4,000+ footfall. "No budget, no mandate" has no source at all. The keyboard card shows both versions side by side: 7–8 in its stats, 8 in its bullets.
2. **Nosh House is written in the present tense in four places**, although v3 dates it May 2025 to Jul 2026: the hero, the footer, the "Cafe I own" label, and the "based in Mumbai" location.
3. **The keyboard version's cards add claims the main site does not make**: "Narrated by me" (the narrator is a synthetic voice), "Solo / Built by me" on all four projects (one is only a concept), "Roles, recommendations and what I am reading" on the LinkedIn card, and Masters' Union counted as "Role 8 of 8".
4. **The method page says "Every project on this site went through it in this order."** Nothing you supplied says that.
5. **Small embellishments** in the case-study prose and on the Beyond cards: "same afternoon", "trained young", "Ongoing", "from scratch", "spent hours", "helped tune Voice AI and QA on live calls", BlankStore as an "operating business" built "solo".

The two site sources agree with each other everywhere they share content. Inconsistencies are within the site (between pages), not between the two files.

### Two versions of v3

R3 and D3 differ. The site follows D3. These items are on the site and in D3, but not in the R3 text:

- Yapita: 10% of patient queries resolved, 20% onboarding conversion lift, 7–8% inbound lead growth
- Events Fusion: 50% faster pitch conversion, 7–8 industry verticals
- Chat360: 30% faster design-to-build, a 12-month roadmap "agreed with leadership", 40–50 KPIs
- Nosh House: menu pricing as a lever; "Startup" (R3 says "Family Business")
- Sri Chaitanya: Class 12 77.7%, Class 10 70%

They are marked Supported, because D3 is your own v3. If the PDF behind the résumé link really reads like R3, then the site shows numbers the downloadable résumé does not. Either update the Drive PDF to match D3, or tell me which version is current.

## Hero, summary, footer and site-wide

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| "AI Product Manager" as the title (hero kicker, monitor, footer, meta) | M `viewHome`, both `renderFooter`, V `KB_HERO`, build `DESCRIPTION` | Sitemap (first draft `profile.role`); `PRODUCT.md`. R3 and D3 open with "Product Strategist". | Supported elsewhere |
| "I take AI products from zero to one." | M `viewHome` h1; V `KB_HERO.headline` | R3 "0-to-1 AI product roadmaps"; D3 "0-to-1 launch" | Supported |
| "Associate Product Manager behind Chat360's enterprise Voice AI launch" | M `viewHome` lede | D3 "0-to-1 launch of the enterprise Voice AI product" | Supported |
| "the founder who owns every line of Nosh House Cafe's P&L" | M `viewHome` lede | R3 and D3: Founder, May'25 - Jul'26 (ended) | Mismatch |
| "Currently in the Post Graduate Program in Technology and Business Management at Masters' Union" | M `viewHome` lede; both `renderFooter` "currently" | R3 and D3: 2026 - Present | Supported |
| Summary: "Product strategist with 2+ years … founded a cafe that broke even within its first year." | Both `PROFILE.summary` | D3 summary, word for word (R3's summary is worded differently, same facts) | Supported |
| 50% voice latency cut, "workflow and TTS/STT pipeline optimization" | Both `IMPACT[0]` | D3 "50% lower voice latency through workflow and TTS/STT pipeline optimization" | Supported |
| 50% MRR growth, Nosh House | Both `IMPACT[1]` | R3 "scaled MRR by 50%" | Supported |
| 9 months to operational break-even | Both `IMPACT[2]` | R3 "break-even within 9 months" | Supported |
| 50% lower churn, with 10–12% top-line growth | Both `IMPACT[3]` | R3 "mitigating churn by 50% and capturing 10-12% top-line growth" | Supported |
| 20% fewer support tickets | Both `IMPACT[4]` | R3 "reducing ticket volume by 20%" | Supported |
| 5 channels: Voice, WhatsApp, SMS, Email, RCS | Both `IMPACT[5]` | R3 "5 touchpoints (Voice, WhatsApp, SMS, Email, RCS)" | Supported |
| "Three businesses … a family cafe taken to break-even" | M `viewHome` case studies; V home/work view | R3 "(Family Business)", 9 months | Supported |
| "Working products, not screenshots. Every one of them is live right now." | M `viewHome` Live section; V Live section | Sites supplied by you (Live products); whether they are live "right now" could not be checked from here | Unsupported |
| Footer: "AI product manager working across voice, generative and agentic systems and the business case underneath them" | Both `renderFooter` `foot-role` | R3 skills: Voice AI, Generative AI, Agentic AI; BITS Pilani certification | Supported |
| Footer "based in: Mumbai, India"; header HUD "MUMBAI, IN" with Mumbai coordinates | Both `renderFooter` `foot-facts`; both `.hud-place` / `.hud-geo` | No source gives a current base. R3 and D3 place you at Masters' Union, Gurugram, from 2026, and Nosh House (Mumbai) ended Jul'26. | Unsupported |
| Footer "also: Founder, Nosh House Cafe" | Both `renderFooter` `foot-facts` | R3 and D3: May'25 - Jul'26 (ended) | Mismatch |
| Desk monitor: "Avinash - a Metacognist & Philomath"; "AI Product Manager · Metacognist & Philomath" | M desk scene `sceneDesc`, intro tag; V `kbHomeHtml` | About report; Loader report | Supported elsewhere |
| Meta description and no-JS text: "Voice AI, generative and agentic products"; "Enterprise Voice AI product work and end-to-end business ownership at Nosh House Cafe" | `scripts/build-site.mjs` `DESCRIPTION`, `<noscript>` | R3 skills and roles | Supported |

## About and Story pages

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| "My curiosity takes me across design, technology, business and human behaviour." | Both `viewAbout` lede | About report: "Opens with curiosity across design, technology, business and human behaviour", following your explanation | Supported elsewhere |
| Checkpoint 1: College Fest and AIESEC: requirements, partnerships, coordinating execution | Both `viewAbout` chapters[0] | OLD "gathering requirements"; R3 "negotiated corporate partnerships"; About report | Supported |
| Checkpoint 2: UX courses and Yapita: journeys, wireframes, prototypes | Both `viewAbout` chapters[1] | R3 Yapita; certifications | Supported |
| Checkpoint 3: Cordelia and Chat360: a customer-facing app, internal systems, Voice AI | Both `viewAbout` chapters[2] | R3 Cordelia (app, CMS, Voice AI), Chat360 | Supported |
| Checkpoint 4: Nosh House: acquisition, ordering, service, retention, costs | Both `viewAbout` chapters[3] | R3 Nosh House; About report | Supported |
| Checkpoint 5: Events Fusion: enterprise decks, stakeholder communication | Both `viewAbout` chapters[4] | D3 "cross-stakeholder communication" | Supported |
| Checkpoint 6: "computer science background, design certifications, BITS Pilani course in Generative and Agentic AI, … Post Graduate Program … at Masters' Union" | Both `viewAbout` chapters[5] | R3 education and certifications | Supported |
| Philomath and metacognist sections | Both `viewAbout` "my mindset" | About report | Supported elsewhere |
| "My four-day Himalayan trek to 14,000 feet … interests such as abacus and sport" | Both `viewAbout` "outside work" | R3 extra-curricular | Supported |
| "Solo travel gives me another setting for making my own choices." | Both `viewAbout` "outside work" | Gaps report §5; your 9 Dec message (solo trip) | Supported elsewhere |
| Famous case: the airport baggage-claim story, "I had no part in this case" | Both `CASE_WALK` | You asked for it (feedback PDF, Round-1 plan). Its figures (about eight minutes, a six-minute walk) belong to the public story, not to your record. | Supported elsewhere |
| Loader lines, for example "Voice AI taught me that milliseconds can change customer trust." (16 lines) | M loader `facts` | Loader report lists all 16, written from the About page | Supported elsewhere |
| "Metacognist and philomath: I study how I think, and I keep learning in public until the thinking gets better." | Both `viewStory` `story-lede` | "Learning in public" (publishing what you learn) appears in no source | Unsupported |
| Story page caption "The 14,000-ft Himalayan trek - four days, 20–25 kg carried", over a stock photo whose alt text says Hampta Pass | Both `viewStory` `photoPlate("himalaya", …)`; `PHOTOS.himalaya.alt` | R3 trek facts. The photo is CC0, not yours (Gaps report §6). The alt text names a trek you never named. | Supported |

## Chat360

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Associate Product Manager, Jan 2025 - Jun 2025, Pune, "Voice and GenAI enterprise solutions" | Both `WORK[chat360]`, `TRACE`, `JOURNEY` | R3 "CHAT360 (Voice & Gen AI Enterprise Solutions) Associate Product Manager, Jan'25-Jun'25 Pune" | Supported |
| "from zero to one - then twice as fast" | Both `WORK[chat360].title` | R3 0-to-1; 50% latency cut | Supported |
| Owned "… the go-to-market strategy" | Both `WORK[chat360].myRole` | D3 "owning GTM strategy" | Supported |
| Owned "Voice AI, Bot Builder, GenAI billing, omnichannel expansion, enterprise RBAC, product analytics" | Both `WORK[chat360].myRole` | Sitemap (first draft, same list) | Supported elsewhere |
| "10-member cross-functional team across engineering, design and QA" | Both `WORK[chat360].team`, `challenges`, `RESULT_CARDS`, `CASE_DEPTH` "10 People coordinated", `JOURNEY` | D3 "leading a 10-member cross-functional team"; "engineering, design and QA" from the Sitemap | Supported |
| Metrics: 50% latency, 5 channels, "30% Faster design-to-build" | Both `WORK[chat360].metrics` | D3 "30% faster design-to-build cycle" (not in R3) | Supported |
| Pipeline: telephony, dialers, STT, LLM, TTS, VAD, noise suppression | Both `WORK[chat360].inits[0]` | Sitemap | Supported elsewhere |
| Dialers: Ozonetel, Tubelight, SIP, NEOX Dialer | Both `inits[0]`, `CASE_DEPTH.tools` | Sitemap (first draft header names "dialer vendors" as sitemap labels) | Supported elsewhere |
| Models: GPT-4o and Azure GPT-4.1 Mini | Both `inits[0]`, `CASE_DEPTH` | Sitemap | Supported elsewhere |
| Speech synthesis: Murf AI, Narration BOX | Both `inits[0]`, `CASE_DEPTH.tools` | Sitemap | Supported elsewhere |
| Uniphore and Kore.ai, listed under "Tools I worked with" | Both `CASE_DEPTH.tools` | The Sitemap calls them "adjacent conversational AI capability", which is weaker than "worked with" (see "Please confirm") | Supported elsewhere |
| The latency fix: "workflow tuning and TTS/STT pipeline optimization with noise suppression" | Both `inits[1]`, `CASE_DEPTH.decision` | D3 "workflow and TTS/STT pipeline optimization"; OLD "implementing noise suppression" | Supported |
| Bot Builder: name, email, phone, OTP and date capture, webhooks, branching, GenAI nodes | Both `inits[2]` | Sitemap | Supported elsewhere |
| GenAI billing: wallet, query-based and per-call, never charged for a failed call | Both `inits[3]`, `CASE_DEPTH` "Never" | Sitemap | Supported elsewhere |
| Omnichannel expansion unlocked "broader enterprise adoption" | Both `inits[4]` | OLD "for broader enterprise adoption"; D3 "expand market reach" | Supported |
| Campaign management; enterprise access control (RBAC, super-admin) | Both `inits[5]`, `inits[6]` | Sitemap | Supported elsewhere |
| Product analytics: call, funnel, flow, keyword, sentiment, lead journey, handling time, call score, cost per call | Both `inits[7]`, `CASE_DEPTH` "Self-serve" | Sitemap | Supported elsewhere |
| Prototypes with Figma, Lovable and Claude AI; design-to-build 30% faster | Both `inits[8]`, `CASE_DEPTH.ai`, `aiNote` | D3 "30% faster design-to-build cycle by shipping high-fidelity prototypes and wireframes with Figma, Lovable, Claude AI" | Supported |
| "A 12-month product roadmap, agreed with leadership … BI dashboards tracking 40–50 KPIs" | Both `inits[9]`, `JOURNEY` | D3, word for word (R3 has the roadmap and dashboards, not the 40–50) | Supported |
| Overview: "the analytics customers run their contact centres on"; high-volume calling problem | Both `WORK[chat360].line`, `overview`, `problem` | Sitemap (first draft overview and problem) | Supported elsewhere |
| Hard calls and lessons (latency is a systems problem; billing and access decide trust) | Both `challenges`, `learnings`, `CASE_DEPTH.decision` | Sitemap (first draft) | Supported elsewhere |

## Cordelia Cruises

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Product Analyst, Nov 2023 - Jan 2025, Mumbai, "AI initiatives and platform revamps" | Both `WORK[cordelia-cruises]`, `TRACE`, `JOURNEY` | R3 | Supported |
| "Led the app revamp from zero to one", "with new features and integrations" | Both `myRole`, `inits[0]`, `RESULT_CARDS` | OLD "Led the 0-to-1 development"; your 4 Dec message ("revamped it completely from zero to one by adding more features, more connections") | Supported elsewhere |
| Voice AI in support and in sales lead filtering | Both `title`, `line`, `inits[2]`, `RESULT_CARDS`, `STORY` | Your 4 Dec message ("customer support team and sales team to improve the filtration process and funnel"). R3 says "across customer touchpoints". | Supported elsewhere |
| Convin Auto QA, auditing every support call, 20% support TAT efficiency | Both `inits[3]`, `metrics`, `JOURNEY` | D3 "AI-driven Auto QA system (Convin.ai) to audit all support calls"; R3 "20% efficiency gain in support TAT" | Supported |
| 50% lower churn, 10–12% top-line growth, from redesigning app and web UI/UX | Both `metrics`, `inits[0]`, `JOURNEY`, `RESULT_CARDS` | R3 | Supported |
| CMS aligning 5–6 stakeholder teams | Both `inits[1]`, `JOURNEY` | R3 "a CMS platform for 5–6 stakeholder teams" | Supported |
| 20% fewer support tickets | Both `metrics`, `inits[2]` | R3 | Supported |
| 15% lower OPEX, from automating high-frequency queries with Conversational AI across all support channels | Both `metrics`, `inits[2]`, `JOURNEY` | D3, word for word | Supported |
| Team: "… and the support and sales teams helped tune Voice AI and QA on live calls" | Both `WORK[cordelia-cruises].team` | Nothing says the support and sales teams tuned anything on live calls | Unsupported |
| Problem: "… and sales spent hours on leads that were never going to book" | Both `WORK[cordelia-cruises].problem` | Your 4 Dec message says lead filtering; "hours" is not in any source | Unsupported |
| Overview and lessons (publish once; discovery first; automate the high-volume work first) | Both `overview`, `challenges`, `learnings` | Sitemap (first draft) and your 4 Dec message | Supported elsewhere |

## Nosh House Cafe

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Founder, May 2025 - Jul 2026, Mumbai | Both `WORK[nosh-house]`, `TRACE`, `JOURNEY` | R3 | Supported |
| Context "Startup"; "family cafe" in other places | Both `WORK[nosh-house].context`; `RESULT_CARDS`, `STORY` | D3 "(Startup)"; R3 "(Family Business)". Both are your words. | Supported |
| 50% MRR, 9 months to break-even, 30% more weekly acquisition, 1,200+ high-LTV customers retained | Both `metrics`, `inits`, `JOURNEY` | R3 "scaled MRR by 50% … weekly acquisition throughput by 30% … retaining 1,200+ high-LTV customers" | Supported |
| Levers: "unit economics, menu pricing and the monthly burn rate" | Both `inits[0]`, `JOURNEY` | D3 (R3 has unit economics and burn rate, not menu pricing) | Supported |
| Reelo CRM with WhatsApp loyalty campaigns | Both `inits[2]`, `RESULT_CARDS`, `STORY` | R3 "automated CRM (Reelo)"; D3 "WhatsApp loyalty campaigns" | Supported |
| QR ordering, cart, payments; Petpooja point of sale; journey from discovery to retention | Both `inits[1]`, `RESULT_CARDS`, `STORY`, `SITES` blurb | Sitemap | Supported elsewhere |
| Delivery and service SOPs written to raise revenue | Both `inits[3]`, `RESULT_CARDS` | OLD "revenue increasing SOPs"; R3 "standardized SOPs" | Supported |
| Team: "On-ground operations staff plus external platforms (Reelo, Petpooja)" | Both `WORK[nosh-house].team` | Sitemap | Supported elsewhere |
| "Took over a family cafe … owned the whole P&L" | Both `RESULT_CARDS`, `line`, `title` | R3 "(Family Business)"; Sitemap "within 9 months of taking over" | Supported |
| Live site described as "Cafe I own" | Both `SITES[noshhouse].kind` | R3 and D3: Founder until Jul'26 | Mismatch |

## Yapita Health

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| UI/UX Designer, internship, Jun 2023 - Aug 2023, Gurugram | Both `WORK[yapita-health]`, `TRACE`, `JOURNEY` | R3 | Supported |
| AI healthcare conversational agent "from concept to MVP"; title "from concept to working product" | Both `title`, `inits[0]`, `JOURNEY` | D3 "launched from concept to MVP"; OLD "from concept to working product" | Supported |
| 10% of inbound patient queries resolved by the agent | Both `metrics`, `inits[0]`, `JOURNEY` | D3 (not in R3) | Supported |
| 20% lift in onboarding conversion | Both `metrics`, `inits[0]`, `JOURNEY` | D3 (not in R3) | Supported |
| 7–8% growth in inbound leads, from landing-page optimization | Both `metrics`, `inits[2]`, `JOURNEY` | D3 (not in R3) | Supported |
| Primary research and usability testing improved task success | Both `inits[1]` | D3 "Improved task success rate across core flows" | Supported |
| Problem: "early concepts had never been validated with real users" | Both `WORK[yapita-health].problem` | No source. v3 says you took it from concept (R3: "from value proposition") to MVP. | Unsupported |

## Events Fusion

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| UI/UX Designer, freelance project, Sep 2025 - Mar 2026, Remote | Both `WORK[events-fusion]` | D3 "UI/UX Designer, Freelance"; R3 dates | Supported |
| 50% faster pitch conversion; 7–8 industry verticals | Both `metrics`, `inits[0]` | D3 (not in R3) | Supported |
| Executive-ready B2B decks | Both `line`, `inits[0]` | OLD "executive-ready B2B pitch decks" | Supported elsewhere |
| GTM sales operations streamlined, shortening deal cycles | Both `inits[1]` | D3, word for word | Supported |
| Problem: "Generic decks were slowing enterprise deal cycles and weakening client engagement." | Both `WORK[events-fusion].problem` | No source describes the decks before your work | Unsupported |
| Team: "Worked directly with sales stakeholders across industries." | Both `team` | Sitemap (first draft) | Supported elsewhere |

## Early roles: College Fest and AIESEC

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Sponsorship Head, Jan - Mar 2018, Pune | Both `TRACE`, `JOURNEY` | R3 | Supported |
| "Secured 8 key corporate sponsorships and onboarded 20 commercial vendors for a flagship fest with 4,000+ footfall" | Both `JOURNEY[0]` | R3, word for word | Supported |
| "Directed end-to-end stakeholder management and the cross-functional teams behind the event" | Both `JOURNEY[0]` | D3 | Supported |
| "Secured 7–8 sponsors and onboarded 20 stalls for a university's first engineering fest" | Both `viewBeyond` Leadership | v3: 8 sponsorships, 20 commercial vendors, a flagship event (4,000+). The old figures come from OLD. | Mismatch |
| "… with no budget and no mandate"; heading "Getting things done without authority" | Both `viewBeyond` Leadership | No source | Unsupported |
| Business Development Manager, AIESEC, Mar - Aug 2020, Pune; ranked #2 in Pune during COVID-19 | Both `TRACE`, `JOURNEY`, `viewBeyond`, `STORY` | R3 "Ranked #2 in Pune via digital acquisition campaigns and remote lead generation during COVID-19" | Supported |
| "Negotiated corporate partnerships and managed key B2B relationships" | Both `JOURNEY[0]` | R3 | Supported |
| AIESEC: "… and built corporate partnerships from scratch" | Both `viewBeyond` Leadership | R3 says "negotiated corporate partnerships"; "from scratch" has no source | Unsupported |

## Lab and live products

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Tragenie: travel discovery from Instagram, Reddit and Google Reviews; live at tragenie.lovable.app | Both `EXPERIMENTS[0]`, `SITES`, `STORY` "now" | Live products; Sitemap ("Travel Discovery Platform") | Supported elsewhere |
| BlankStore: dropshipping storefront at blankstore.lovable.app | Both `EXPERIMENTS[1]`, `SITES` | Live products | Supported elsewhere |
| BlankStore status "operating business" | Both `EXPERIMENTS[1].status`; `viewLab` subhead | Commit `ec876d5` says BlankStore was "added from scratch"; nothing says it is a running business | Unsupported |
| BlankStore: "without a team … Built and shipped the whole thing solo, then ran it" | Both `EXPERIMENTS[1].problem`, `.approach` | No source | Unsupported |
| Courier AI: concept; image input, computer vision, dimension and weight estimation, shipping recommendation | Both `EXPERIMENTS[2]` | Sitemap | Supported elsewhere |
| Courier AI approach: "Took an image as the only input and used computer vision to estimate dimensions and weight", under status "concept" | Both `EXPERIMENTS[2].approach` vs `.status` | The status says concept, but the approach says it was done | Mismatch |
| Workforce intelligence (HR Workflow): prototype; ClickUp, Google Sheets, Gemini, Make.com; capability matrix | Both `EXPERIMENTS[3]` | Sitemap; commit `604bea9` ("the HR Workflow") | Supported elsewhere |
| Lab subhead: "Self-directed work, separate from client projects" | Both `viewLab` | Sitemap groups these as the "AI Lab" | Supported elsewhere |
| Nosh House site: "The digital front of the cafe: menu, QR ordering and the loyalty loop behind it" | Both `SITES[noshhouse].blurb` | Live products; Sitemap | Supported elsewhere |

## Method (Thinking)

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Seven stages: Discover, Define, Prioritize, Design, Build, Launch, Measure | Both `PROCESS` | Sitemap (first draft `productFramework`) | Supported elsewhere |
| "This is a real sequence, not a diagram for a slide. Every project on this site went through it in this order." Repeated as "The seven stages every project (above) went through" and on the keyboard card | Both `viewThinking`; both `viewCase` related card; both `viewStory` "Where this leads"; V `KB_KEYS` thinking `text` and `kbCardBody` | No source | Unsupported |
| "Chat360 Voice AI launch and the Cordelia app revamp, both 0-to-1 builds" | Both `viewThinking` | R3 and OLD (0-to-1 at both) | Supported |

## Beyond and the trip

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Four-day, 14,000-ft Himalayan trek carrying 20–25 kg | Both `BEYOND`, `viewBeyond`, `RECENT`, `STORY` | R3 | Supported |
| UCMAS Abacus Level 4 with International Grade 10 Distinction | Both `BEYOND`, `viewBeyond` | R3 | Supported |
| 1st in tug of war and 3rd in the 400m "on the same day" | Both `BEYOND`, `viewBeyond` body | R3 "on the same day" (D3: "at a school sports event") | Supported |
| Tug of war card label "Same afternoon" | Both `viewBeyond` card `w` | R3 "same day"; D3 "at a school sports event" | Mismatch |
| Abacus card: "… in mental arithmetic trained young" | Both `viewBeyond` card `p` | "Trained young" has no source | Unsupported |
| Solo travel card label "Ongoing" | Both `viewBeyond` card `w` | Only one solo trip is described | Unsupported |
| Route: Mumbai, train to Udaipur, hitchhiked truck to Jaipur, trains through Gurugram to Delhi, overnight bus to Kasol (Parvati valley), four days on foot | Both `RECENT[0].journey`, `STORY` "beyond" | Gaps report §5; your 9 Dec message (truck between Udaipur and Jaipur; train and bus; no bike, no flights) | Supported elsewhere |
| Trip figures: 7 stops; 3 trains, a truck, a bus; 4 days on foot; 14,000 ft; 20–25 kg | Both `RECENT[0].facts` | Counted from the route above; R3 for the trek | Supported elsewhere |
| Trip notes, intro ("I wanted to see how I travel when nobody else is deciding") and the four lessons | Both `RECENT[0]` `intro`, `note`, `now` | Written as a draft (Gaps report §5). The page shows "Draft: I am still putting this in my own words." | Unsupported |
| Return leg shown as "Home, Kasol → Mumbai" | Both `RECENT[0].journey` | Gaps report: how you got back is not known. Covered by the draft label. | Unsupported |
| Place photos (Mumbai, Udaipur, Jaipur, Delhi, Kasol, the trek) | Both `PHOTOS` | CC0 stock, not yours; the alt text describes the place, not your trip (Gaps report §6) | Supported elsewhere |

## Education, certifications, skills

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Masters' Union, Post Graduate Program in Technology and Business Management, Core member of the AI & Analytics Club, 2026 - present, Gurugram | Both `EDUCATION`, `JOURNEY`, `viewExperience` | R3 | Supported |
| MIT Art, Design and Technology University, B.Tech Computer Science, 2017 - 2022, Pune | Both `EDUCATION`, `STORY` "pune" | R3 "MIT ADT B.Tech in Computer Science 2017-2022 Pune" | Supported |
| Sri Chaitanya, Telangana State Board, Class 12: 77.7%, Class 10: 70%, 2015 - 2017, Hyderabad | Both `EDUCATION` | D3 "Class XII: 77.7% \| Class X: 70%" (scores not in R3) | Supported |
| Four certifications: BITS Pilani May 2026; IXDF Don Norman May 2023; Designerss Academy Apr 2023; IXDF Beginner's Guide Nov 2022 | Both `CERTS`, `STORY` "turn" | R3 | Supported |
| Business skills (15) | Both `SKILLS_BIZ` | R3 skills, lightly shortened ("Market research", "Prioritization", "Roadmapping") | Supported |
| Technical skills (12), including Confluence, AI workflow, Automation | Both `SKILLS_TECH` | R3 technical skills (D3's shorter list omits a few) | Supported |
| Capability descriptions, for example "Voice AI pipelines, GenAI billing, agentic workflows, model selection" | Both `CAPS` | Sitemap (first draft `capabilityMap`) | Supported elsewhere |

## Story film script (`STORY`)

The table covers the chapter data. Spoken lines that need a change are listed again under "Story narration".

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Cold open: "Fourteen thousand feet … Twenty-odd kilos … four days of trail … I planned it out" | Both `STORY` "open" | R3 trek; "I planned it out" is your phrase (feedback PDF) | Supported |
| "Pune, twenty seventeen. I'm a computer science student" | Both `STORY` "pune" | R3 | Supported |
| Chapter title "No budget, no mandate"; spoken "No precedent, no budget, no authority" | Both `STORY` "fest" `title`, `lines[0]` | No source | Unsupported |
| Spoken "our university's first engineering fest" | Both `STORY` "fest" `lines[0]` | OLD "inaugural engineering fest"; R3 "flagship event" | Supported elsewhere |
| Fest stats "7–8 Sponsors secured", "20 Stalls onboarded"; spoken "seven, then eight sponsors, and twenty stalls" | Both `STORY` "fest" `stats`, `lines[1]` | R3 "8 key corporate sponsorships … 20 commercial vendors" | Mismatch |
| AIESEC: "started reading the data … number two in Pune for digital acquisition" | Both `STORY` "aiesec" | R3 #2; OLD "data-driven outreach" | Supported |
| "The turn": the three design courses, in order, with dates | Both `STORY` "turn" | R3 certifications | Supported |
| Yapita: spoken "had an AI chatbot for healthcare, and no real user had ever tested it" | Both `STORY` "yapita" `lines[0]` | v3 says you took it "from concept to MVP"; the untested-chatbot premise has no source | Unsupported |
| Yapita: research, journeys, wireframes, prototypes, onboarding rebuilt; "Engagement went up. Inbound leads went up." | Both `STORY` "yapita" | R3; OLD "Increased engagement and inbound leads" | Supported |
| Cordelia: revamp from zero to one, one content system, Voice AI in support and sales, Convin, 20% / 15% / 20% | Both `STORY` "cordelia" | R3; OLD (15% via Voice AI); your 4 Dec message | Supported |
| Cordelia: spoken "guests booking months ahead" | Both `STORY` "cordelia" `lines[0]` | No source | Unsupported |
| Chat360: spoken "Eight to ten of us"; the stat on the same chapter reads "10 People, one team" | Both `STORY` "chat360" `lines[1]` vs `stats[2]` | R3 and D3 "10 member team" (8–10 was OLD) | Mismatch |
| Chat360: latency budget, swapping vendors, noise suppression, latency halved, flow builder, billing, five channels | Both `STORY` "chat360" | R3, OLD, Sitemap | Supported |
| Chat360: "I might have been the jockey on that ride. But every win was the whole team's." | Both `STORY` "chat360" | Your 4 Dec message ("I might be the jockey but it was complete team effort") | Supported elsewhere |
| Chat360: spoken "And then I made a decision most product managers never make." | Both `STORY` "chat360" `lines[7]` | No source for the comparison | Unsupported |
| Nosh House: took over the family café, May 2025, QR ordering, Reelo, MRR +50%, break-even in nine months | Both `STORY` "nosh" | R3; Sitemap | Supported |
| Nosh House: spoken "tied to loyalty instead of discounts" | Both `STORY` "nosh" `lines[3]` | R3 "loyalty frameworks"; "instead of discounts" has no source | Unsupported |
| Events Fusion: spoken "Generic decks were stalling their enterprise deals." | Both `STORY` "fusion" `lines[0]` | No source (same as the case-study problem) | Unsupported |
| Events Fusion: decks tailored per industry; "Engagement went up, and time to close came down." | Both `STORY` "fusion" | OLD "strengthening client engagement … accelerate enterprise deal closures" | Supported elsewhere |
| Trip chapter: Mumbai to Kasol, no bike, no flights, truck, trains, overnight bus | Both `STORY` "beyond" | Your 9 Dec message; Gaps report §5 | Supported elsewhere |
| Trip chapter: spoken "Every turn decided on the spot." | Both `STORY` "beyond" `lines[2]` | Draft trip wording (Gaps report §5); no label in the film | Unsupported |
| "Now": Gurugram, 2026, PGP at Masters' Union; "I've already shipped Tragenie" | Both `STORY` "now" | R3; Live products | Supported |

## Keyboard version cards (v2 only)

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| "Hear my story: A five-minute film, captioned" | V `KB_KEYS` story `sub` | `STORY_FILM.dur` 318.79 s; captions ship | Supported |
| Story card stat "Narrated by me"; story key text "My path so far, told in my own voice." | V `kbCardBody` (story `stats`); V `KB_KEYS` story `text` | AGENTS.md: the narrator is Chatterbox in its own default voice, not you | Mismatch |
| College Fest card: hook "“No budget, no mandate”" and stats "7–8 Sponsors secured / 20 Stalls onboarded", shown above bullets that say 8 sponsorships and 20 vendors | V `kbCardBody` role branch (from `STORY` "fest" `title` and `stats`) | R3: 8 sponsorships, 20 commercial vendors. The fixes to `STORY` "fest" correct this card too. | Mismatch |
| Project cards: stat "Solo · Built by me" on all four; sub "Built on my own time" | V `kbCardBody` project branch; V `kbCardHtml` | No source says each was solo, and Courier AI is only a concept | Unsupported |
| Project cards: bullet prefix "What I built:" (Courier AI is a concept) | V `kbCardBody` project branch | `EXPERIMENTS[2].status` "concept" | Mismatch |
| Masters' Union shown as "Role 8 of 8"; Experience card "8 Roles" | V `kbCardHtml` (`KB_ROLE_IDS`); V `kbCardBody` experience branch | R3 lists Masters' Union under Education. There are seven roles. | Mismatch |
| Experience card: "2018–26 Years", "6 Stages" | V `kbCardBody` experience branch | `TRACE` (six stages, 2018 to 2026) | Supported |
| LinkedIn card: "Roles, recommendations and what I am reading." | V `kbCardBody` linkedin branch | No source for recommendations or reading | Unsupported |
| Trip card: hook, intro line and route, without the draft label the trip page shows | V `kbCardBody` trip branch | Draft wording (Gaps report §5); the label is missing on this card | Unsupported |
| About card: philomath, metacognist; lenses design, technology, business, human behaviour | V `kbCardBody` about branch | About report | Supported elsewhere |
| Work card: top three `IMPACT` figures and the three case-study titles | V `kbCardBody` work branch | R3 | Supported |
| Video key: "My story, in five minutes … An animated short on how I got here" | V `KB_KEYS` youtube; both `storyVideo` | You supplied the YouTube link on 9 Dec | Supported elsewhere |
| Ask card: "It answers only from what is on this site, and says so when it does not know." | V `kbCardBody` ask branch | `rag/worker/src/worker.js` `SYSTEM_PROMPT` | Supported |

## Monitor hero (v2)

| Claim | Where | Source | Outcome |
| --- | --- | --- | --- |
| Headline, name and role on the monitor: "I take AI products from zero to one.", "Avinash Garudapalli", "AI Product Manager" | V `KB_HERO`; `kb-scene.mjs` `drawHero` | Covered in the hero table above | Supported |
| Headshot `avinash-portrait-768.webp` | `kb-scene.mjs` `drawHero` | Your portrait (Gaps report: "Nothing needed … the portrait") | Supported elsewhere |
| Checkpoint screens: key name plus role or project status | V `kbScreenFor` → `kb-scene.mjs` checkpoint screen | Taken from `JOURNEY` / `EXPERIMENTS`; adds nothing | Supported |

## Fixes needed

Each fix gives the current string in each source file and a replacement that uses only source wording. "Both" means the string is identical in `design/avinash-console.html` (M) and `design/v2/avinash-laptop.html` (V), under the same identifier. Line numbers are left out because both files are being edited.

1. **Hero, Nosh House tense** (Mismatch). M `viewHome` hero lede. V has no hero lede.
   - Current: `'and the founder who owns every line of Nosh House Cafe’s P&amp;L. ' +`
   - Proposed: `'and the founder who owned every line of Nosh House Cafe’s P&amp;L from May 2025 to Jul 2026. ' +`

2. **Footer, Nosh House tense** (Mismatch). Both `renderFooter`.
   - Current: `'<div class="foot-fact"><dt>also</dt><dd>Founder, Nosh House Cafe</dd></div>' +`
   - Proposed: `'<div class="foot-fact"><dt>before</dt><dd>Founder, Nosh House Cafe, May 2025 - Jul 2026</dd></div>' +`

3. **Footer and header, current location** (Unsupported; please confirm). Both `renderFooter` and both header HUDs.
   - Current (footer): `'<div class="foot-fact"><dt>based in</dt><dd>Mumbai, India</dd></div>' +`
   - Current (HUD): `<span class="hud-cell hud-place">MUMBAI,&nbsp;IN<br>…` and `<span class="hud-cell hud-geo">19°04'34.0"N<br><span class="hud-sub">72°52'39.0"E</span></span>`
   - Proposed, only if you confirm you are now based in Gurugram (Masters' Union, 2026 - present): footer `<dd>Gurugram, India</dd>`; HUD `GURUGRAM,&nbsp;IN`, with Gurugram's coordinates in `hud-geo`. If you are still based in Mumbai, leave both unchanged.

4. **"Cafe I own"** (Mismatch). Both `SITES[noshhouse].kind`.
   - Current: `kind: "Cafe I own",`
   - Proposed: `kind: "Cafe I founded",`

5. **"Every one of them is live right now"** (Unsupported). M `viewHome` Live section; V Live section.
   - Current: `"Working products, not screenshots. Every one of them is live right now."`
   - Proposed: `"Working products, not screenshots. Open them."`

6. **"Every project went through it"** (Unsupported). Six strings:
   - Both `viewThinking`. Current: `"This is a real sequence, not a diagram for a slide. Every project on this site went through it in this order."` Proposed: `"Seven stages, from discovery to measurement."`
   - Both `viewCase`, "thinking" related card. Current: `'<div class="rel-d">The seven stages every project above went through.</div></a>';` Proposed: `'<div class="rel-d">The seven stages I work through.</div></a>';`
   - Both `viewStory`, "Where this leads". Current: `'<div class="rel-d">The seven stages every project went through.</div></a>' +` Proposed: `'<div class="rel-d">The seven stages I work through.</div></a>' +`
   - V `KB_KEYS` thinking. Current: `text: "This is a real sequence, not a diagram for a slide.",` Proposed: `text: "Seven stages, from discovery to measurement.",`
   - V `kbCardBody` thinking branch. Current: `b.pts = [k.text, "Every project on this site went through it, in this order."];` Proposed: `b.pts = [k.text];`

7. **"Learning in public"** (Unsupported). Both `viewStory` `story-lede`.
   - Current: `'learning in public until the thinking gets better.</p>' +`
   - Proposed: `'learning until the thinking gets better.</p>' +`

8. **Cordelia team** (Unsupported). Both `WORK[cordelia-cruises].team`.
   - Current: `team: "A team effort throughout: engineering and design built the app with me, the content team shaped the CMS, and the support and sales teams helped tune Voice AI and QA on live calls.",`
   - Proposed: `team: "A team effort throughout: engineering and design built the app with me, and the CMS aligned 5–6 stakeholder teams on content operations.",`

9. **Cordelia problem** (Unsupported). Both `WORK[cordelia-cruises].problem`.
   - Current ending: `"…support queries were eating disproportionate operational time, and sales spent hours on leads that were never going to book."`
   - Proposed ending: `"…support queries were eating disproportionate operational time, and the sales funnel needed better lead filtering."`

10. **Yapita problem** (Unsupported). Both `WORK[yapita-health].problem`.
    - Current: `problem: "Patients needed an approachable way to use an AI healthcare chatbot, and early concepts had never been validated with real users.",`
    - Proposed: `problem: "Patients needed an approachable way to use an AI healthcare chatbot, and the product had to go from value proposition to MVP.",`

11. **Events Fusion problem** (Unsupported). Both `WORK[events-fusion].problem`.
    - Current: `problem: "Generic decks were slowing enterprise deal cycles and weakening client engagement.",`
    - Proposed: `problem: "The sales team needed shorter deal cycles, and pitch decks that worked for clients spanning 7–8 industry verticals.",`

12. **Beyond page, College Fest** (Mismatch and Unsupported). Both `viewBeyond`, Leadership block.
    - Current heading: `secHead("Leadership", "Getting things done without authority") +`
    - Proposed heading: `secHead("Leadership", "Before the product roles") +`
    - Current: `'<p>Secured 7–8 sponsors and onboarded 20 stalls for a university&rsquo;s first ' + 'engineering fest: stakeholder management and end-to-end execution, with no ' + 'budget and no mandate.</p>' +`
    - Proposed: `'<p>Secured 8 key corporate sponsorships and onboarded 20 commercial vendors for a flagship event (4,000+ footfall), directing end-to-end stakeholder management and cross-functional teams.</p>' +`

13. **Beyond page, AIESEC** (Unsupported). Both `viewBeyond`, Leadership block.
    - Current: `'<p style="margin-top:14px">At AIESEC I ranked #2 in Pune driving digital customer ' + 'acquisition through data-driven outreach during COVID-19, and built corporate ' + 'partnerships from scratch.</p>' +`
    - Proposed: `'<p style="margin-top:14px">At AIESEC I ranked #2 in Pune through digital acquisition campaigns and remote lead generation drives during COVID-19, and negotiated corporate partnerships.</p>' +`

14. **Beyond cards** (two Unsupported, one Mismatch). Both `viewBeyond` `cards`.
    - Solo travel. Current: `w: "Ongoing"`. Proposed: `w: "Mumbai to Kasol"`.
    - Abacus. Current: `p: "Certified at Level 4 with an International Grade 10 Distinction in mental arithmetic trained young."` Proposed: `p: "Certified in UCMAS Abacus at Level 4, with an International Grade 10 Distinction."`
    - Tug of war. Current: `w: "Same afternoon"`. Proposed: `w: "Same day"`.

15. **BlankStore** (Unsupported). Both `EXPERIMENTS[1]` and `viewLab`.
    - Current: `status: "operating business",` Proposed: `status: "live demo",` (or "operating business" again, if you confirm it still trades).
    - Current: `problem: "Standing up a commerce brand end to end, including storefront, catalogue, checkout and fulfilment, without a team.",` Proposed: `problem: "Standing up a commerce brand end to end, including storefront, catalogue, checkout and fulfilment.",`
    - Current: `approach: "Built and shipped the whole thing solo, then ran it: brand and catalogue decisions, checkout flow, and the fulfilment loop behind the orders.",` Proposed: `approach: "A dropshipping storefront built end to end: brand, catalogue, checkout and fulfilment.",` (the `SITES` blurb's wording)
    - `viewLab` subhead. Current: `"Self-directed work, separate from client projects. Each item is labeled as a live demo, operating business, prototype or concept."` Proposed: `"Self-directed work, separate from client projects. Each item is labeled as a live demo, prototype or concept."`

16. **Courier AI** (Mismatch: status vs description). Both `EXPERIMENTS[2].approach`.
    - Current: `approach: "Took an image as the only input and used computer vision to estimate dimensions and weight, feeding a shipping recommendation.",`
    - Proposed: `approach: "The concept: an image as the only input, with computer vision estimating dimensions and weight to feed a shipping recommendation.",`

17. **College Fest in the story data, which also drives the keyboard card** (Unsupported and Mismatch; these fields are not spoken). Both `STORY` "fest".
    - Current: `id: "fest", title: "No budget, no mandate", …` Proposed: `id: "fest", title: "A flagship fest", …`
    - Current: `stats: [{ v: "7–8", k: "Sponsors secured" }, { v: "20", k: "Stalls onboarded" }],` Proposed: `stats: [{ v: "8", k: "Corporate sponsorships" }, { v: "20", k: "Commercial vendors" }, { v: "4,000+", k: "Footfall" }],`
    - The rendered film keeps its old frames until it is rendered again. The player's chapter list and the keyboard card pick up the change at once.

18. **"Narrated by me"** (Mismatch). V only.
    - `KB_KEYS` story. Current: `text: "My path so far, told in my own voice."` Proposed: `text: "My path so far, told in the first person."`
    - `kbCardBody` story branch. Current: `k: "Narrated by me"` Proposed: `k: "First-person narration"`

19. **Project cards** (Unsupported and Mismatch). V only.
    - `kbCardBody` project branch. Current: `b.stats = [{ v: kbCap(p.status), k: "Status" }, { v: String((p.parts || []).length), k: "Building blocks" }, { v: "Solo", k: "Built by me" }];` Proposed: `b.stats = [{ v: kbCap(p.status), k: "Status" }, { v: String((p.parts || []).length), k: "Building blocks" }];`
    - `kbCardBody` project branch. Current: `b.pts = ["What I built: " + p.approach];` Proposed: `b.pts = ["What I tried: " + p.approach];` (the Lab page's own label)
    - `kbCardHtml` project branch. Current: `sub = "Built on my own time";` Proposed: `sub = "Self-directed work";` (the Lab page's own wording)

20. **Masters' Union counted as a role** (Mismatch). V only.
    - `kbCardHtml` role branch. Current: `kick = k.year + " · Role " + (ri + 1) + " of " + KB_ROLE_IDS.length;` Proposed: for `mu`, `kick = k.year + " · Now studying";`; for the others, count only the seven roles (`… " of " + (KB_ROLE_IDS.length - 1)`).
    - `kbCardBody` experience branch. Current: `{ v: String(KB_ROLE_IDS.length), k: "Roles" }` Proposed: `{ v: String(KB_ROLE_IDS.length - 1), k: "Roles" }` (7)

21. **LinkedIn card** (Unsupported). V only, `kbCardBody` linkedin branch.
    - Current: `b.pts = [k.text, "Roles, recommendations and what I am reading."];`
    - Proposed: `b.pts = [k.text];`

22. **Trip card without the draft label** (Unsupported). V only, `kbCardBody` trip branch.
    - Current: `b.pts = [t.intro];`
    - Proposed: `b.pts = [t.intro, "Draft: I am still putting this in my own words."];`

23. **Trip draft text** (Unsupported, draft-labelled). Both `RECENT[0]`: `intro`, the stop notes, the four `now` lessons, and the "Home" return leg.
    - Current: as on the page, under "Draft: I am still putting this in my own words."
    - Proposed: no change this round. Keep the draft label until you rewrite it (Gaps report §5).

## Story narration

These lines are recorded audio. They are not being re-recorded this round; they are listed so you can decide. Fix 17 corrects the non-spoken College Fest fields.

| Chapter | Spoken line (as recorded) | Problem | Wording that fits the sources |
| --- | --- | --- | --- |
| fest | "My first real test was our university's first engineering fest. No precedent, no budget, no authority. Just a small team of us, walking into rooms where nobody owed us anything." | "No precedent, no budget, no authority" has no source. "First engineering fest" is from the old résumé; v3 says "flagship event". | "My first real test was a flagship fest at university, with four thousand people expected. Just a small team of us, walking into rooms where nobody owed us anything." |
| fest | "We came out with seven, then eight sponsors, and twenty stalls." | v3: 8 key corporate sponsorships, 20 commercial vendors | "We came out with eight corporate sponsors and twenty vendors." |
| yapita | "Summer twenty twenty-three, Gurugram. Yapita Health had an AI chatbot for healthcare, and no real user had ever tested it." | v3 says you took it from concept to MVP; "no real user had ever tested it" has no source | "Summer twenty twenty-three, Gurugram. Yapita Health wanted an AI healthcare assistant, taken from concept to MVP." |
| cordelia | "Cordelia Cruises had guests booking months ahead, and an app that needed rethinking from the ground up." | "Booking months ahead" has no source (low) | "Cordelia Cruises had an app that needed rethinking from the ground up." |
| chat360 | "Our brief: launch a Voice AI platform from zero. Eight to ten of us, across engineering, design and QA, all moving at once." | v3: a 10-member team. The same chapter's on-screen stat says 10. | "… Ten of us, across engineering, design and QA, all moving at once." |
| chat360 | "And then I made a decision most product managers never make." | The comparison has no source | "And then I made a different kind of decision." |
| nosh | "WhatsApp campaigns that run on their own through Reelo, tied to loyalty instead of discounts." | "Instead of discounts" has no source | "WhatsApp campaigns that run on their own through Reelo, tied to loyalty." |
| fusion | "Alongside the café, I took on Events Fusion. Generic decks were stalling their enterprise deals." | No source describes the decks before your work | "Alongside the café, I took on Events Fusion: pitch decks for clients across seven or eight industries." |
| beyond | "Trains on to Gurugram and Delhi, and an overnight bus up into the Parvati valley. Every turn decided on the spot." | "Every turn decided on the spot" is draft wording, unlabelled in the film | Drop the last sentence, or keep it once you confirm it. |

The film also shows on-screen details that come from the script rather than from your record: the crossed-out chips "budget", "authority" and "precedent", the caption "no real user tests yet", a crossed-out "% discounts", the train label "PLATFORM 4", and the mock chatbot lines "Hi! How can I help?", "Book a check-up" and "Sorry, I didn't get that" (`film/src/scenes/*.tsx`). The first three follow the unsupported lines above and would change with them when the film is next rendered. The rest are illustration, not claims.

Two stat rows in the story data are out of date but not wrong. They could take the v3 numbers the next time the film is rendered:
- Yapita: `[{ v: "↑", k: "Engagement" }, { v: "↑", k: "Inbound leads" }]` → `[{ v: "20%", k: "Onboarding conversion lift" }, { v: "7–8%", k: "Inbound lead growth" }]`
- Events Fusion: `[{ v: "↑", k: "Client engagement" }, { v: "↓", k: "Time to close" }]` → `[{ v: "50%", k: "Faster pitch conversion" }, { v: "7–8", k: "Industry verticals" }]`

## Please confirm

These are marked as supported, but only you can be sure:

- **The sitemap.** About 30 claims come from the sitemap you gave in September. Among them: the Chat360 vendors (Ozonetel, Tubelight, SIP, NEOX Dialer, GPT-4o, Azure GPT-4.1 Mini, Murf AI, Narration BOX), Bot Builder's components, billing, RBAC, the analytics list, Nosh House's QR ordering and Petpooja, Courier AI, Workforce intelligence and the seven-stage method. The sitemap is not in the repository, so I checked them against the first draft that quotes it, not against the sitemap itself.
- **Uniphore and Kore.ai.** The sitemap calls them "adjacent conversational AI capability", but the Chat360 case lists them under "Tools I worked with". If you did not work with them directly, move them to a row headed "Adjacent conversational AI (market)", or remove them.
- **Which v3 is current.** See "Two versions of v3" above.
- **"Took over" a family café vs "founded" it.** The summary says "founded a cafe" (D3), the Nosh House pages say "took over our family café", and R3 says "Family Business" while D3 says "Startup". All are your words, but they read differently side by side.
- **Workforce intelligence.** It sits in the Lab as self-directed work. If it was a client or employer project, it belongs elsewhere.

## Not checked

- **The published résumé PDF.** The Drive link could not be opened from here: the network proxy refused drive.google.com. R3 was used as given, alongside D3.
- **The live products.** Whether tragenie.lovable.app, noshhouse.lovable.app and blankstore.lovable.app are live, and what they show, could not be checked: lovable.app is not reachable from here.
- **The sitemap itself.** It is not in the repository (see "Please confirm").
- **The YouTube video's content.** Only the ID supplied on 9 December was checked. The repo film's script and scene labels were checked, not the uploaded video frame by frame.
- **The assistant's live answers.** It has no committed index or extra sources; its answers come from the rendered site, which this audit covers.
