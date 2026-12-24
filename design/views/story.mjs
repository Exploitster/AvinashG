import { secHead, iconPanel } from "./parts.mjs";
import { photoPlate } from "./trip.mjs";

/* Story */
export function viewStory() {
  return '' +
    '<section data-scene>' +
      secHead("01 - Story", "The way I think came before the job title") +
      '<p class="story-lede rv">Metacognist and philomath: I study how I think, and I keep ' +
      'learning until the thinking gets better.</p>' +
    '</section>' +

    '<section data-scene>' +
      '<div class="story-block">' +
        '<div class="rv">' +
          '<h3>How I think</h3>' +
          '<p>Thinking about thinking: noticing the pattern I default to, and choosing a ' +
          'different one on purpose.</p>' +
        '</div>' +
        iconPanel("workflow") +
      '</div>' +
    '</section>' +

    '<section data-scene>' +
      '<div class="story-block flip">' +
        iconPanel("document") +
        '<div class="rv">' +
          '<h3>Always learning</h3>' +
          '<p>A philomath collects questions faster than answers.</p>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section data-scene>' +
      secHead("02 - Travel", "Going alone, on purpose") +
      '<div class="story-block">' +
        '<div class="rv">' +
          '<h3>Solo travel</h3>' +
          '<p>Travelling alone removes the option of deferring to someone else.</p>' +
        '</div>' +
        photoPlate("udaipur", null, "rv") +
      '</div>' +
      '<div style="margin-top:28px">' + photoPlate("himalaya", "The 14,000-ft Himalayan trek - four days, 20–25 kg carried", "plate-wide rv") + '</div>' +
    '</section>' +

    '<section data-scene>' +
      secHead("03 - Next", "Where this leads") +
      '<div class="rel rv">' +
        '<a href="#/experience"><div class="rel-k">Experience</div>' +
        '<div class="rel-t">What I have actually built</div>' +
        '<div class="rel-d">Every role in order, with the outcomes attached.</div></a>' +
        '<a href="#/thinking"><div class="rel-k">Method</div>' +
        '<div class="rel-t">How I work through a problem</div>' +
        '<div class="rel-d">The seven stages I work through.</div></a>' +
      '</div>' +
    '</section>';
}
