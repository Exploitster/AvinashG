export var EXPERIMENTS = [
  {
    title: "Tragenie - travel discovery",
    status: "live demo",
    site: "tragenie",
    problem: "Travel research is scattered across Instagram, Reddit and Google Reviews, so planning a trip means manually reconciling sources that disagree.",
    approach: "Pulled signal from all three into a single personalization layer, combining location intelligence with a recommendation engine to attack the data-fragmentation problem directly.",
    parts: ["Instagram", "Reddit", "Google Reviews", "Location intelligence", "Recommendation engine"]
  },
  {
    title: "BlankStore - dropshipping storefront",
    status: "live demo",
    site: "blankstore",
    problem: "Standing up a commerce brand end to end, including storefront, catalogue, checkout and fulfilment.",
    approach: "A dropshipping storefront built end to end: brand, catalogue, checkout and fulfilment.",
    parts: ["Brand", "Catalogue", "Checkout", "Fulfilment", "Dropshipping"]
  },
  {
    title: "Courier AI",
    status: "concept",
    problem: "Estimating package dimensions and weight by hand is slow and error-prone for courier and logistics work.",
    approach: "The concept: an image as the only input, with computer vision estimating dimensions and weight to feed a shipping recommendation.",
    parts: ["Image input", "Computer vision", "Dimension estimation", "Weight estimation", "Shipping recommendation"]
  },
  {
    title: "Workforce intelligence (HR Workflow)",
    status: "prototype",
    problem: "Knowing what a team can actually cover against what the business needs is hard when employee data is spread across disconnected tools.",
    approach: "Built a capability matrix and intelligence log against business requirements, orchestrating ClickUp, Google Sheets, Gemini and Make.com to keep a live view of capability health.",
    parts: ["ClickUp", "Google Sheets", "Gemini", "Make.com", "Capability matrix"]
  },
  // the owner has named this one but not described it yet: the page says so
  {
    title: "Market research agent",
    status: "agent",
    approach: "An AI agent for market research. The full write-up is still to come.",
    parts: []
  },
  {
    title: "This portfolio",
    status: "live",
    problem: "Most portfolios say what a person did. This one is meant to show it, to someone with a minute to spare.",
    approach: "My work on a 3D keyboard, a quick read beside it, and an assistant that answers only from what is published here.",
    parts: ["3D keyboard", "Quick read", "Assistant with sources", "Animated film"]
  }
];

export var PROCESS = [
  { n: "01", name: "Discover", d: "User research, customer insights, market research, problem discovery" },
  { n: "02", name: "Define", d: "Problem statement, personas, jobs-to-be-done, success criteria" },
  { n: "03", name: "Prioritize", d: "Impact, effort, business value, strategic alignment" },
  { n: "04", name: "Design", d: "Customer journey, user flows, wireframes, prototypes" },
  { n: "05", name: "Build", d: "Requirements, user stories, acceptance criteria, APIs, integrations, QA" },
  { n: "06", name: "Launch", d: "MVP, go-to-market, adoption, monitoring" },
  { n: "07", name: "Measure", d: "KPIs, funnel, retention, revenue, business impact" }
];
