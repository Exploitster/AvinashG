/* Facts about the site that the build and the QA scripts need, read from the
 * source rather than copied, so they cannot fall out of step with it. */
const fs = require("node:fs");
const path = require("node:path");

const SOURCE = path.resolve(__dirname, "../../design/avinash-console.html");

function resumeUrl(html) {
  const match = (html || fs.readFileSync(SOURCE, "utf8")).match(/var RESUME_URL = "([^"]+)";/);
  if (!match) throw new Error("design/avinash-console.html no longer defines RESUME_URL in the loader script");
  return match[1];
}

// story mode's film: its length, chapter starts and version, written by
// scripts/render-story-film.cjs
const STORY_FILM_RE = /var STORY_FILM = (\{[^\n]*\});/;
function storyFilm(html) {
  const match = (html || fs.readFileSync(SOURCE, "utf8")).match(STORY_FILM_RE);
  if (!match) throw new Error("design/avinash-console.html no longer defines STORY_FILM");
  return JSON.parse(match[1]);
}

module.exports = { SOURCE, resumeUrl, RESUME_URL: resumeUrl(), STORY_FILM_RE, storyFilm };
