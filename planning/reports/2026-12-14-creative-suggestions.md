# Creative suggestions before you submit

These are suggestions only. Nothing in this file has been built. Pick what you want and I'll build it.

## How I judged the site

I benchmarked against [Wall of Portfolios](https://www.wallofportfolios.in/), the curated Indian gallery. By its own count, about 30% of submitted portfolios get on the wall. I looked closely at four of them:

- **Tanuja (UX, Microsoft).** A Portfolio of the Month pick. Playful illustrations, handwritten notes, and personal stories told between the projects.
- **Urjasi Dutta** ([urjasidutta.com](https://urjasidutta.com)). A Portfolio of the Month pick. Elegant type, projects stacked as cards, and every project leads with its outcome.
- **Yi Xiang** ([xiangyidesign.com](https://xiangyidesign.com)). A Portfolio of the Month pick. The home page is an interactive bento dashboard with distinctive type. Case studies are plain and read like a blog. There's a "Vibe Gallery" of side work.
- **Eswarya Kotha** ([eswaryakotha.com](https://eswaryakotha.com)). The closest match to you, because she's a product manager. Each case study is titled as a question ("How can we…?") and backed by two outcome bullets. There's a "My Playground" section for side projects. The contact line has personality: "I know where to get the best food in Bangalore." The whole site reads like a notebook you flip through, one page per project.

The top picks have four things in common:

1. Within five seconds, a visitor knows who the person is and what they do.
2. Every project leads with what changed, not with the process.
3. There's one memorable, human idea that belongs only to them.
4. Nothing on the page looks unfinished.

## Where your site already stands out

You already have more craft than most of the wall:

- The monitor intro.
- The story film, with chapters and captions.
- An assistant that answers questions from your portfolio content.
- The motorbike you rev to rate the site.
- Flip cards for the case studies.
- Live products a visitor can open.

So the gap is not "add more features". It's the four things above: speed to the point, outcome-first projects, and nothing that looks unfinished. Point 3, the human idea, you already have; it needs editing, not adding.

## Suggestions, ranked by impact for effort

### Do before you submit (high impact, low effort)

**1. Remove or finish everything that looks unfinished.** A curator's first question is "is this done?" These still show:

- The **"Draft: I am still putting this in my own words"** label on the solo-trip story.
- **Arrows instead of numbers** on the Yapita Health and Events Fusion results.
- A plain **"E" instead of a logo** for Events Fusion on the experience track.

For each one, either send me the real material (it's all listed in `planning/reports/2026-12-09-content-gaps.md`) or let me hide the item until you can. Hiding it costs nothing, and a missing card reads better than a stand-in. *Your call: finish or hide each item.*

**2. Title the three case studies as the question you answered.** This is Eswarya's pattern, and it's the strongest product-manager move on the wall. For example: "How do you cut a voice agent's latency in half without a rebuild?" over Chat360's numbers. It's the same facts, framed as a decision. I'd draft them only from what the case studies already say, and you'd approve every one. *Effort: about an hour.*

**3. Give each case study a "60-second version" at the top.** On a phone, the Chat360 page is about 11,000 px tall, and its headline numbers appear three times. A judge on a phone gives a case study about a minute. The fix:

- Put a three-line summary first: the problem, what you did, the result.
- Add jump links to the full sections underneath.
- Show the numbers once.

Nothing is removed; it's reordered. *Effort: half a day.*

### Worth doing this week (high impact, medium effort)

**4. Let visitors reach the point faster on a phone.** The monitor intro is the site's signature, and you asked that it never be skipped automatically, so it stays. But a curator reviewing dozens of sites decides fast. Two options, both keeping the intro:

- Shorten the scroll distance on phones, roughly by half.
- Show the one-line "who I am" on the monitor screen itself, so the point lands during the intro rather than after it.

**5. Turn the readouts after the intro into one bento "at a glance" panel.** This is Yi Xiang's pattern: one grid holding your role, the three headline numbers, the live products, and a "watch my story" tile. It reads as a dashboard, which suits a product manager, and it replaces scattered readouts with one picture. Uses existing content only.

**6. A human contact line, written by you.** Eswarya's food line works because it's specific and true. You run a café, so you have a better one than almost anyone on the wall. I won't write it for you; one sentence from you is enough.

### Nice to have (medium impact, higher effort)

**7. Margin notes in your handwriting on the case studies.** This is Tanuja's signature: two or three short notes per case, like "this is where we almost shipped the wrong thing". It works only if it's genuinely yours, so you'd write the notes and I'd set them in a handwriting-style layer.

**8. A "Playground" shelf.** This is Eswarya's "My Playground" and Yi Xiang's "Vibe Gallery". The Lab and the live products already exist. Grouping them as a playful shelf, rather than a formal section, would show curiosity, which curators reward.

## Done in this pass, not just suggested

- **Social preview image.** The site had none, so a shared link (on LinkedIn, WhatsApp or a submission form) showed no picture. It now shows a card with your name, your one-line role and your portrait.
- **Mobile fixes:**
  - Contact cells and link lists no longer split apart while you scroll.
  - The email address no longer breaks mid-word.
  - Photo captions are readable.
  - Icon panels no longer look like missing images on phones.
  - The experience track's cards are larger on phones and their labels fit.
  - The capability hint no longer says "click" on a touch screen.
- **One merge ships everything.** The YouTube video, the green ask bar and the loader fix are now all on the same pull request, so a single merge puts them live.
