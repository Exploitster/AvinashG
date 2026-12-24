import { esc } from "../core/dom.mjs";

var CASE_DECISIONS = {
  "chat360": "Find and fix the real pipeline bottleneck before changing vendors.",
  "cordelia-cruises": "Build a shared content backbone alongside the app, and put Voice AI on routine support calls and sales lead filtering.",
  "nosh-house": "Connect digital ordering, operations and retention while balancing cash flow.",
  "yapita-health": "Use research, journey mapping and prototypes to validate the chatbot experience.",
  "events-fusion": "Tailor each pitch to the industry's buying criteria and improve the follow-up process."
};

export function caseSummary(w) {
  var fields = [
    ["01 / Problem", w.problem], ["02 / My responsibility", w.myRole || w.line],
    ["03 / Key decision", CASE_DECISIONS[w.slug]],
    ["04 / Outcome", w.metrics.map(function (m) { return m.v + " " + m.k; }).join(" · ")]
  ];
  return '<dl class="case-summary">' + fields.map(function (f) {
    return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>';
  }).join("") + '</dl>';
}

/* The deeper read of a case. Every sentence below restates something the
   case's own record already says (its initiatives and learnings); nothing
   here adds a number or a tool the record does not have. */
var CASE_DEPTH = {
  "chat360": {
    decision: [
      ["The symptom", "Callers noticed the pause before the AI replied. End-to-end response was too slow for the rhythm of a real phone conversation."],
      ["The tempting fix", "Swap the speech or model vendor and hope the pause goes with it."],
      ["What I did instead", "Traced the delay across the whole pipeline, telephony through STT, the model and TTS, rather than assuming one vendor was at fault."],
      ["The fix", "Workflow tuning and TTS/STT pipeline optimization plus noise suppression, which stopped wasted processing on noisy audio before it ever reached the model. Model choice stayed per use case: GPT-4o or Azure GPT-4.1 Mini, trading quality against cost and latency."],
      ["Why it was the right call", "In voice, perceived quality is a systems problem. No single vendor swap fixes latency; the pipeline has to be instrumented before you can fix anything."]
    ],
    outcomes: [
      { v: "50%", k: "Voice latency reduction", how: "Workflow tuning, TTS/STT pipeline optimization and noise suppression across the STT → model → TTS chain.", so: "Conversations felt natural instead of robotic." },
      { v: "5", k: "Touchpoints unified", how: "Voice, WhatsApp, SMS, email and RCS on the same underlying flows and analytics, each with its own delivery and fallback logic.", so: "Customers could meet their users wherever conversion happened, which unlocked broader enterprise adoption." },
      { v: "10", k: "People coordinated", how: "One cross-functional team across engineering, design and QA, with dialers, models, billing and access control landing at once.", so: "A 0-to-1 launch shipped as one platform rather than separate parts." },
      { v: "Never", k: "Charged for a failed AI call", how: "Wallet billing, query-based or per call, with deduction, refund and retry handling.", so: "Customers could trust AI usage enough to scale it." },
      { v: "Self-serve", k: "Analytics", how: "Call, funnel, flow and keyword analytics, sentiment, lead journey, handling time, call score and cost per call.", so: "The person running a campaign can diagnose it without asking their account manager." }
    ],
    tools: [
      ["Design and prototyping", ["Figma", "Lovable", "Claude AI"]],
      ["Models", ["GPT-4o", "Azure GPT-4.1 Mini"]],
      ["Speech synthesis", ["Murf AI", "Narration BOX"]],
      ["Telephony and dialers", ["Ozonetel", "Tubelight", "SIP", "NEOX Dialer"]],
      ["Adjacent conversational AI", ["Uniphore", "Kore.ai"]]
    ],
    ai: [
      "In my own workflow: wireframes and prototypes came out of Figma, Lovable and Claude AI, so I could put a working idea in front of engineering and iterate on it quickly instead of handing over static screens.",
      "In the product: AI was a cost line as much as a feature, so model choice was made per use case and every AI-consuming feature was metered through billing."
    ],
    aiNote: "The design-to-build cycle got 30% faster as a result."
  }
};

export function caseDepth(w) {
  var d = CASE_DEPTH[w.slug];
  if (!d) return "";
  var steps = d.decision.map(function (s, i) {
    return '<li class="cd-step"><span class="cd-n">' + (i + 1) + '</span><div><h4>' + esc(s[0]) + '</h4><p>' + esc(s[1]) + '</p></div></li>';
  }).join("");
  var outs = d.outcomes.map(function (o) {
    return '<div class="cd-out"><div class="cd-fig"><span class="v num">' + esc(o.v) + '</span><span class="k">' + esc(o.k) + '</span></div>' +
      '<dl><div><dt>How</dt><dd>' + esc(o.how) + '</dd></div><div><dt>So what</dt><dd>' + esc(o.so) + '</dd></div></dl></div>';
  }).join("");
  var tools = d.tools.map(function (t) {
    return '<div class="cd-tools-row"><dt>' + esc(t[0]) + '</dt><dd>' + t[1].map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join("") + '</dd></div>';
  }).join("");
  var ai = d.ai.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join("");
  return '<div class="case-depth">' +
    '<article class="cd-panel rv"><div class="cd-k">03 / Key decision, in full</div><ol class="cd-steps">' + steps + '</ol></article>' +
    '<article class="cd-panel rv"><div class="cd-k">04 / Outcomes, in detail</div><div class="cd-outs">' + outs + '</div></article>' +
    '<article class="cd-panel rv"><div class="cd-k">05 / Tools I worked with</div><dl class="cd-tools">' + tools + '</dl>' +
      '<h4 class="cd-ai-h">How AI tools made the work faster</h4><ul class="cd-ai">' + ai + '</ul>' +
      '<p class="cd-note">' + esc(d.aiNote) + '</p></article>' +
  '</div>';
}

export var CASE_SITE = { "nosh-house": "noshhouse" };

/*      MY DEVELOPMENT - a road that winds between checkpoints
   The road is drawn after layout, through a point beside each checkpoint,
   so it always meets the cards whatever their height. Scrolling draws the
   road ahead of the rider and lights each checkpoint the rider passes. */
export var CASE_WALK = {
  title: "Putting it together: a famous case, worked the way I go",
  brief: "A widely reported airport story. Passengers kept complaining about the wait at baggage claim. The airport hired more baggage handlers and got the wait down to about eight minutes, yet the complaints carried on.",
  note: "I had no part in this case. Based on design principles, this is the way I would reason through it, one checkpoint at a time.",
  steps: [
    ["Listen to the other side", "What are passengers actually objecting to? Not the minutes on a clock: the time spent standing at a carousel with nothing to do."],
    ["Walk the journey", "Map it from the gate: roughly a one-minute walk, then most of the wait idle at the belt. The pain sits in one step, not the whole trip."],
    ["Check the whole pipeline", "More handlers is the vendor swap of this problem: it speeds up one stage and leaves what people feel untouched. Perceived wait is a systems problem."],
    ["Count the consequences", "Extra staff is a cost every day. Changing where people walk and where bags arrive is a cost paid once."],
    ["Answer the right question", "The airport asked “how do we cut wait time?” Passengers were asking “why am I standing here?”"],
    ["Let the lesson change the question", "Occupied time feels shorter than unoccupied time. So the question becomes: how do we fill the wait, not only shrink it?"]
  ],
  land: "Where that reasoning lands: let people walk most of the wait. The airport moved arrivals away from the main terminal and sent bags to the farthest carousel, so passengers walked for about six minutes and waited briefly. Complaints dropped to almost nothing, without making the bags any faster."
};
