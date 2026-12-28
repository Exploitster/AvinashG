import { PROFILE, SKILLS_BIZ, SKILLS_TECH } from "../content/profile.mjs";
import { IMPACT } from "../content/career.mjs";
import { esc } from "../core/dom.mjs";
import { railControls } from "../features/rails.mjs";
import { skillDisclosure } from "../features/skills.mjs";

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

/* The bento field. Figures come from IMPACT, tool marks from SKILLS_TECH -
   both existing data. Empty cells are deliberate: the reference leaves gaps
   in the grid so the field reads as a composition rather than a table. */
/* a page may bring icons of its own: draw(kind) gives the HTML for one */
var drawIcon = null;
export function drawIconsWith(draw) { drawIcon = draw; }
export function depictionIcon(kind) {
  if (drawIcon) return drawIcon(kind);
  var paths = {
    mountain: '<path d="M2 21L9 5l4 8 3-6 6 14zM6 12l3 2 3-2"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8 13l-2 9 6-3 6 3-2-9"/>',
    calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M7 6h10M7 11h2m6 0h2M7 15h2m6 0h2M7 19h2m6 0h2"/>',
    voice: '<path d="M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4"/>',
    growth: '<path d="M4 20V4m0 16h17M7 15l5-5 4 2 5-7m-5 0h5v5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    support: '<path d="M4 13v-2a8 8 0 0116 0v2M4 12H2v6h4v-6zm16 0h2v6h-4v-6zM18 18v3h-6"/>',
    cost: '<path d="M4 5h16v15H4zM4 9h16m-8 3v5m-2-3l2 3 2-3"/>',
    channels: '<rect x="8" y="8" width="8" height="8" rx="2"/><path d="M12 2v6m0 8v6M2 12h6m8 0h6M4 4l4 4"/>',
    design: '<path d="M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3M4 4h6M4 4v6"/>',
    board: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M9 3v18m6-18v18M5 7h1m6 0h1m5 0h1M5 11h1m6 0h1"/>',
    document: '<path d="M5 2h10l4 4v16H5zM15 2v5h4M8 11h8m-8 4h8m-8 4h5"/>',
    code: '<path d="M8 5l-6 7 6 7m8-14l6 7-6 7m-3-16l-2 18"/>',
    ai: '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4M9 10h1m4 0h1m-6 5h6"/>',
    map: '<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/>',
    train: '<rect x="5" y="2" width="14" height="15" rx="3"/><path d="M5 10h14M9 13.5h.01M15 13.5h.01M8 17l-3 5m11-5l3 5M6.5 20h11"/>',
    truck: '<path d="M1 5h13v11H1zM14 9h4l3 4v3h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/>',
    bus: '<rect x="4" y="2" width="16" height="16" rx="3"/><path d="M4 11h16M4 6h16M8 14.5h.01M16 14.5h.01M6 18v3h3v-3m6 0v3h3v-3"/>',
    foot: '<path d="M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 11-4 0zM20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 104 0zM16 17h4M4 13h4"/>',
    home: '<path d="M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6"/>',
    pin: '<path d="M12 22s7-7.5 7-13a7 7 0 10-14 0c0 5.5 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/>',
    weight: '<path d="M6 8h12l2 13H4zM9 8a3 3 0 116 0"/>',
    store: '<path d="M3 10v12h18V10M2 10l3-8h14l3 8M2 10h20M9 22v-8h6v8"/>',
    workflow: '<rect x="8" y="2" width="8" height="5" rx="1"/><rect x="1" y="17" width="8" height="5" rx="1"/><rect x="15" y="17" width="8" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>'
  };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[kind] || paths.workflow) + '</svg>';
}

export function iconPanel(kind) { return '<div class="recent-depiction">' + depictionIcon(kind) + '</div>'; }

export function bentoCells() {
  var icons = ["voice", "growth", "clock", "support", "cost", "channels"];
  var outcomes = IMPACT.map(function (m, i) {
    return '<article class="bento-cell rv"><span class="highlight-icon">' + depictionIcon(icons[i]) + '</span><h3 class="bento-label">' + esc(m.k) + '</h3><div class="bento-fig">' + esc(m.v) + '</div><p class="bento-note">' + esc(m.d) + '</p></article>';
  }).join("");
  var techIcons = ["design", "board", "growth", "code", "ai", "ai", "voice", "code"];
  var skills = SKILLS_TECH.map(function (skill, i) {
    return '<li><span class="highlight-icon">' + depictionIcon(techIcons[i]) + '</span><span>' + esc(skill) + '</span></li>';
  }).join("");
  return '<h2>Outcomes generated</h2><p class="highlight-intro">Results from my product work and business ownership.</p><div class="bento card-rail outcome-rail" id="outcomeRail" tabindex="0" aria-label="Outcomes generated">' + outcomes + '</div>' + railControls('outcomeRail', 'outcomes') + '<div class="highlight-skills"><h2>Skills used &amp; developed</h2><p class="highlight-intro">Tools and capabilities documented in my résumé.</p>' + skillDisclosure('technicalSkills', 'skill-icons', skills, 'tools and capabilities') + '<h3>Business &amp; product skills</h3>' + skillDisclosure('businessSkills', 'business-skills', SKILLS_BIZ.map(function (skill) { return '<li>' + esc(skill) + '</li>'; }).join(""), 'business and product skills') + '</div>';

}

export function portraitMarkup(eager) {
  var loading = eager ? 'eager' : 'lazy';
  var sizes = eager ? '(max-width:780px) 58vw, (max-width:1100px) 55vw, 608px' : '(max-width:780px) 58vw, 496px';
  var still = 'images/avinash-portrait-480.webp 480w, images/avinash-portrait-768.webp 768w, images/avinash-portrait.webp 1087w';
  return '<div class="portrait" role="img" aria-label="Avinash Garudapalli smiling in a black suit"><img class="portrait-still" src="images/avinash-portrait-768.webp" srcset="' + still + '" sizes="' + sizes + '" width="1087" height="1447" alt="" aria-hidden="true" decoding="async" loading="' + loading + '"><picture><source media="(prefers-reduced-motion: reduce)" srcset="' + still + '" sizes="' + sizes + '"><img class="portrait-motion" src="images/avinash-portrait-glitch-768.webp" srcset="images/avinash-portrait-glitch-480.webp 480w, images/avinash-portrait-glitch-768.webp 768w, images/avinash-portrait-glitch-960.webp 960w" sizes="' + sizes + '" width="960" height="1278" alt="" aria-hidden="true" decoding="async" loading="' + loading + '" onload="this.classList.add(\'ready\')" onerror="this.hidden=true"></picture></div>';
}
