import FACTS from "./facts.json" with { type: "json" };

/*      STORY MODE - the whole career, narrated
   A narrated walk through the career, oldest first, for a visitor who
   would rather watch than scroll. Every line restates something this page
   already says (JOURNEY, WORK, EDUCATION, CERTS, the Beyond cards): the
   narration adds pacing and hooks, never new facts.

   Visitors get one pre-rendered video, images/story/film.mp4, with a
   WebVTT caption track, played by the player below. The film is made in
   film/ with Remotion: animated scenes cued word by word from the
   narration's timeline (film/scripts/timeline.py), so what moves on
   screen moves with the voice. See film/README.md. */

/* A line is a string, or { t: text, m: mood }. Moods set the delivery
   when the narration is recorded (scripts/render-story-voice.py) - hush,
   punch, lift, warm - and an ellipsis in the text is a held beat. The
   film reads each chapter's id, title, head, sub and when; the other
   fields (frame, bg, s) belong to the earlier film and are kept only as
   notes. */
export var STORY = [
  {
    id: "open", title: "Fourteen thousand feet", when: "Cold open", frame: "photo", bg: "himalaya",
    head: "In my own words", sub: "AI Product Manager",
    lines: [
      { t: "Fourteen thousand feet.", m: "hush" },
      "The air is thin. Twenty-odd kilos on my back, four days of trail, and the only way through is up. I planned it out, step by step.",
      { t: "That's how I like to work. Something heavy to carry, and a plan for every step. Let me take you back to where it started.", m: "warm" }
    ]
  },
  {
    id: "pune", title: "The wrong first question", when: "2017 - 2022 · Pune", frame: "year", big: "2017",
    head: "MIT Art, Design and Technology University", sub: "B.Tech, Computer Science",
    lines: [
      { t: "Pune, twenty seventeen. I'm a computer science student, trained to ask one question: can we build it?", m: "hush" },
      { t: "It took me years to learn that it's the wrong first question.", m: "punch" }
    ]
  },
  {
    id: "fest", title: "A flagship fest", when: "Jan - Mar 2018 · Pune", frame: "stats",
    head: "College Fest", sub: "Sponsorship Head",
    stats: [{ v: "8", k: "Corporate sponsorships" }, { v: "20", k: "Commercial vendors" }, { v: "4,000+", k: "Footfall" }],
    lines: [
      "My first real test was our university's first engineering fest. No precedent, no budget, no authority. Just a small team of us, walking into rooms where nobody owed us anything.",
      { t: "We came out with seven, then eight sponsors, and twenty stalls.", m: "lift", s: [0, 1] },
      { t: "Lesson one: people don't back your title. They back what you're building, and who you're building it with.", m: "warm" }
    ]
  },
  {
    id: "aiesec", title: "The world went quiet", when: "Mar - Aug 2020 · Pune", frame: "logo", org: "AIESEC",
    head: "AIESEC", sub: "Business Development Manager",
    stats: [{ v: "#2", k: "In Pune, digital acquisition" }],
    lines: [
      { t: "Then twenty twenty, and the world went quiet. At AIESEC, our business development work suddenly had no doors to knock on.", m: "hush" },
      { t: "So I stopped knocking and started reading the data: who was likely to say yes, and why. I finished number two in Pune for digital acquisition.", m: "lift", s: [0] },
      { t: "Lesson two: when you can't see the customer, the numbers can.", m: "warm" }
    ]
  },
  {
    id: "turn", title: "The turn", when: "2022 - 2023", frame: "list",
    head: "Learning to design", sub: "Interaction Design Foundation · Designerss Academy",
    stats: [
      { v: "Nov 2022", k: "User Experience: The Beginner's Guide" },
      { v: "Apr 2023", k: "UI UX Design Mastery" },
      { v: "May 2023", k: "Design for the 21st Century with Don Norman" }
    ],
    lines: [
      { t: "And this is where my story turns. I stopped asking, can we build it? and started asking, will anyone actually want it?", m: "hush" },
      { t: "So I went back to school, on purpose. User Experience, The Beginner's Guide. Then UI UX Design Mastery.", s: [0, 1] },
      { t: "And in May twenty twenty-three, Design for the twenty-first century, with Don Norman himself.", m: "lift", s: [2] }
    ]
  },
  {
    id: "yapita", title: "Will anyone use it?", when: "Jun - Aug 2023 · Gurugram", frame: "logo", org: "Yapita Health",
    head: "Yapita Health", sub: "UI/UX Designer · Internship",
    stats: [{ v: "↑", k: "Engagement" }, { v: "↑", k: "Inbound leads" }],
    lines: [
      "Summer twenty twenty-three, Gurugram. Yapita Health had an AI chatbot for healthcare, and no real user had ever tested it.",
      { t: "I did the research, mapped the journeys, built the wireframes and prototypes, and worked with the team to rebuild the onboarding, so a patient could actually follow it.", m: "punch" },
      { t: "Engagement went up. Inbound leads went up. For the first time, the engineer and the designer in me were working together.", m: "warm", s: [0, 1] }
    ]
  },
  {
    id: "cordelia", title: "Rebuilding a cruise line's app", when: "Nov 2023 - Jan 2025 · Mumbai", frame: "logo", org: "Cordelia Cruises",
    head: "Cordelia Cruises", sub: "Product Analyst",
    stats: [{ v: "20%", k: "Fewer support queries" }, { v: "15%", k: "Lower operational cost" }, { v: "20%", k: "Faster QA turnaround, with Convin" }, { v: "Sales", k: "Leads filtered by Voice AI" }],
    lines: [
      "That took me to Mumbai, and the sea. Cordelia Cruises had guests booking months ahead, and an app that needed rethinking from the ground up.",
      "With engineering and design, we revamped it from zero to one. Discovery first: the whole journey, from booking to the onboard experience. Then new features, and new connections into the systems behind every booking.",
      "At the same time, we stood up one content system, so the team could publish once and reach the app, the web and marketing together.",
      { t: "Then we brought Voice AI into support. It took the routine, high-volume calls. Twenty percent fewer support queries. Fifteen percent lower operating cost.", m: "lift", s: [0, 1] },
      { t: "And into sales, where it filtered the leads, so our team spent its time on the guests most likely to book.", s: [3] },
      { t: "We replaced manual call reviews with Convin's Auto QA. Twenty percent faster turnaround.", s: [2] },
      { t: "Listening to all those calls, one question stayed with me. What if the machine on the other end could actually sound human?", m: "hush" }
    ]
  },
  {
    id: "chat360", title: "Make the machine sound human", when: "Jan - Jun 2025 · Pune", frame: "logo", org: "Chat360",
    head: "Chat360", sub: "Associate Product Manager",
    stats: [{ v: "50%", k: "Voice latency cut" }, { v: "5", k: "Touchpoints unified" }, { v: "10", k: "People, one team" }],
    lines: [
      "So I went to Chat360, to build exactly that. Enterprises placing calls at huge volume, and every one of them wanted a voice that didn't sound like a robot.",
      { t: "Our brief: launch a Voice AI platform from zero. Eight to ten of us, across engineering, design and QA, all moving at once.", s: [2] },
      { t: "Telephony, dialers, speech to text, the model, the voice. Every stage adds delay, so we treated the whole call as one latency budget.", m: "punch" },
      { t: "The easy move was to swap vendors. We went hunting for the real bottleneck instead, tuned the workflow, added noise suppression, and cut voice latency in half.", m: "lift", s: [0] },
      "We built the flow builder enterprises use to design their own conversations without code, and billing that never charges a customer for an AI call that failed.",
      { t: "Then we took the platform from voice alone to five channels: voice, WhatsApp, SMS, email and RCS.", m: "lift", s: [1] },
      { t: "I might have been the jockey on that ride. But every win was the whole team's.", m: "warm" },
      { t: "And then I made a decision most product managers never make.", m: "hush" }
    ]
  },
  {
    id: "nosh", title: "Every metric is personal", when: "May 2025 - Jul 2026 · Mumbai", frame: "logo", org: "Nosh House Cafe",
    head: "Nosh House Cafe", sub: "Founder",
    stats: [{ v: "50%", k: "MRR growth" }, { v: "9 mo", k: "To break-even" }],
    lines: [
      { t: "May twenty twenty-five. I took over our family café, Nosh House, in Mumbai.", m: "warm" },
      "No more dashboards someone else owns. Every order, every margin, every minute of service is ours now.",
      "With our kitchen and floor team, I redesigned the whole customer journey, from finding us to coming back. QR ordering and payments, wired into the point of sale.",
      "WhatsApp campaigns that run on their own through Reelo, tied to loyalty instead of discounts. And new service rules, written to grow revenue, not just cut cost.",
      { t: "Monthly recurring revenue, up fifty percent.", m: "lift", s: [0] },
      { t: "Break-even in nine months. Owning the numbers changed how I prioritise everything.", m: "warm", s: [1] }
    ]
  },
  {
    id: "fusion", title: "Decks for the executive room", when: "Sep 2025 - Mar 2026 · Remote", frame: "logo", org: "Events Fusion",
    head: "Events Fusion", sub: "UI/UX Designer · Project",
    stats: [{ v: "↑", k: "Client engagement" }, { v: "↓", k: "Time to close" }],
    lines: [
      { t: "Alongside the café, I took on Events Fusion. Generic decks were stalling their enterprise deals.", m: "warm" },
      "Working with their team, I rebuilt them for the executive room, tailored to each industry and ordered around how executives actually skim and decide.",
      { t: "Engagement went up, and time to close came down.", m: "lift", s: [0, 1] }
    ]
  },
  {
    id: "beyond", title: "The long way round", when: "Beyond work", frame: "photo", bg: "udaipur",
    head: "Trains, a truck, two boots", sub: "Mumbai to Kasol, solo · 14,000 ft on foot",
    lines: [
      { t: "Now the part that never makes it onto a résumé. I went from Mumbai to Kasol, alone, the long way round. No bike, no flights.", m: "hush" },
      { t: "A train to Udaipur. Then I hitchhiked in a truck to Jaipur.", m: "warm" },
      { t: "Trains on to Gurugram and Delhi, and an overnight bus up into the Parvati valley. Every turn decided on the spot.", m: "warm", bg: "kasol" },
      { t: "And the mountains? That's where we came in. Four days, fourteen thousand feet.", bg: "himalaya" },
      { t: "Resilience is easy to claim. It's a lot harder to carry uphill.", m: "punch" }
    ]
  },
  {
    id: "now", title: "The next chapter", when: "2026 - present · Gurugram", frame: "logo", org: "Masters' Union",
    head: "Masters' Union", sub: "Post Graduate Program, Technology and Business Management",
    stats: [{ v: "PGP", k: "Technology and Business Management" }, { v: "Live", k: "Tragenie, travel discovery" }],
    lines: [
      { t: "Which brings me to now. Gurugram, twenty twenty-six, and the Post Graduate Program in Technology and Business Management at Masters' Union.", m: "hush", s: [0] },
      "Technology on one side, business on the other. The two halves of every product call I've made.",
      { t: "And on the side, I've already shipped Tragenie. Travel discovery that pulls honest signal out of Instagram, Reddit and Google Reviews. A traveller, building for travellers.", m: "warm", s: [1] }
    ]
  },
  {
    id: "close", title: "That's my story so far", when: "So far", frame: "end",
    head: "Leadership, business, design, product, AI, ownership.", sub: "Each one made the next possible, and none of it alone.",
    lines: [
      "Leadership, then business. Design, product, AI. And finally, owning all of it.",
      { t: "Every chapter made the next one possible.", m: "warm" },
      { t: "And in every one of them, I had a team beside me. The work was shared, and so were the wins.", m: "warm" },
      { t: "That's my story, so far.", m: "hush" }
    ]
  }
];

/* The rendered film: its length in seconds, the second each chapter starts,
   in STORY order, and its version. film/render.mjs writes it to facts.json
   from the render itself; do not edit it by hand. */
export var STORY_FILM = FACTS.storyFilm;
