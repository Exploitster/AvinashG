import { JOURNEY, roleSlug } from "../content/career.mjs";
import { WORK } from "../content/work.mjs";
import { EXPERIMENTS } from "../content/lab.mjs";

/* The key map: every part of the site as a key. It drives all of the
   keyboard: the 3D keys, the scroll stops, the visitor's own keys, and the
   flat keyboard of buttons that stands in for the 3D one (screen readers,
   reduced motion, no WebGL). Data only; nothing here touches the page. */
export var ICONS = {
  play: "M8 5v14l11-7z",
  yt: "M3 6h18v12H3zM10 9.5l4.5 2.5-4.5 2.5z",
  case: "M3 8h18v11H3zM8 8V5h8v3",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6",
  bolt: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
  team: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  flask: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
  peak: "M3 20l6-10 4 6 3-4 5 8z",
  route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a3 3 0 0 1 3-3h7M18 9v6a3 3 0 0 1-3 3H8",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  top: "M12 19V5M5 12l7-7 7 7",
  linkedin: "M4 9h4v11H4zM6 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h4v2c.6-1.2 2-2.2 3.6-2.2 2.6 0 3.4 1.7 3.4 4.2V20h-4v-6c0-1.2-.4-2-1.6-2s-1.4.9-1.4 2v6h-4z",
  bike: "M5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 15l4-7h5l5 7M9 8l3 7h2M13 5h3",
  voice: "M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"
};

/* Every key that holds part of the site. kind: role (a company, on the
   letter that suits it), project (F1-F4), story (the volume roller), nav
   (the number pad) and action (the left side). act is what pressing it
   does: a page (#/...), the film, the Ask bar, back to the top, or LinkedIn.
   The career runs oldest first: F for the fest, A for AIESEC, Y for
   Yapita, C for Cordelia, V for Chat360's voice AI, N for Nosh House, E for
   Events Fusion, M for Masters' Union. */
export var KEYS = [
  { id: "story", code: "VolumeRoller", kind: "story", icon: "voice", title: "Hear my story", sub: "A five-minute film, captioned", text: "My path so far, told in the first person.", go: "Hear my story", act: "film" },
  { id: "fest", code: "KeyF", kind: "role", org: "College Fest", mark: "FEST", year: "2018" },
  { id: "aiesec", code: "KeyA", kind: "role", org: "AIESEC", logo: "images/logos/aiesec.svg", year: "2020" },
  { id: "yapita", code: "KeyY", kind: "role", org: "Yapita Health", logo: "images/logos/yapita-word.svg", year: "2023" },
  { id: "cordelia", code: "KeyC", kind: "role", org: "Cordelia Cruises", logo: "images/logos/cordelia-mark.svg", year: "2023" },
  { id: "chat360", code: "KeyV", kind: "role", org: "Chat360", logo: "images/logos/chat360-mark.svg", year: "2025" },
  { id: "nosh", code: "KeyN", kind: "role", org: "Nosh House Cafe", logo: "images/logos/nosh-house-mark.svg", tile: true, year: "2025" },
  { id: "ef", code: "KeyE", kind: "role", org: "Events Fusion", mark: "EF", year: "2025" },
  { id: "mu", code: "KeyM", kind: "role", org: "Masters' Union", logo: "images/logos/masters-union-mark.svg", dark: true, year: "2026" },
  { id: "p1", code: "F1", kind: "project", project: 0, logo: "images/logos/tragenie.webp" },
  { id: "p2", code: "F2", kind: "project", project: 1, logo: "images/logos/blankstore.webp", tile: true },
  { id: "p3", code: "F3", kind: "project", project: 2, icon: "bolt" },
  { id: "p4", code: "F4", kind: "project", project: 3, icon: "team" },
  { id: "about", code: "Numpad7", kind: "nav", icon: "user", label: "About", title: "About me", sub: "Different experiences. A wider way of thinking.", go: "Open About", act: "#/about" },
  { id: "experience", code: "Numpad8", kind: "nav", icon: "case", label: "Roles", title: "Experience", sub: "From design to AI products and business ownership.", text: "Roles and responsibilities, from sponsorship head at a college fest to owning a P&L.", go: "See every role", act: "#/experience" },
  { id: "work", code: "Numpad9", kind: "nav", icon: "grid", label: "Work", title: "Selected work", sub: "Real decisions and outcomes.", text: "Enterprise Voice AI, digital customer experiences and end-to-end business ownership.", go: "View selected work", act: "#/work" },
  { id: "lab", code: "Numpad4", kind: "nav", icon: "flask", label: "Lab", title: "The lab", sub: "Things I built because I wanted to know if they'd work", text: "Self-directed work, separate from client projects.", go: "Open the lab", act: "#/lab" },
  { id: "thinking", code: "Numpad5", kind: "nav", icon: "bulb", label: "Method", title: "How I work through a problem", sub: "Thinking", text: "Seven stages, from discovery to measurement.", go: "See the method", act: "#/thinking" },
  { id: "beyond", code: "Numpad6", kind: "nav", icon: "peak", label: "Beyond", title: "Beyond", sub: "What I do when nobody is paying me to", text: "The Himalayas, the abacus, and everything nobody paid me to do.", go: "Look around", act: "#/beyond" },
  { id: "trip", code: "Numpad1", kind: "nav", icon: "route", label: "Trip", title: "What I've been up to", sub: "Lately", text: "One trip, stop by stop: how each stretch went, and what it changed in how I work.", go: "Follow the trip", act: "#/trip" },
  { id: "youtube", code: "Numpad2", kind: "nav", icon: "yt", label: "Video", title: "My story, in five minutes", sub: "Watch on YouTube", text: "An animated short on how I got here: the work, the teams, and the trip in between.", go: "Watch it", act: "#/youtube" },
  { id: "storypage", code: "Numpad3", kind: "nav", icon: "book", label: "Story", title: "The way I think came before the job title", sub: "Story", text: "How I think, why I travel alone, and what either has to do with building product.", go: "Read the story", act: "#/story" },
  { id: "contact", code: "NumpadDecimal", kind: "nav", icon: "mail", label: "Contact", title: "Let's talk", sub: "Contact", text: "Open to AI and product management roles.", go: "Get in touch", act: "#/contact" },
  { id: "connect", code: "NumpadEnter", kind: "nav", icon: "arrow", label: "Let's connect", title: "Let's connect", sub: "Email, phone or LinkedIn", text: "Open to AI and product management roles.", go: "Let's connect", act: "#/contact" },
  { id: "top", code: "Escape", kind: "action", icon: "top", label: "Top", title: "Back to the desk", sub: "The start", text: "Back to where the page began.", go: "Back to the top", act: "top" },
  { id: "ask", code: "Tab", kind: "action", icon: "spark", label: "Ask", title: "Ask this portfolio", sub: "Answers come from this site", text: "Type a question in the bar at the bottom.", go: "Ask a question", act: "ask" },
  { id: "shift", code: "ShiftLeft", kind: "action", like: "connect" },
  { id: "linkedin", code: "ControlLeft", kind: "action", icon: "linkedin", label: "LinkedIn", title: "LinkedIn", sub: "linkedin.com/in/avinashdevg", text: "My profile, in a new tab.", go: "Open LinkedIn", act: "linkedin" },
  { id: "rate", code: "AltLeft", kind: "action", icon: "bike", label: "Rate", title: "Rate this portfolio", sub: "Rev a motorbike", text: "Hold the throttle: a little is 1, a lot is 5.", go: "Take the ride", act: "#/rate" }
];

/* the scroll stops, in the order the site reads; where two keys do the
   same thing (Let's connect) the stop is the one the order needs. The
   résumé is not on the keyboard: it has its own button beside the Ask bar */
export var ORDER = ["about", "story", "fest", "aiesec", "yapita", "cordelia", "chat360", "nosh", "ef", "mu",
  "p1", "p2", "p3", "p4", "lab", "beyond", "trip", "thinking", "connect"];
/* a page may read the board in another order: before the stage starts, and
   with the same keys, so every one is still a stop */
export function setOrder(ids) { ORDER = ids; }

var byId = {}, byCode = {};
/* ... and put the keys in other places, or give them other pictures (pic, in
   place of an icon): changes by key id, before anything is drawn */
export function setBoard(changes) {
  for (var id in changes) Object.assign(byId[id], changes[id]);
  byCode = {};
  KEYS.forEach(function (k) { byCode[k.code] = k; });
}
export function keyById(id) { return byId[id] || null; }
export function keyByCode(code) { return byCode[code] || null; }

function workAt(org) {
  for (var i = 0; i < WORK.length; i++) if (WORK[i].org === org) return WORK[i];
  return null;
}
function journeyAt(org) {
  for (var i = 0; i < JOURNEY.length; i++) {
    for (var j = 0; j < JOURNEY[i].entries.length; j++) {
      if (JOURNEY[i].entries[j].org === org) return JOURNEY[i].entries[j];
    }
  }
  return null;
}
KEYS.forEach(function (k) {
  // a key that opens the same page as another (Shift and Numpad Enter) takes its copy from it
  var src = k.like && byId[k.like];
  if (src) for (var f in src) if (!(f in k)) k[f] = src[f];
  // roles open their case study when there is one, else a page of their own
  if (k.kind === "role") { var w = workAt(k.org); k.act = w ? "#/work/" + w.slug : k.id === "mu" ? "#/masters-union" : "#/role/" + roleSlug(k.org); }
  if (k.kind === "project") k.act = "#/lab/" + k.project;
  byId[k.id] = k; byCode[k.code] = k;
});

/* the key a page belongs to: the one it was opened with, if that opens it,
   else the first that does. Pages with no key of their own say what they are */
export function keyOfPage(route, openedWith) {
  var last = byId[openedWith];
  if (last && last.act === route) return last;
  for (var i = 0; i < KEYS.length; i++) if (KEYS[i].act === route) return KEYS[i];
  if (/^#\/work\//.test(route)) return byId.work;
  if (/^#\/lab/.test(route)) return byId.lab;
  return null;
}

// the jobs alone: Masters' Union is study, not a role
export var JOB_IDS = KEYS.filter(function (k) { return k.kind === "role" && k.id !== "mu"; }).map(function (k) { return k.id; });

export function keyName(k) {
  if (k.kind === "role") return k.org === "Masters' Union" ? "Masters’ Union" : k.org;
  if (k.kind === "project") return EXPERIMENTS[k.project].title;
  return k.title;
}
/* the key a visitor presses for it, as it is printed */
export function keyCap(k) {
  var c = k.code;
  if (/^Key/.test(c)) return c.slice(3);
  if (/^Numpad\d$/.test(c)) return c.slice(6);
  if (/^Digit/.test(c)) return c.slice(5);
  return { VolumeRoller: "LED", ArrowUp: "▲", ArrowLeft: "◀", ArrowDown: "▼", ArrowRight: "▶", NumpadDecimal: ".", NumpadEnter: "Enter", Escape: "Esc", Tab: "Tab", ShiftLeft: "Shift", ControlLeft: "Ctrl", AltLeft: "Alt" }[c] || c;
}
/* does the visitor's own key open it? The arrow keys move along the board */
export function pressable(k) { return !/^Arrow/.test(k.code); }
/* a role as its key tells it, from the career page and the case study */
export function roleInfo(k) {
  var j = journeyAt(k.org), w = workAt(k.org);
  var meta = j ? j.meta.split(" / ") : [w ? w.when : "", w ? w.where : ""];
  return {
    role: j ? j.role : (w ? w.role : ""),
    when: meta[0], where: meta[1] || "",
    points: j ? j.points : (w ? [w.line] : []),
    work: w,
    go: w ? "Open the case study" : k.id === "mu" ? "See what I am building" : "Read about this role"
  };
}
