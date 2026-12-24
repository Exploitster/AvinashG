import { secHead, iconPanel } from "./parts.mjs";
import { esc } from "../core/dom.mjs";
import { photoPlate } from "./trip.mjs";

export function viewBeyond() {
  var cards = [
    { k: "horizon", t: "The Himalayas", p: "A four-day trek at 14,000 ft carrying 20–25 kg. Resilience is easier to claim than to carry uphill.", w: "4 days · 14,000 ft" },
    { k: "route", t: "Solo travel", p: "Going places alone, deciding alone, and being wrong alone until the decisions get better.", w: "Mumbai to Kasol" },
    { k: "field", t: "UCMAS Abacus", p: "Certified in UCMAS Abacus at Level 4, with an International Grade 10 Distinction.", w: "Level 4 · Grade 10 Distinction" },
    { k: "contour", t: "Tug of war and the 400m", p: "First place in tug of war and third in the 400m race at a school sports event. Two very different kinds of effort.", w: "School sports" }
  ].map(function (c, i) {
    return '<div class="beyond-card rv" style="--i:' + i + '">' +
      (i < 2 ? photoPlate(["himalaya", "udaipur"][i]) : iconPanel(["calculator", "award"][i - 2])) +
      '<div class="beyond-body"><h3>' + esc(c.t) + '</h3><p>' + esc(c.p) + '</p>' +
      '<span class="beyond-when">' + esc(c.w) + '</span></div></div>';
  }).join("");

  return '' +
    '<section data-scene>' +
      secHead("Beyond", "What I do when nobody is paying me to") +
      '<p class="lede rv">Leadership, endurance and curiosity showed up here long before they ' +
      'showed up on a résumé.</p>' +
    '</section>' +

    '<section data-scene>' +
      '<div class="beyond-grid">' + cards + '</div>' +
    '</section>' +

    '<section data-scene>' +
      secHead("Leadership", "Before the product roles") +
      '<div class="story-block">' +
        '<div class="rv">' +
          '<h3>Sponsorship Head, College Fest</h3>' +
          '<p>Secured 8 key corporate sponsorships and onboarded 20 commercial vendors for a ' +
          'flagship event (4,000+ footfall), directing end-to-end stakeholder management ' +
          'and cross-functional teams.</p>' +
          '<p style="margin-top:14px">At AIESEC I ranked #2 in Pune through digital acquisition ' +
          'campaigns and remote lead generation drives during COVID-19, and negotiated ' +
          'corporate partnerships.</p>' +
        '</div>' +
        iconPanel("workflow") +
      '</div>' +
    '</section>';
}
