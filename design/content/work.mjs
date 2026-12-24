export var WORK = [
  {
    slug: "chat360",
    org: "Chat360",
    role: "Associate Product Manager",
    context: "Voice and GenAI enterprise solutions",
    when: "Jan 2025 - Jun 2025",
    where: "Pune",
    title: "Enterprise Voice AI, from zero to one - then twice as fast",
    line: "Owned the 0-to-1 Voice AI launch, from architecture through to the analytics customers run their contact centres on.",
    overview: "Chat360 builds conversational AI infrastructure for enterprise customer engagement. I owned the Voice AI platform end to end: the real-time pipeline, the flow builder enterprises use to design their own conversations, how AI usage gets billed, and the analytics that tell a customer whether any of it is working.",
    myRole: "Owned Voice AI, Bot Builder, GenAI billing, omnichannel expansion, enterprise RBAC, product analytics and the go-to-market strategy.",
    team: "10-member cross-functional team across engineering, design and QA.",
    problem: "Enterprises running high-volume calling needed a Voice AI layer that sits on top of their existing telephony and dialer stack without breaking latency, tone or turn-taking, the things that make a phone call feel human instead of robotic.",
    why: "Voice is the highest-trust, highest-friction channel in enterprise support and sales. Laggy responses, talking over the customer or robotic speech cost conversions directly, so the platform's credibility rested on this launch.",
    users: "Enterprise contact-centre teams, their agents, and the customers on the other end of the call.",
    metrics: [
      { v: "50%", k: "Voice latency reduction" },
      { v: "5", k: "Touchpoints unified" },
      { v: "30%", k: "Faster design-to-build" }
    ],
    caps: ["ai-product", "technical-product", "ux", "analytics", "product-strategy"],
    inits: [
      {
        name: "Voice AI pipeline",
        sum: "Telephony, dialers, speech-to-text, the model, speech synthesis, voice-activity detection and noise suppression, working together in real time.",
        tags: ["Real-time", "Architecture", "Vendor selection"],
        detail: [
          "The architecture spans telephony, dialers, STT, LLM, TTS, VAD and noise suppression. Every stage adds delay, so it had to be reasoned about as a latency budget rather than a single model call.",
          "Dialer integrations covered Ozonetel, Tubelight, SIP and NEOX Dialer, each with different call control and webhook behaviour that flows had to account for.",
          "Voice experience decisions centred on latency, turn-taking, handling interruptions gracefully, and letting customers preview a synthesized voice before committing to it.",
          "Model management spanned GPT-4o and Azure GPT-4.1 Mini, trading response quality against cost and latency per use case.",
          "Vendor ecosystem included Murf AI and Narration BOX for speech synthesis, with Uniphore and Kore.ai as adjacent conversational AI capability."
        ]
      },
      {
        name: "Cutting latency in half",
        sum: "Found the real bottleneck in the pipeline instead of swapping vendors, and took end-to-end response time down by 50%.",
        tags: ["Root cause", "Measurement"],
        detail: [
          "The symptom: callers noticed the pause before the AI replied. End-to-end response was too slow for the rhythm of a real phone conversation.",
          "Root cause analysis traced delay across the whole STT → LLM → TTS chain rather than assuming a single vendor was at fault.",
          "The fix combined workflow tuning and TTS/STT pipeline optimization with noise suppression, which stopped wasted processing on noisy audio before it ever reached the model.",
          "Result: a 50% reduction in end-to-end voice latency, which is what made conversations feel natural."
        ]
      },
      {
        name: "Bot Builder",
        sum: "A visual flow builder enterprises use to design their own conversations without writing code.",
        tags: ["Product design", "APIs", "Enterprise SaaS"],
        detail: [
          "Component library covering name, email, phone, OTP and date capture, webhook calls, conditional branching, GenAI nodes and informational messages.",
          "Variables and branching let a flow adapt to whatever the customer said or entered.",
          "Any node could call out over API or webhook, connecting flows to the customer's own backend systems.",
          "The design problem was making a technically dense flow graph usable by people who are not engineers."
        ]
      },
      {
        name: "GenAI billing",
        sum: "Usage-based billing for every AI-consuming feature on the platform.",
        tags: ["Business model", "Edge cases"],
        detail: [
          "Modelled usage economics around a wallet, supporting both query-based and per-call billing.",
          "Designed deduction, refund and retry handling so a customer is never charged for an AI call that failed."
        ]
      },
      {
        name: "Omnichannel expansion",
        sum: "Grew the platform from voice-only to five channels: voice, WhatsApp, SMS, email and RCS.",
        tags: ["Strategy", "Adoption"],
        detail: [
          "Each channel needed its own delivery and fallback logic while sharing the same underlying flows and analytics.",
          "This is what unlocked broader enterprise adoption: customers could meet their users wherever conversion actually happened."
        ]
      },
      {
        name: "Campaign management",
        sum: "Tooling for enterprises running outbound campaigns at scale.",
        tags: ["Product design"],
        detail: ["Campaign creation, contact management, agent mapping, scheduling, retry logic and callback logic."]
      },
      {
        name: "Enterprise access control",
        sum: "Role-based access control built for large enterprise teams.",
        tags: ["Enterprise SaaS"],
        detail: ["Role management, granular permissions, dynamic RBAC, and a super-admin tier for platform-level control."]
      },
      {
        name: "Product analytics",
        sum: "Custom dashboards so customers can answer “is this working?” without asking their account manager.",
        tags: ["Analytics"],
        detail: [
          "Covered call, funnel, flow and keyword analytics, sentiment, lead journey, average handling time, call score, cost per call and time-based trends.",
          "Designed for self-service: the person running a campaign should be able to diagnose it themselves."
        ]
      },
      {
        name: "UX strategy",
        sum: "Directed research, wireframes and prototypes across the platform.",
        tags: ["UX", "Research"],
        detail: ["Shipped high-fidelity wireframes and prototypes with Figma, Lovable and Claude AI, iterating alongside engineering, which made the design-to-build cycle 30% faster."]
      },
      {
        name: "Roadmap and strategy",
        sum: "A 12-month product roadmap, agreed with leadership.",
        tags: ["Strategy", "Analytics"],
        detail: ["Balanced prioritization, MVP scoping, API integrations and cross-functional execution against business impact.", "Backed the roadmap with BI dashboards tracking 40–50 KPIs for executive decisions."]
      }
    ],
    challenges: [
      "Coordinating a 10-member team across a platform with many moving technical parts (dialers, models, billing, access control) all landing at once.",
      "Diagnosing latency that could have originated in any one of five pipeline stages, where the obvious suspect was usually wrong."
    ],
    learnings: [
      "In voice products, perceived quality is a systems problem. No single vendor swap fixes latency; the whole pipeline has to be instrumented before you can fix anything.",
      "Billing and access control are not back-office concerns for an AI product. They decide which use cases a customer trusts enough to scale."
    ],
    related: ["cordelia-cruises", "thinking"]
  },
  {
    slug: "cordelia-cruises",
    org: "Cordelia Cruises",
    role: "Product Analyst",
    context: "AI initiatives and platform revamps",
    when: "Nov 2023 - Jan 2025",
    where: "Mumbai",
    title: "A rebuilt app, a content backbone, and AI across support and sales",
    line: "A ground-up revamp of the customer app, a centralized CMS, Voice AI across support and sales, and Convin Auto QA.",
    overview: "Cordelia needed a modern digital layer: a customer app rebuilt around how guests actually book and travel, a way to manage content across every channel without duplicating work, and AI to take load off support and sharpen the sales funnel. Our team worked across all of it, from discovery through launch.",
    myRole: "Led the app revamp from zero to one; owned the CMS, the Voice AI rollout across support and sales, and Convin Auto QA.",
    team: "A team effort throughout: engineering and design built the app with me, and the CMS aligned 5–6 stakeholder teams on content operations.",
    problem: "The existing app did not carry customers through a high-consideration purchase, content across digital channels was managed inconsistently, support queries were eating disproportionate operational time, and the sales funnel needed better lead filtering.",
    why: "A cruise booking spans months and many touchpoints. Customers need something reliable before and during the trip, and the business needed to serve that without scaling support headcount linearly.",
    users: "Cruise customers booking, managing and travelling, plus the internal content, support and sales teams behind them.",
    metrics: [
      { v: "50%", k: "Lower churn" },
      { v: "10–12%", k: "Top-line growth" },
      { v: "20%", k: "Fewer support tickets" },
      { v: "15%", k: "Lower OPEX" },
      { v: "20%", k: "Support TAT efficiency" }
    ],
    caps: ["technical-product", "ux", "ai-product", "business-growth"],
    inits: [
      {
        name: "App revamp",
        sum: "Rebuilt the customer app from zero to one, with new features and integrations.",
        tags: ["0→1", "UX"],
        detail: [
          "Discovery mapped the end-to-end journey from booking through the onboard experience.",
          "Translated those insights into new features, user flows and product requirements alongside engineering and design.",
          "Connected the app to more of the systems behind a booking, so guests could do more in one place.",
          "Redesigning the end-to-end UI/UX across the app and web platforms cut churn 50% and drove 10–12% top-line growth."
        ]
      },
      {
        name: "Centralized CMS",
        sum: "One place to manage content across every digital channel.",
        tags: ["Platform", "Operations"],
        detail: [
          "Content for the app, web and marketing channels was previously managed separately, producing inconsistency and duplicated work.",
          "Designed a workflow letting the content team publish once and distribute everywhere, aligning 5–6 stakeholder teams on content operations.",
          "Cut the operational overhead of maintaining multi-channel content."
        ]
      },
      {
        name: "Voice AI in support and sales",
        sum: "Took routine calls off support and filtered leads for sales, removing 20% of support queries.",
        tags: ["AI", "Business impact"],
        detail: [
          "In support, Voice AI handled the common interactions that previously required a human agent.",
          "In sales, it filtered incoming leads, so the team spent its time on the people most likely to book.",
          "Cut OPEX 15% by automating high-frequency customer queries through Conversational AI across all support channels."
        ]
      },
      {
        name: "Auto QA with Convin",
        sum: "Replaced a manual call-review bottleneck with Convin Auto QA, improving turnaround by 20%.",
        tags: ["AI", "Process"],
        detail: [
          "The existing QA process relied on manual review of calls, which became the constraint as volume grew.",
          "Brought in Convin's Auto QA to audit every support call automatically, a 20% gain in support TAT efficiency without giving up quality."
        ]
      }
    ],
    challenges: [
      "Revamping a live app while simultaneously standing up the CMS it depended on for content.",
      "Introducing Voice AI into live support and sales workflows without degrading customer experience mid-transition."
    ],
    learnings: [
      "0-to-1 products are decided by the discovery work done before anyone designs a screen.",
      "Automation lands best when scoped first to the highest-volume, lowest-judgment interactions."
    ],
    related: ["chat360", "nosh-house"]
  },
  {
    slug: "nosh-house",
    org: "Nosh House Cafe",
    role: "Founder",
    context: "Startup",
    when: "May 2025 - Jul 2026",
    where: "Mumbai",
    title: "Owning the whole P&L, not just the product layer",
    line: "Took a family cafe to 50% MRR growth and operational break-even in nine months.",
    overview: "Running the cafe as founder meant owning every layer: acquisition, digital ordering, operations and retention. It is the clearest evidence of end-to-end business ownership in my background.",
    myRole: "Founder. Strategy, growth, operations and the digital product, end to end.",
    team: "On-ground operations staff plus external platforms (Reelo, Petpooja) rather than a product team.",
    problem: "The business had to become self-sustaining: acquire customers efficiently, convert them through a fast ordering flow, and retain them without leaning on discounts.",
    why: "As founder every metric (order value, margin, service speed, capital efficiency) is a personal outcome rather than a dashboard someone else owns. It is the highest-accountability work I have done.",
    users: "Walk-in and delivery customers, and repeat customers reached through loyalty and WhatsApp campaigns.",
    metrics: [
      { v: "50%", k: "MRR growth" },
      { v: "9 mo", k: "To break-even" },
      { v: "30%", k: "Higher customer acquisition" },
      { v: "1,200+", k: "High-LTV customers retained" }
    ],
    caps: ["business-growth", "product-strategy", "technical-product"],
    inits: [
      {
        name: "Getting to break-even",
        sum: "Operational break-even within nine months of taking over.",
        tags: ["Business impact"],
        detail: ["Customer acquisition cost, average order value, margin, service speed and capital efficiency all had to move together; improving one at the expense of another would not have got there.", "The levers were unit economics, menu pricing and the monthly burn rate."]
      },
      {
        name: "Digital ordering",
        sum: "QR ordering, cart and payments, wired into the point of sale.",
        tags: ["Digital product"],
        detail: [
          "Redesigned the customer journey across discovery, visit, menu, order, payment, fulfilment and retention.",
          "Integrated Petpooja for point-of-sale and order management behind the customer-facing flow."
        ]
      },
      {
        name: "Growth loop",
        sum: "Reelo automating WhatsApp campaigns, paired with loyalty.",
        tags: ["Growth", "Automation"],
        detail: [
          "Deployed Reelo CRM with data-driven WhatsApp loyalty campaigns, retaining 1,200+ high-LTV customers.",
          "Restructuring the end-to-end customer funnel lifted customer acquisition 30%.",
          "Treated acquisition, campaigns, loyalty and retention as one connected loop rather than a series of one-off promotions."
        ]
      },
      {
        name: "Operations",
        sum: "Loyalty frameworks and standard SOPs for the daily operating workflow.",
        tags: ["Operations"],
        detail: [
          "Accelerated monetization through loyalty frameworks, and streamlined daily operating workflows with standard SOPs.",
          "This process work is what the MRR growth and break-even results actually rest on."
        ]
      }
    ],
    challenges: [
      "Balancing short-term cash flow against investments like Reelo and Petpooja that only pay back over months.",
      "Improving service speed and margin at the same time, two things that normally trade off."
    ],
    learnings: [
      "Owning a P&L changes how you prioritize. Every roadmap call gets weighed against cash flow, not just user value.",
      "Automation only compounds retention when there is an operational reason for customers to come back."
    ],
    related: ["chat360", "cordelia-cruises"]
  },
  {
    slug: "yapita-health",
    org: "Yapita Health",
    role: "UI/UX Designer",
    context: "Internship",
    when: "Jun 2023 - Aug 2023",
    where: "Gurugram",
    title: "An AI healthcare chatbot, from concept to working product",
    line: "Where the UX foundation came from: research, journeys and prototypes on a healthcare AI product.",
    overview: "My UX foundation: taking an AI healthcare chatbot from a rough concept through research, journey mapping and prototypes to something real and tested.",
    myRole: "Research, journey mapping, wireframes and prototypes.",
    team: "Internship inside Yapita Health's product team.",
    problem: "Patients needed an approachable way to use an AI healthcare chatbot, and the product had to go from value proposition to MVP.",
    why: "Healthcare interfaces carry higher trust and clarity requirements than most products. Getting onboarding or comprehension wrong has real consequences.",
    users: "Patients meeting an AI healthcare chatbot for the first time.",
    metrics: [
      { v: "7%", k: "Patient queries resolved by AI" },
      { v: "20%", k: "Onboarding conversion lift" },
      { v: "7–8%", k: "Inbound lead growth" }
    ],
    caps: ["ux", "ai-product"],
    inits: [
      {
        name: "Chatbot experience",
        sum: "Took an AI healthcare conversational agent from concept to MVP; it resolved 7% of all inbound patient queries.",
        tags: ["UX design"],
        detail: ["Built user journeys, wireframes and prototypes aimed at onboarding and overall experience, which lifted onboarding conversion 20%."]
      },
      {
        name: "Research and usability",
        sum: "Ran research and usability analysis to find where the experience broke.",
        tags: ["Research"],
        detail: ["Primary research and usability testing prioritized the fixes that improved task success across core flows."]
      },
      {
        name: "Landing page",
        sum: "Optimized landing pages from customer feedback and interaction analytics.",
        tags: ["Growth"],
        detail: ["Data-backed optimizations lifted engagement and enquiry rates, growing inbound leads 7–8%."]
      }
    ],
    challenges: ["Designing trust and clarity into an AI healthcare product for users with no existing mental model for it."],
    learnings: ["Usability testing on a rough concept surfaces onboarding problems that cost far less to fix before build than after."],
    related: ["chat360", "thinking"]
  },
  {
    slug: "events-fusion",
    org: "Events Fusion",
    role: "UI/UX Designer",
    context: "Freelance project",
    when: "Sep 2025 - Mar 2026",
    where: "Remote",
    title: "Pitch decks that survive an executive room",
    line: "Executive-ready B2B decks and the sales operations around them.",
    overview: "A design and operations project: building pitch decks that hold up in front of enterprise stakeholders, then tightening the process around them.",
    myRole: "Deck design and sales operations improvements.",
    team: "Worked directly with sales stakeholders across industries.",
    problem: "The sales team needed shorter deal cycles, and pitch decks that worked for clients spanning 7–8 industry verticals.",
    why: "In enterprise sales the deck is often the first artifact a stakeholder judges you by. Its clarity and structure affect deal velocity directly.",
    users: "Enterprise stakeholders evaluating a pitch, and the sales team presenting it.",
    metrics: [
      { v: "50%", k: "Faster pitch conversion" },
      { v: "7–8", k: "Industry verticals" }
    ],
    caps: ["ux", "business-growth"],
    inits: [
      {
        name: "B2B pitch decks",
        sum: "Executive-ready decks for clients across 7–8 industry verticals, converting 50% faster.",
        tags: ["Storytelling"],
        detail: ["Applied information architecture to structure decks around how executives actually skim and decide."]
      },
      {
        name: "Sales operations",
        sum: "Streamlined how a delivered deck turns into a follow-up.",
        tags: ["Operations"],
        detail: ["Streamlined GTM sales operations and cross-stakeholder communication, shortening deal cycles for the sales team."]
      }
    ],
    challenges: ["Carrying one core narrative credibly across industries with very different buying criteria."],
    learnings: ["Deck structure is a UX problem. The same hierarchy and clarity principles apply as in product design."],
    related: ["chat360", "yapita-health"]
  }
];

/* The three stories the results section tells, each opening its case study. */
export var RESULT_CARDS = [
  {
    slug: "chat360",
    label: "Associate PM \u00b7 Chat360",
    head: "Enterprise Voice AI, zero to one, at half the latency",
    figures: [
      { v: "-50%", k: "Voice latency" },
      { v: "5", k: "Channels shipped" }
    ],
    snapshot: [
      "Led the 0-to-1 launch and its go-to-market with a 10-member cross-functional team.",
      "Found the real latency bottleneck across STT, the model and TTS instead of blaming a vendor.",
      "Bot Builder: a visual flow builder enterprises use without writing code.",
      "GenAI billing, enterprise RBAC and the analytics customers run their contact centres on."
    ]
  },
  {
    slug: "cordelia-cruises",
    label: "Product Analyst \u00b7 Cordelia Cruises",
    head: "A cruise line\u2019s app, rebuilt, and AI across support and sales",
    figures: [
      { v: "-50%", k: "Churn" },
      { v: "-20%", k: "Support tickets" }
    ],
    snapshot: [
      "Redesigned the app and web UI/UX end to end: churn down 50%, top line up 10–12%.",
      "Built a centralized CMS so content is published once and distributed everywhere.",
      "Voice AI in support removed a fifth of inbound queries, and in sales it filtered leads before they reached the team.",
      "Conversational AI cut OPEX 15%; Convin Auto QA lifted support TAT efficiency 20%."
    ]
  },
  {
    slug: "nosh-house",
    site: "noshhouse",
    label: "Founder \u00b7 Nosh House Cafe",
    head: "A family cafe, taken to break-even in nine months",
    figures: [
      { v: "+50%", k: "MRR growth" },
      { v: "9 mo", k: "To operational break-even" }
    ],
    snapshot: [
      "Took over a family cafe and owned the whole P&L, not just a product surface.",
      "Rebuilt the customer journey end to end: QR ordering, cart, payments, Petpooja at the back.",
      "Reelo automating WhatsApp campaigns, paired with loyalty, to make retention compound.",
      "Loyalty frameworks and standard SOPs that sped up monetization and steadied daily operations."
    ]
  }
];

export function orderedWork() {
  var order = ["nosh-house", "events-fusion", "chat360", "cordelia-cruises", "yapita-health"];
  return order.map(byWork);
}
export function byWork(slug) {
  for (var i = 0; i < WORK.length; i++) if (WORK[i].slug === slug) return WORK[i];
  return null;
}
