import { PROFILE } from "../content/profile.mjs";
import { emailHtml, secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

export function contactGrid() {
  return '<div class="contact-grid">' +
    '<a class="contact-cell" href="mailto:' + PROFILE.email + '">' +
      '<div class="ck">email: the fastest way to reach me</div>' +
      '<div class="cv">' + emailHtml() + '</div></a>' +
    '<a class="contact-cell" href="tel:' + PROFILE.phone.replace(/\s/g, "") + '">' +
      '<div class="ck">phone</div><div class="cv">' + esc(PROFILE.phone) + '</div></a>' +
    '<a class="contact-cell" href="' + PROFILE.linkedin + '" target="_blank" rel="noreferrer">' +
      '<div class="ck">linkedin</div><div class="cv">avinashdevg</div></a>' +
  '</div>';
}

export function viewContact() {
  // The closing call to action takes the mint field, matching where the
  // reference puts its own: the last thing on the page, impossible to
  // scroll past without registering.
  return '<section class="band">' +
    secHead("contact", "Let's talk", "Open to AI and product management roles, and to conversations about voice, agentic products, or building something 0-to-1.") +
    '<div class="hero-acts rv"><a class="hero-act primary" href="mailto:' + esc(PROFILE.email) + '?subject=Product%20role%20conversation">Email me about a product role</a>' +
      '<button type="button" class="hero-act" data-copy-email>Copy email address</button></div>' +
    '<div data-par="0.05"><div class="rv">' + contactGrid() + '</div></div>' +
    '<p class="lede rv" style="margin-top:32px">If you are hiring, the fastest useful thing you can do is read ' +
    '<a href="#/work/chat360">the Chat360 case study</a>. It is the clearest picture of how I work with ' +
    'engineers on something genuinely hard.</p>' +
  '</section>';
}

var ICONS = {
  mail: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
        '<rect x="1.2" y="3.2" width="13.6" height="9.6" rx="1.4"/><path d="M1.6 4.2 8 9l6.4-4.8"/></svg>',
  phone: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
         '<rect x="4" y="1" width="8" height="14" rx="1.6"/><path d="M7 12.6h2"/></svg>',
  linkedin: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">' +
            '<path d="M3.6 5.5H1V15h2.6V5.5zM2.3 1a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM15 15h-2.6v-4.9c0-1.2-.4-2-1.5-2-.8 0-1.3.6-1.5 1.1-.1.2-.1.5-.1.8V15H6.7s0-8.1 0-9h2.6v1.3c.3-.5 1-1.3 2.5-1.3 1.8 0 3.2 1.2 3.2 3.8V15z"/></svg>'
};

export function reachLinks() {
  return '' +
    '<a class="reach" href="mailto:' + PROFILE.email + '">' + ICONS.mail +
      '<span><span class="rlabel">email</span><br>' + emailHtml() + '</span></a>' +
    '<a class="reach" href="tel:' + PROFILE.phone.replace(/\s/g, "") + '">' + ICONS.phone +
      '<span><span class="rlabel">call</span><br>' + esc(PROFILE.phone) + '</span></a>' +
    '<a class="reach" href="' + PROFILE.linkedin + '" target="_blank" rel="noreferrer">' + ICONS.linkedin +
      '<span><span class="rlabel">linkedin</span><br>avinashdevg</span></a>' +
    '<button type="button" class="reach" data-copy-email><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5"/></svg>' +
      '<span><span class="rlabel">email address</span><br><span data-copy-label>Copy</span></span></button>';
}
