import { JOURNEY, roleSlug } from "../content/career.mjs";
import { WORK } from "../content/work.mjs";
import { EXPERIMENTS } from "../content/lab.mjs";

/* The key map: every part of the site as a key. It drives all of the
   keyboard: the 3D keys, the scroll stops, the visitor's own keys, and the
   flat keyboard of buttons that stands in for the 3D one (screen readers,
   reduced motion, no WebGL). Data only; nothing here touches the page. */
function pic(name) { return "images/icons/" + name + ".svg"; }

/* Every key that holds part of the site, where the owner drew it. kind: role
   (a company), project, story (the screen at the top right), nav (the number
   pad) and action. act is what pressing it does: a page (#/...), the film, the
   Ask bar, back to the top, or LinkedIn. The career runs along the number row,
   oldest first; the projects sit on the arrow keys, which still move along the
   board when pressed on a real keyboard; the space bar asks and Enter
   connects. Each shows the company's logo, or one of the filled icons in
   assets/images/icons/. glow: the two main jobs light up in their company's
   colour. */
export var KEYS = [
  { id: "story", code: "VolumeRoller", kind: "story", pic: pic("mic"), title: "Hear my story", sub: "A five-minute film, captioned", text: "My path so far, told in the first person.", go: "Hear my story", act: "film" },
  { id: "fest", code: "Digit1", kind: "role", org: "College Fest", mark: "FEST", year: "2018" },
  { id: "aiesec", code: "Digit2", kind: "role", org: "AIESEC", logo: "images/logos/aiesec.svg", year: "2020" },
  { id: "yapita", code: "Digit3", kind: "role", org: "Yapita Health", logo: "images/logos/yapita-word.svg", year: "2023" },
  { id: "cordelia", code: "Digit4", kind: "role", org: "Cordelia Cruises", logo: "images/logos/cordelia-mark.svg", year: "2023", glow: "#d1527d" },
  { id: "chat360", code: "Digit5", kind: "role", org: "Chat360", logo: "images/logos/chat360-mark.svg", year: "2025", glow: "#2f86f0" },
  { id: "nosh", code: "Digit6", kind: "role", org: "Nosh House Cafe", logo: "images/logos/nosh-house-mark.svg", tile: true, year: "2025" },
  { id: "ef", code: "Digit7", kind: "role", org: "Events Fusion", mark: "EF", year: "2025" },
  { id: "mu", code: "Digit8", kind: "role", org: "Masters' Union", logo: "images/logos/masters-union-mark.svg", dark: true, year: "2026" },
  { id: "p1", code: "ArrowUp", kind: "project", project: 0, logo: "images/logos/tragenie.webp" },
  { id: "p2", code: "ArrowLeft", kind: "project", project: 1, logo: "images/logos/blankstore.webp", tile: true },
  { id: "p3", code: "ArrowDown", kind: "project", pic: pic("box"), project: 2 },
  { id: "p4", code: "ArrowRight", kind: "project", pic: pic("team"), project: 3 },
  { id: "about", code: "Numpad7", kind: "nav", pic: pic("person"), label: "About", title: "About me", sub: "Different experiences. A wider way of thinking.", go: "Open About", act: "#/about" },
  { id: "experience", code: "Numpad8", kind: "nav", pic: pic("briefcase"), label: "Roles", title: "Experience", sub: "From design to AI products and business ownership.", text: "Roles and responsibilities, from sponsorship head at a college fest to owning a P&L.", go: "See every role", act: "#/experience" },
  { id: "work", code: "Numpad9", kind: "nav", pic: pic("trophy"), label: "Work", title: "Selected work", sub: "Real decisions and outcomes.", text: "Enterprise Voice AI, digital customer experiences and end-to-end business ownership.", go: "View selected work", act: "#/work" },
  { id: "lab", code: "Numpad4", kind: "nav", pic: pic("lab"), label: "Lab", title: "The lab", sub: "Things I built because I wanted to know if they'd work", text: "Self-directed work, separate from client projects.", go: "Open the lab", act: "#/lab" },
  { id: "thinking", code: "Numpad5", kind: "nav", pic: pic("lightbulb"), label: "Method", title: "How I work through a problem", sub: "Thinking", text: "Seven stages, from discovery to measurement.", go: "See the method", act: "#/thinking" },
  { id: "beyond", code: "Numpad6", kind: "nav", pic: pic("planet"), label: "Beyond", title: "Beyond", sub: "What I do when nobody is paying me to", text: "The Himalayas, the abacus, and everything nobody paid me to do.", go: "Look around", act: "#/beyond" },
  { id: "trip", code: "Numpad1", kind: "nav", pic: pic("pin"), label: "Trip", title: "What I've been up to", sub: "Lately", text: "One trip, stop by stop: how each stretch went, and what it changed in how I work.", go: "Follow the trip", act: "#/trip" },
  { id: "youtube", code: "Numpad2", kind: "nav", pic: pic("video"), label: "Video", title: "My story, in five minutes", sub: "Watch on YouTube", text: "An animated short on how I got here: the work, the teams, and the trip in between.", go: "Watch it", act: "#/youtube" },
  { id: "storypage", code: "Numpad3", kind: "nav", pic: pic("book"), label: "Story", title: "The way I think came before the job title", sub: "Story", text: "How I think, why I travel alone, and what either has to do with building product.", go: "Read the story", act: "#/story" },
  { id: "contact", code: "NumpadDecimal", kind: "nav", pic: pic("mail"), label: "Contact", title: "Let's talk", sub: "Contact", text: "Open to AI and product management roles.", go: "Get in touch", act: "#/contact" },
  { id: "connect", code: "NumpadEnter", kind: "nav", pic: pic("call"), label: "Let's connect", title: "Let's connect", sub: "Email, phone or LinkedIn", text: "Open to AI and product management roles.", go: "Let's connect", act: "#/contact" },
  { id: "top", code: "Escape", kind: "action", pic: pic("home"), label: "Top", title: "Back to the desk", sub: "The start", text: "Back to where the page began.", go: "Back to the top", act: "top" },
  { id: "ask", code: "Space", kind: "action", pic: pic("assistant"), label: "Ask about my work", title: "Ask this portfolio", sub: "Answers come from this site", text: "Type a question in the bar at the bottom.", go: "Ask a question", act: "ask" },
  { id: "enter", code: "Enter", kind: "action", pic: pic("call"), like: "connect" },
  { id: "linkedin", code: "ControlLeft", kind: "action", pic: pic("linkedin"), label: "LinkedIn", title: "LinkedIn", sub: "linkedin.com/in/avinashdevg", text: "My profile, in a new tab.", go: "Open LinkedIn", act: "linkedin" },
  { id: "rate", code: "AltLeft", kind: "action", pic: pic("star"), label: "Rate", title: "Rate this portfolio", sub: "Rev a motorbike", text: "Hold the throttle: a little is 1, a lot is 5.", go: "Take the ride", act: "#/rate" }
];

/* the scroll stops, in the order the site reads: the strongest work first,
   then what he built himself, then who he is, and the early roles last. Where
   two keys do the same thing (Let's connect) the stop is the one the order
   needs. The résumé is not on the keyboard: it has its own button beside the
   Ask bar */
export var ORDER = ["chat360", "nosh", "cordelia", "p1", "p2", "p3", "p4", "about", "story", "mu", "thinking", "lab", "beyond", "trip",
  "ef", "yapita", "aiesec", "fest", "connect"];

var byId = {}, byCode = {};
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
  // a key that opens the same page as another (Enter and Numpad Enter) takes its copy from it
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
  if (/^Numpad\d$/.test(c)) return c.slice(6);
  if (/^Digit/.test(c)) return c.slice(5);
  return { VolumeRoller: "LED", ArrowUp: "▲", ArrowLeft: "◀", ArrowDown: "▼", ArrowRight: "▶", NumpadDecimal: ".", NumpadEnter: "Enter", Escape: "Esc", ControlLeft: "Ctrl", AltLeft: "Alt" }[c] || c;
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
