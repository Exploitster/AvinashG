import { JOURNEY, roleSlug } from "../content/career.mjs";
import { orgLogo } from "./products.mjs";
import { viewMissing } from "./missing.mjs";
import { esc } from "../core/dom.mjs";

/* One early role on its own, for the keys that have no case study to open. */
export function viewRole(slug) {
  var found = null;
  JOURNEY.forEach(function (stage) { stage.entries.forEach(function (e) { if (roleSlug(e.org) === slug) found = e; }); });
  if (!found) return viewMissing();
  var meta = found.meta.split(" / ");
  return '<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/experience">Experience</a><span aria-hidden="true">/</span><span>' + esc(found.org) + '</span></nav>' +
    '<div class="cs-head">' + orgLogo(found.org, "cs-logo rv instant") + '<h1 class="rv instant">' + esc(found.role) + ', ' + esc(found.org) + '</h1>' +
    '<dl class="spec rv"><div><dt>role</dt><dd>' + esc(found.role) + '</dd></div><div><dt>period</dt><dd>' + esc(meta[0]) + '</dd></div><div><dt>location</dt><dd>' + esc(meta[1] || "") + '</dd></div></dl></div>' +
    '<section><ul class="role-points">' + found.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul>' +
      '<div class="hero-acts"><a class="hero-act" href="#/experience">See every role</a></div></section>';
}
