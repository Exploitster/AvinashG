import { PROFILE } from "../content/profile.mjs";
import { RECENT } from "../content/trip.mjs";
import { liveCards } from "../views/products.mjs";
import { secHead, bentoCells, portraitMarkup } from "../views/parts.mjs";
import { esc } from "../core/dom.mjs";
import { buildMap } from "../features/capability-map.mjs";
import { storyVideo } from "../features/story-video.mjs";
import { askBar } from "../features/ask.mjs";
import { tripJourney } from "../views/trip.mjs";
import { resultCards } from "../features/result-cards.mjs";
import { contactGrid } from "../views/contact.mjs";

export function viewHome() {
  var results = resultCards();

  var recent = tripJourney(RECENT[0]);

  var doors = [
    { n: "01", t: "Story", d: "How I think, why I travel alone, and what either has to do with building product.", h: "#/story", go: "Read the story" },
    { n: "02", t: "Experience", d: "Roles and responsibilities, from sponsorship head at a college fest to owning a P&L.", h: "#/experience", go: "See every role" },
    { n: "03", t: "Beyond", d: "The Himalayas, the abacus, and everything nobody paid me to do.", h: "#/beyond", go: "Look around" }
  ].map(function (x, i) {
    return '<a class="door rv" style="--i:' + i + '" href="' + x.h + '">' +
      '<span class="door-n">' + x.n + '</span>' +
      '<h3>' + esc(x.t) + '</h3><p>' + esc(x.d) + '</p>' +
      '<span class="door-go">' + esc(x.go) + '</span></a>';
  }).join("");

  // Recruiter order: who and what first, then the case studies, then the
  // proof, and the personal side last. Nothing here is new content - the
  // hero actions only point at pages that already exist.
  return '' +
    '<section class="hero portrait-layout" data-scene><div class="portrait-copy">' +
      '<p class="hero-kicker rv">// AI Product Manager · Open to product roles</p>' +
      '<h1 class="rv">I take AI products from <span class="mark-ink">zero to one</span>.</h1>' +
      '<p class="lede rv" style="--i:1">Associate Product Manager behind Chat360’s enterprise Voice AI launch, ' +
        'and the founder who owned every line of Nosh House Cafe’s P&amp;L from May 2025 to Jul 2026. ' +
        'Currently in the Post Graduate Program in Technology and Business Management at Masters’ Union.</p>' +
      '<div class="hero-acts rv" style="--i:2">' +
        '<a class="hero-act primary" href="#/work">View selected work</a>' +
        '<a class="hero-act" href="' + esc(PROFILE.resume) + '">Download résumé</a>' +
        '<a class="hero-act" href="#/contact">Let’s talk</a>' +
      '</div>' +
    '</div>' + portraitMarkup(true) + '</section>' +

    askBar() +

    storyVideo() +

    '<section data-scene>' +
      secHead("Case studies", "Three businesses. The numbers that moved.",
        "Enterprise Voice AI, a cruise line’s app rebuilt, and a family cafe taken to break-even. " +
        "Read the responsibility, result and full case study for each project.") +
      '<div class="results" id="selectedResults">' + results + '</div>' +
      '<button class="hero-act work-more" type="button" id="workMore" aria-expanded="false" aria-controls="selectedResults">View more case studies</button>' +
    '</section>' +

    // The tile field, built from the real IMPACT figures and the real
    // SKILLS_TECH list. Every label and number here already existed in the
    // site's data; nothing is written for the layout.
    '<section data-scene class="band">' +
      bentoCells() +
    '</section>' +

    '<section data-scene>' +
      secHead("Live", "Don’t take my word for it. Open them.",
        "Working products, not screenshots. Open them.") +
      liveCards() +
    '</section>' +

    '<section data-scene>' +
      secHead("Capability", "One thread runs through every project",
        "Optional: pick a project to trace the skills it put to work, " +
        "then open its case study with the button underneath.") +
      '<div class="rv rv-scale">' + buildMap() + '</div>' +
    '</section>' +

    '<section data-scene>' +
      secHead("Go deeper", "Pick your way in",
        "Whatever you came to find out, it has one obvious home.") +
      '<div class="doors">' + doors + '</div>' +
    '</section>' +

    '<section data-scene>' +
      secHead("Lately", "What I’ve been up to",
        "One trip, stop by stop: how each stretch went, and what it changed in how I work.") +
      recent +
    '</section>' +

    '<section data-scene>' +
      secHead("Contact", "Open to AI and product roles. Let’s talk.") +
      '<div class="rv">' + contactGrid() + '</div>' +
    '</section>';
}
