import { PROFILE, EDUCATION, CERTS, SKILLS_BIZ, SKILLS_TECH } from "../content/profile.mjs";
import { orderedWork } from "../content/work.mjs";
import { resumeDownload, emailHtml, secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

export function viewResume() {
  var jobs = orderedWork().map(function (w) {
    var bullets = w.metrics.map(function (m) {
      return '<li>' + esc(m.k) + ': <strong>' + esc(m.v) + '</strong></li>';
    }).join("") + w.inits.slice(0, 3).map(function (it) {
      return '<li>' + esc(it.sum) + '</li>';
    }).join("");

    return '<div class="cv-job rv">' +
      '<div class="cv-job-top">' +
        '<div><span class="cv-org">' + esc(w.org) + '</span> ' +
        '<span class="cv-role">' + esc(w.role) + '</span></div>' +
        '<span class="cv-when">' + esc(w.when) + ' / ' + esc(w.where) + '</span>' +
      '</div>' +
      '<ul class="cv-points">' + bullets + '</ul>' +
    '</div>';
  }).join("");

  var edu = EDUCATION.map(function (e) {
    return '<li><strong>' + esc(e.t) + '</strong> - ' + esc(e.s) + ' <span class="cv-when">' + esc(e.m) + '</span></li>';
  }).join("");

  var certs = CERTS.map(function (c) {
    return '<li><strong>' + esc(c.t) + '</strong> - ' + esc(c.s) + ' <span class="cv-when">' + esc(c.m) + '</span></li>';
  }).join("");

  return '<section class="cv">' +
    secHead("résumé", "Experience, in one place") +
    '<div class="resume-actions">' + resumeDownload() + '</div>' +

    '<div class="cv-head rv">' +
      '<div class="cv-name">' + esc(PROFILE.name) + '</div>' +
      '<div class="cv-contact">' +
        '<a href="mailto:' + PROFILE.email + '">' + emailHtml() + '</a>' +
        '<a href="tel:' + PROFILE.phone.replace(/\s/g, "") + '">' + esc(PROFILE.phone) + '</a>' +
        '<a href="' + PROFILE.linkedin + '" target="_blank" rel="noreferrer">linkedin.com/in/avinashdevg</a>' +
      '</div>' +
      '<p class="cv-summary">' + esc(PROFILE.summary) + '</p>' +
    '</div>' +

    '<div class="cv-block">' +
      '<h3 class="cv-h">Experience</h3>' +
      jobs +
    '</div>' +

    '<div class="cv-block rv">' +
      '<h3 class="cv-h">Education</h3>' +
      '<ul class="cv-list">' + edu + '</ul>' +
    '</div>' +

    '<div class="cv-block rv">' +
      '<h3 class="cv-h">Certifications</h3>' +
      '<ul class="cv-list">' + certs + '</ul>' +
    '</div>' +

    '<div class="cv-block rv">' +
      '<h3 class="cv-h">Skills</h3>' +
      '<p class="cv-skills"><strong>Business:</strong> ' + SKILLS_BIZ.join(" · ") + '</p>' +
      '<p class="cv-skills"><strong>Technical:</strong> ' + SKILLS_TECH.join(" · ") + '</p>' +
    '</div>' +
  '</section>';
}
