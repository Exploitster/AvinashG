import { PROFILE } from "../content/profile.mjs";
import { esc } from "../core/dom.mjs";
import { depictionIcon } from "./icons.mjs";

export function resumeDownload() {
  return '<a class="hero-act primary" data-resume-download href="' + esc(PROFILE.resume) +
    '" target="_blank" rel="noreferrer">Download résumé ↗</a>';
}
// Displayed address: lets a narrow column wrap before the @, never mid-word.
export function emailHtml() { return esc(PROFILE.email).replace("@", "<wbr>@"); }

export function secHead(idx, title, desc) {
  return '<div class="sec-head rv">' +
    '<div class="idx">' + esc(idx) + '</div>' +
    '<div class="txt"><h2>' + esc(title) + '</h2>' +
    (desc ? '<p>' + esc(desc) + '</p>' : '') +
    '</div></div>';
}

export function iconPanel(kind) { return '<div class="recent-depiction">' + depictionIcon(kind) + '</div>'; }

export function portraitMarkup() {
  return '<div class="portrait" role="img" aria-label="Avinash Garudapalli smiling in a black suit"><img class="portrait-still" src="images/avinash-portrait-768.webp" ' +
    'srcset="images/avinash-portrait-480.webp 480w, images/avinash-portrait-768.webp 768w, images/avinash-portrait.webp 1087w" sizes="(max-width:780px) 58vw, 496px" ' +
    'width="1087" height="1447" alt="" aria-hidden="true" decoding="async" loading="lazy"></div>';
}
