import { CAPS } from "../content/career.mjs";
import { byWork } from "../content/work.mjs";
import { siteById } from "../content/products.mjs";
import { orgLogo, brandMark } from "./products.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";
import { labMarkup } from "../features/latency-lab.mjs";
import { caseSummary, caseDepth, CASE_SITE } from "../content/case-notes.mjs";
import { viewMissing } from "./missing.mjs";

/* picture: draws the work under the head, on a page that has drawings */
export function viewCase(slug, picture) {
  var w = byWork(slug);
  if (!w) return viewMissing();
  var liveSite = CASE_SITE[slug] ? siteById(CASE_SITE[slug]) : null;

  var metrics = w.metrics.map(function (m, i) {
    return '<div class="ro rv tilt" style="--i:' + i + '"><div class="v num">' + esc(m.v) + '</div>' +
      '<div class="k">' + esc(m.k) + '</div></div>';
  }).join("");

  var inits = w.inits.map(function (it, idx) {
    var tags = it.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("");
    var body = it.detail.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join("");
    return '<details class="init rv"' + (idx === 0 ? ' open' : '') + ' style="--i:' + Math.min(idx, 6) + '">' +
      '<summary><span class="init-caret" aria-hidden="true">▸</span>' +
      '<span><span class="init-name">' + esc(it.name) + '</span>' +
      '<span class="init-sum">' + esc(it.sum) + '</span>' +
      '<span class="init-tags">' + tags + '</span></span></summary>' +
      '<div class="init-body"><ul>' + body + '</ul></div>' +
    '</details>';
  }).join("");

  var chain = w.caps.map(function (c, i) {
    return (i ? '<span class="arr" aria-hidden="true">›</span>' : '') + '<span class="link">' + esc(CAPS[c].label) + '</span>';
  }).join("");

  var rel = w.related.map(function (r) {
    if (r === "thinking") {
      return '<a href="#/thinking"><div class="rel-k">method</div>' +
        '<div class="rel-t">How I work through a problem</div>' +
        '<div class="rel-d">The seven stages I work through.</div></a>';
    }
    var rw = byWork(r);
    if (!rw) return "";
    return '<a href="#/work/' + rw.slug + '"><div class="rel-k">' + esc(rw.when) + '</div>' +
      '<div class="rel-t">' + esc(rw.org) + '</div>' +
      '<div class="rel-d">' + esc(rw.line) + '</div></a>';
  }).join("");

  var challenges = w.challenges.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join("");
  var learnings = w.learnings.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join("");

  return '' +
    '<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/work">Work</a><span aria-hidden="true">/</span><span>' + esc(w.org) + '</span></nav>' +
    '<div class="cs-head">' +
      orgLogo(w.org, "cs-logo rv instant") +
      '<div class="cs-org rv instant">' + esc(w.org) + ' / ' + esc(w.context) + '</div>' +
      '<h1 class="rv instant">' + esc(w.title) + '</h1>' +
      '<dl class="spec rv" style="--i:1">' +
        '<div><dt>role</dt><dd>' + esc(w.role) + '</dd></div>' +
        '<div><dt>period</dt><dd>' + esc(w.when) + '</dd></div>' +
        '<div><dt>location</dt><dd>' + esc(w.where) + '</dd></div>' +
        '<div><dt>team</dt><dd>' + esc(w.team) + '</dd></div>' +
      '</dl>' +
    '</div>' + (picture ? picture(slug) : '') +
    '<section class="case-overview" aria-label="Case study at a glance">' + caseSummary(w) + caseDepth(w) + '</section>' +

    '<section>' +
      '<p class="lede rv">' + esc(w.overview) + '</p>' +
      (liveSite
        ? '<a class="visit rv" href="' + liveSite.url + '" target="_blank" rel="noreferrer">' +
          brandMark(liveSite, 24) + 'Visit ' + esc(liveSite.name) +
          '<span class="sr-only"> (opens in a new tab)</span></a>'
        : "") +
    '</section>' +

    '<section>' +
      '<div data-par="0.05"><div class="qa">' +
        '<div class="rv" style="--i:0"><h3>The problem</h3><p>' + esc(w.problem) + '</p></div>' +
        '<div class="rv" style="--i:1"><h3>Why it mattered</h3><p>' + esc(w.why) + '</p></div>' +
        '<div class="rv" style="--i:2"><h3>Who it was for</h3><p>' + esc(w.users) + '</p></div>' +
      '</div></div>' +
    '</section>' +

    '<section>' +
      secHead("build", "What I built", "Open any one for the detail underneath.") +
      '<div data-par="0.04">' + inits + '</div>' +
    '</section>' +

    '<section>' +
      secHead("outcome", "What it moved, in numbers") +
      '<div data-par="0.06"><div class="readouts">' + metrics + '</div></div>' +
    '</section>' +
    (w.slug === "chat360"
      ? '<section><details class="optional-demo"><summary>Explore the Voice AI latency model</summary><div>' +
        '<p class="panel-note">Optional interactive example. The stage split is illustrative; the 50% end-to-end reduction is the reported result.</p>' +
        labMarkup() + '</div></details></section>' : "") +

    '<section>' +
      '<div data-par="0.05"><div class="learn">' +
        '<div class="rv rv-l"><h3>Hard calls</h3><ul>' + challenges + '</ul></div>' +
        '<div class="rv rv-r"><h3>What I took from it</h3><ul>' + learnings + '</ul></div>' +
      '</div>' +
      '<div style="margin-top:34px" class="rv"><div class="chain">' + chain + '</div></div></div>' +
    '</section>' +

    '<section>' +
      secHead("next", "Keep reading") +
      '<div data-par="0.04"><div class="rel rv">' + rel + '</div></div>' +
      '<div class="hero-acts"><a class="hero-act primary" href="#/contact">Contact me about a product role</a>' +
      '<a class="hero-act" href="#/work">All work</a></div>' +
    '</section>';
}
