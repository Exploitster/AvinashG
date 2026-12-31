import { PROFILE, SKILLS_TECH } from "../content/profile.mjs";
import { RECENT } from "../content/trip.mjs";
import { STORY_FILM } from "../content/story.mjs";
import { esc } from "../core/dom.mjs";
import { askBar } from "../features/ask.mjs";
import { emailHtml } from "../views/parts.mjs";
import { keyById, keyCap } from "../keyboard/keys.mjs";
import { cap, featuredWork, liveRows, pathRows } from "./work.mjs";

/* The redesigned quick read. In the order a hiring manager asks: who is
   this, what did they do, can I see it, where have they been, who are they
   outside work, how do I reach them. */
function head(title, text, more) {
  return '<div class="head rv"><h2>' + title + '</h2>' + (text ? '<p>' + text + '</p>' : '') + (more || '') + '</div>';
}
function hero() {
  return '<section class="hero-new">' +
    '<div class="hero-text">' +
      '<h1>I take AI products from zero to one</h1>' +
      '<p class="hero-sub">At Chat360 I led an enterprise voice AI launch and halved its latency. Then I ran a cafe’s P&amp;L to break-even in nine months.</p>' +
      '<div class="hero-go"><a class="btn btn-main" href="#work" data-to="work">See my work</a>' +
        '<a class="btn" href="' + esc(PROFILE.resume) + '" target="_blank" rel="noreferrer">View résumé</a></div>' +
      '<p class="hero-open">Open to AI product roles, abroad and in India</p>' +
      '<p class="hero-where">Based in Gurugram. My programme at Masters’ Union ends in September 2027.</p>' +
      '<p class="hero-keys">Or press ' + cap(keyCap(keyById("chat360"))) + ' Chat360 ' + cap(keyCap(keyById("nosh"))) + ' Nosh House ' + cap(keyCap(keyById("cordelia"))) + ' Cordelia</p>' +
    '</div>' +
    '<div class="hero-face"><img src="images/avinash-portrait-768.webp" srcset="images/avinash-portrait-480.webp 480w, images/avinash-portrait-768.webp 768w, images/avinash-portrait.webp 1087w" ' +
      'sizes="(max-width: 780px) 60vw, 560px" width="1087" height="1447" alt="Avinash Garudapalli, smiling, in a dark suit" fetchpriority="high"></div>' +
  '</section>';
}
function outside() {
  var trip = RECENT[0], minutes = Math.round(STORY_FILM.dur / 60);
  return '<div class="outside">' +
    '<a class="tale rv" href="#/trip"><img src="images/places/himalaya-trek.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">' +
      '<span class="tale-text"><b>' + esc(trip.title) + '</b><span>' + esc(trip.facts.slice(0, 4).map(function (f) { return f[1]; }).join(", ")) + '</span><em>Read the full trip</em></span></a>' +
    '<button class="tale rv" type="button" data-story aria-haspopup="dialog"><img src="images/story/film-poster.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">' +
      '<span class="tale-text"><b>My story, as a short film</b><span>' + minutes + ' minutes, animated and captioned</span><em>Watch it</em></span></button>' +
  '</div>';
}
export function viewHome() {
  return hero() +
    '<section id="work">' + head("Three jobs, and what changed", 'Each one has its own key on my keyboard.<span class="for-mouse"> Press it to open the case study.</span>') + featuredWork() +
      '<p class="after"><a href="#/work">See every case study</a></p></section>' +
    '<section>' + head("Products you can open", "Live on the web, not screenshots.") + liveRows() + '</section>' +
    '<section>' + head("Where I have been", "Newest first. Design, then product, then AI, then owning the whole business.") + pathRows() +
      '<p class="tools"><b>What I work with</b>' + esc(SKILLS_TECH.join(", ")) + '</p></section>' +
    '<section>' + head("Outside work") + outside() + '</section>' +
    '<section class="talk" id="talk"><div class="talk-ask">' + head("Ask me anything about my work", "Answers come only from what is on this site.") + askBar().replace(" data-scene", "") + '</div>' +
      '<div class="talk-reach">' + head("Or write to me", "I am open to AI product roles, abroad and in India.") +
        '<p class="talk-mail"><a href="mailto:' + esc(PROFILE.email) + '?subject=Product%20role%20conversation">' + emailHtml() + '</a></p>' +
        '<div class="hero-go"><button class="btn btn-main" type="button" data-copy-email>Copy email address</button>' +
        '<a class="btn" href="' + PROFILE.linkedin + '" target="_blank" rel="noreferrer">LinkedIn</a></div></div></section>';
}
