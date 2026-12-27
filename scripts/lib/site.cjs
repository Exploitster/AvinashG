/* Facts about the site that the QA scripts need, read from the site's own
 * content rather than copied, so they cannot fall out of step with it. */
const { resumeUrl, storyFilm } = require("../../design/content/facts.json");

/* The published pages, relative to the site's root. The start page is the
   keyboard; NORMAL is the normal version; DESK is the normal version with its
   older opening, the loader and the zoom into a drawn desk. NEW and NEW_READ
   are the redesign: its keyboard and its quick read. */
const PAGES = { KEYBOARD: "", NORMAL: "normal.html", DESK: "desk.html", NEW: "new.html", NEW_READ: "new-read.html" };

/* the page's own programs, which a check that blocks libraries must let through */
const isLibrary = url => /\/vendor\/(gsap|ScrollTrigger)/.test(url.pathname);

module.exports = { PAGES, RESUME_URL: resumeUrl, STORY_FILM: storyFilm, isLibrary };
