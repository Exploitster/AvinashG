/* The story as the film's tools read it, on stdout:
     node film/scripts/export-story.mjs > story.json */
import { STORY } from "../../design/content/story.mjs";

console.log(JSON.stringify(STORY.map((c) => ({
  id: c.id, title: c.title || "", head: c.head || "", sub: c.sub || "", org: c.org || "", when: c.when || "",
  lines: c.lines.map((l) => (typeof l === "string" ? { t: l, m: "" } : { t: l.t, m: l.m || "" })),
}))));
