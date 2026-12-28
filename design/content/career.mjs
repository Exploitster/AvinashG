export var IMPACT = [
  { v: "50%", k: "Voice latency cut", d: "Workflow and TTS/STT pipeline optimization on the Chat360 Voice AI platform" },
  { v: "50%", k: "MRR growth", d: "Scaled monthly recurring revenue at Nosh House Cafe as founder" },
  { v: "9 mo", k: "To operational break-even", d: "Nosh House Cafe, from taking over the business" },
  { v: "50%", k: "Lower churn", d: "Redesigning the end-to-end UI/UX across the Cordelia Cruises app and web, with 10-12% top-line growth" },
  { v: "20%", k: "Fewer support tickets", d: "Voice AI integrated across customer touchpoints at Cordelia Cruises" },
  { v: "5", k: "Channels shipped", d: "Voice, WhatsApp, SMS, Email and RCS on one omnichannel platform" }
];

export var TRACE = [
  { stage: "Leadership", role: "Sponsorship Head, College Fest", when: "Jan 2018 - Mar 2018" },
  { stage: "Business development", role: "Business Development Manager, AIESEC", when: "Mar 2020 - Aug 2020" },
  { stage: "UX and design", role: "UI/UX Designer, Yapita Health", when: "Jun 2023 - Aug 2023" },
  { stage: "Product management", role: "Product Analyst, Cordelia Cruises", when: "Nov 2023 - Jan 2025" },
  { stage: "AI product management", role: "Associate Product Manager, Chat360", when: "Jan 2025 - Jun 2025" },
  { stage: "Business ownership", role: "Founder, Nosh House Cafe", when: "May 2025 - Jul 2026" }
];

export var CAPS = {
  "ai-product": { label: "AI product", d: "Voice AI pipelines, GenAI billing, agentic workflows, model selection" },
  "product-strategy": { label: "Product strategy", d: "Roadmapping, prioritization, MVP scoping, business alignment" },
  "ux": { label: "UX", d: "Research, journeys, wireframes, prototypes, usability analysis" },
  "analytics": { label: "Analytics", d: "Funnel, flow, sentiment and KPI dashboards built for decisions" },
  "technical-product": { label: "Technical product", d: "APIs, webhooks, architecture trade-offs, cross-functional execution" },
  "business-growth": { label: "Business and growth", d: "Acquisition, retention, revenue and operations ownership" }
};

export var JOURNEY = [
  {
    title: "Leadership and business",
    when: "2018 - 2020",
    entries: [
      { org: "College Fest", role: "Sponsorship Head", meta: "Jan 2018 - Mar 2018 / Pune", points: [
        "Secured 8 key corporate sponsorships and onboarded 20 commercial vendors for a flagship fest with 4,000+ footfall",
        "Directed end-to-end stakeholder management and the cross-functional teams behind the event"
      ]},
      { org: "AIESEC", role: "Business Development Manager", meta: "Mar 2020 - Aug 2020 / Pune", points: [
        "Ranked #2 in Pune through digital acquisition campaigns and remote lead generation drives during COVID-19",
        "Negotiated corporate partnerships and managed key B2B relationships while keeping cross-functional teams aligned"
      ]}
    ]
  },
  {
    title: "UX and design foundation",
    when: "2023",
    link: "#/work/yapita-health",
    entries: [
      { org: "Yapita Health", role: "UI/UX Designer", meta: "Jun 2023 - Aug 2023 / Gurugram", points: [
        "Took an AI healthcare conversational agent from concept to MVP; it resolved 7% of all inbound patient queries",
        "Lifted onboarding conversion 20% by mapping user journeys and building prototypes that cut friction",
        "Grew inbound leads 7–8% through data-backed landing page optimizations"
      ]}
    ]
  },
  {
    title: "Product foundation",
    when: "2023 - 2025",
    link: "#/work/cordelia-cruises",
    entries: [
      { org: "Cordelia Cruises", role: "Product Analyst", meta: "Nov 2023 - Jan 2025 / Mumbai", points: [
        "Cut churn 50% and drove 10–12% top-line growth by redesigning the end-to-end UI/UX across app and web",
        "Built a CMS that aligned 5–6 stakeholder teams on content, and Voice AI that cut support tickets 20%",
        "Lowered OPEX 15% with Conversational AI, and lifted support TAT efficiency 20% with Convin Auto QA"
      ]}
    ]
  },
  {
    title: "AI product management",
    when: "2025",
    link: "#/work/chat360",
    entries: [
      { org: "Chat360", role: "Associate Product Manager", meta: "Jan 2025 - Jun 2025 / Pune", points: [
        "Led the 0-to-1 launch of an enterprise Voice AI product, owning go-to-market with a 10-member team",
        "Cut voice latency 50% through workflow and TTS/STT pipeline optimization; unified five channels",
        "30% faster design-to-build cycle; a 12-month roadmap backed by dashboards tracking 40–50 KPIs"
      ]}
    ]
  },
  {
    title: "Business ownership",
    when: "2025 - 2026",
    link: "#/work/nosh-house",
    entries: [
      { org: "Nosh House Cafe", role: "Founder", meta: "May 2025 - Jul 2026 / Mumbai", points: [
        "Operational break-even in nine months by optimizing unit economics, menu pricing and burn rate",
        "MRR up 50% and customer acquisition up 30% after restructuring the end-to-end customer funnel",
        "Retained 1,200+ high-LTV customers with Reelo CRM and data-driven WhatsApp loyalty campaigns"
      ]}
    ]
  },
  {
    title: "Where this is going",
    when: "2026 - present",
    entries: [
      { org: "Masters' Union", role: "Post Graduate Program in Technology and Business Management", meta: "2026 - Sep 2027 / Gurugram", points: [
        "Studying technology and business management, side by side",
        "Core member of the AI & Analytics Club"
      ]}
    ]
  }
];

/* an early role's own address: #/role/college-fest */
export function roleSlug(org) { return org.toLowerCase().replace(/[^a-z]+/g, "-"); }
