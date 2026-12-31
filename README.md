# Avinash — AI Product Manager Portfolio

A portfolio built as a connected narrative rather than a list of unrelated
pages: an opening desk scene the site grows out of, then Story → Experience →
case studies → Thinking → Lab → Beyond, with each case study linking forward
into related work and back into a shared capability map. An assistant on
every page answers questions using only what the site already publishes.

Live at **https://www.avinashg.tech/**

## How it is built

Plain JavaScript modules, CSS and HTML templates in `design/`, no framework.
One script bundles them into static pages:

- **`/`** — the start page: the whole site on one 3D keyboard.
- **`/quick-read.html`** — the quick read: the same content as pages.

Both draw the same sections from the same content, so a change is made once.
What only one of them has is in `design/keyboard/` or `design/read/`.
[`AGENTS.md`](AGENTS.md) says where everything is.

```bash
node scripts/build-site.mjs      # design/ -> docs/
```

Commit the regenerated `docs/` alongside any source change.
`.github/workflows/deploy-pages.yml` publishes `docs/` on every push to
`main`, and `docs/.nojekyll` keeps Pages from running it through Jekyll.

## The assistant

`rag/` holds a Cloudflare Worker that answers visitor questions from the
site's own content — retrieval over an index built by rendering every route,
so it cannot drift from what is actually published. It never invents an
answer: anything outside the indexed content gets a plain "not covered here"
and a pointer to the contact section.

Setup, deployment (including a no-terminal path through Cloudflare's
dashboard) and the index pipeline are documented in
[`rag/README.md`](rag/README.md).

## Checking a change

```bash
npm test && npm run build && npm run qa
```

The tests cover the pure modules in under a second. The audit drives 13
viewports across every route of both versions and fails on horizontal
overflow, tap targets under 40px, type under 11.5px, content stuck
mid-transition, rendered `undefined`, and leaked CSS escape sequences —
the class of defect that survives a careful reading of the diff.

## Layout

| Path | What it is |
| --- | --- |
| `design/` | the site — edit this |
| `tests/` | fast tests of the pure modules |
| `docs/` | generated output, served by Pages |
| `scripts/build-site.mjs` | bundles `design/` into `docs/` |
| `scripts/qa-responsive.cjs` | device-matrix audit |
| `scripts/qa-*.cjs`, `scripts/lib/` | journey, motion and performance checks, and their shared helpers |
| `rag/` | the assistant's Worker, index builder and docs |
| `film/` | story mode's film, made with Remotion; see `film/README.md` |
| `scripts/render-story-voice.py`, `scripts/story-captions.py` | re-record the narration; check the film's captions against it |
| `planning/` | plans and reports behind each round of changes, including the content-gaps report |
| `assets/` | source documents not published by the site, except `assets/images/` (portrait, `logos/`, `places/`), which the build copies to `docs/images/`; see `assets/images/places/CREDITS.md` for sources and licences |

Requires Node 22 and `npm install`.
