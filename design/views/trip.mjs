import { RECENT } from "../content/trip.mjs";
import { depictionIcon } from "./icons.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

/* Photographs of the real places, where a card is about a place. These are
   freely licensed pictures from Wikimedia Commons, not Avinash's own, so
   each one carries its author and licence on its face as the licence asks,
   and the alt text says what the picture shows rather than implying it was
   taken on the trip. Cards about ideas, products or awards keep the icon. */
/* Only photos that need no attribution (CC0 or public domain) are used,
   so none carries a credit on its face. Sources are listed in
   assets/images/places/CREDITS.md. */
var PHOTOS = {
  kasol: {
    file: "kasol-parvati-valley",
    alt: "The Parvati river running over boulders below pine-covered slopes, Himachal Pradesh",
    license: "CC0"
  },
  himalaya: {
    file: "himalaya-trek",
    alt: "A trail on the Hampta Pass trek in the Himalayas, Himachal Pradesh",
    license: "CC0"
  },
  mumbai: {
    file: "mumbai-taj-colaba",
    alt: "The Taj Mahal Palace hotel lit up at dusk, seen from the water at Colaba, Mumbai",
    license: "CC0"
  },
  jaipur: {
    file: "jaipur-hawa-mahal",
    alt: "The pink sandstone face of the Hawa Mahal, Jaipur",
    license: "Public domain"
  },
  delhi: {
    file: "delhi-india-gate",
    alt: "India Gate, New Delhi, with visitors on the avenue in front of it",
    license: "CC0"
  },
  udaipur: {
    file: "udaipur-lake-pichola",
    alt: "Sunset over Lake Pichola and the hills around Udaipur",
    license: "CC0"
  }
};

/* Every photo exists at 640 and 1280 px wide (16:9). Cards take the small
   one; only a full-width plate asks for the large one. */
export function photoPlate(key, caption, cls) {
  var ph = PHOTOS[key];
  var base = "images/places/" + ph.file;
  var wide = /plate-wide/.test(cls || "");
  return '<figure class="plate photo-plate ' + (cls || "") + '">' +
    '<img src="' + base + '-640.webp" srcset="' + base + '-640.webp 640w, ' + base + '.webp 1280w" ' +
    'sizes="' + (wide ? "(min-width: 1200px) 1100px, 100vw" : "(min-width: 760px) 42vw, 100vw") + '" ' +
    'alt="' + esc(ph.alt) + '" width="640" height="360" loading="lazy" decoding="async">' +
    (caption ? '<figcaption>' + esc(caption) + '</figcaption>' : "") +
    '</figure>';
}

/* The trip, as the route it took: an intro, then each stop and each leg in
   order on one horizontal road, ending with what it changed at work. */
function tripJourney(trip) {
  var stops = trip.journey.filter(function (j) { return j.stop; }).length, n = 0;
  function lesson(i) {
    var l = trip.now[i];
    return '<p class="jr-lesson"><strong>' + esc(l.k) + '</strong><span><b>At work</b>' + esc(l.p) + '</span></p>';
  }
  function photo(key) {
    var ph = PHOTOS[key], base = "images/places/" + ph.file;
    return '<div class="jr-photo"><img src="' + base + '-640.webp" srcset="' + base + '-640.webp 640w, ' + base + '.webp 1280w" ' +
      'sizes="(min-width: 900px) 520px, 84vw" alt="' + esc(ph.alt) + '" width="640" height="360" loading="lazy" decoding="async"></div>';
  }
  var panels = trip.journey.map(function (j) {
    if (j.stop) {
      n++;
      return '<article class="jr-panel jr-stop" data-place="' + esc(j.stop) + '">' + photo(j.photo) +
        '<div class="jr-text"><span class="jr-k">Stop ' + n + ' of ' + stops + (j.k ? ' · ' + esc(j.k) : '') + '</span>' +
        '<h4 class="jr-place">' + esc(j.stop) + (j.sub ? '<span class="jr-sub">' + esc(j.sub) + '</span>' : '') + '</h4>' +
        '<p class="jr-note">' + esc(j.note) + '</p>' + (j.lesson != null ? lesson(j.lesson) : '') + '</div></article>';
    }
    if (j.way) {
      return '<div class="jr-panel jr-way" data-place="' + esc(j.way) + '"><i></i><span>' + esc(j.way) + '</span><span class="jr-ft">Passing through</span></div>';
    }
    var icon = '<span class="jr-icon">' + depictionIcon(j.leg) + '</span>';
    if (j.feature) {
      return '<article class="jr-panel jr-feature" data-place="' + esc(j.how) + '">' +
        '<span class="jr-k">Part of the road · ' + esc(j.ft) + '</span>' + icon +
        '<h4>' + esc(j.how) + '</h4>' + (j.photo ? photo(j.photo) : '') +
        '<p class="jr-note">' + esc(j.note) + '</p>' + lesson(j.lesson) + '</article>';
    }
    return '<div class="jr-panel jr-leg">' + icon + '<span class="jr-how">' + esc(j.how) + '</span><span class="jr-ft">' + esc(j.ft) + '</span></div>';
  }).join("");
  var facts = trip.facts.map(function (f) { return '<li>' + depictionIcon(f[0]) + esc(f[1]) + '</li>'; }).join("");
  var end = '<div class="jr-panel jr-end"><span class="jr-k">What it changed</span><h4>How it shapes the way I work now</h4><ol>' +
    trip.now.map(function (l) {
      return '<li><strong>' + esc(l.k) + '</strong><em>From: ' + esc(l.from) + '</em><span>' + esc(l.p) + '</span></li>';
    }).join("") + '</ol></div>';
  return '<div class="jr-bleed"><div class="jr-viewport" id="tripStory" role="region" aria-label="' + esc(trip.title) + ', stop by stop">' +
    '<div class="jr-hud" aria-hidden="true"><div class="jr-bar"><i class="jr-fill"></i></div><span class="jr-now">Mumbai</span></div>' +
    '<button type="button" class="jr-skip">Skip the trip <span aria-hidden="true">↓</span></button>' +
    '<div class="jr-track">' +
      '<div class="jr-panel jr-intro"><span class="rec-kind">' + esc(trip.kind) + '</span><h3>' + esc(trip.title) + '</h3>' +
        (trip.draft ? '<p class="trip-draft">Draft: I am still putting this in my own words.</p>' : '') +
        '<p>' + esc(trip.intro) + '</p><ul class="jr-facts">' + facts + '</ul>' +
        '<div class="jr-cue">Keep scrolling <span>→</span></div></div>' +
      panels + end +
    '</div></div></div>';
}

export function viewTrip() {
  return '<section>' + secHead("Lately", "What I’ve been up to",
    "One trip, stop by stop: how each stretch went, and what it changed in how I work.") + tripJourney(RECENT[0]) + '</section>';
}
