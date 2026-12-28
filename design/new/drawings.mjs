import { esc } from "../core/dom.mjs";

/* Simple pictures of the work, for the redesign. Each is drawn only from what
   the case study or project already says; none is a screenshot, and the
   caption says so. Built from HTML, so the words stay readable on a phone,
   with small drawn objects in the page's own colours. */

/* the objects, on a 64 by 64 board: .f is a surface, .a the accent */
var ART = {
  person: '<circle class="f" cx="32" cy="22" r="10"/><path class="f" d="M12 54c1-12 9-18 20-18s19 6 20 18z"/>',
  phone: '<rect class="f" x="19" y="7" width="26" height="50" rx="6"/><path d="M28 50h8"/><rect class="a" x="24" y="15" width="16" height="9" rx="2"/><path d="M24 31h16M24 37h11"/>',
  exchange: '<rect class="f" x="9" y="14" width="46" height="36" rx="6"/><circle cx="21" cy="26" r="3"/><circle cx="32" cy="26" r="3"/><circle cx="43" cy="26" r="3"/><circle cx="21" cy="39" r="3"/><circle class="a" cx="32" cy="39" r="3"/><circle cx="43" cy="39" r="3"/>',
  hear: '<rect class="f" x="24" y="8" width="16" height="28" rx="8"/><path d="M16 28c0 10 7 16 16 16s16-6 16-16M32 44v12M23 56h18"/><path class="s" d="M28 18h8M28 24h8"/>',
  model: '<rect class="f" x="15" y="15" width="34" height="34" rx="7"/><rect class="a" x="25" y="25" width="14" height="14" rx="3"/><path d="M24 15V7M40 15V7M24 57v-8M40 57v-8M15 24H7M15 40H7M57 24h-8M57 40h-8"/>',
  speak: '<path class="f" d="M9 25h11l14-11v36L20 39H9z"/><path class="s" d="M42 24c4 4 4 12 0 16M49 18c8 8 8 20 0 28"/>',
  smile: '<circle class="f" cx="32" cy="32" r="22"/><path d="M24 26v3M40 26v3"/><path class="s" d="M22 38c5 7 15 7 20 0"/>',
  chat: '<path class="f" d="M9 13h46v30H29L17 54V43H9z"/><path d="M19 24h26M19 32h16"/>',
  sms: '<rect class="f" x="8" y="16" width="48" height="32" rx="6"/><path d="M8 21l24 16 24-16"/>',
  hub: '<rect class="f" x="10" y="9" width="44" height="46" rx="6"/><path class="a" d="M18 17h28v11H18z"/><path d="M18 36h28M18 44h18"/>',
  web: '<rect class="f" x="7" y="12" width="50" height="40" rx="6"/><path d="M7 23h50"/><path class="a" d="M14 30h18v14H14z"/><path d="M39 32h11M39 39h8"/>',
  megaphone: '<path class="f" d="M10 26v13h9l25 13V13L19 26z"/><path d="M20 39l4 14h7l-4-11"/><path class="s" d="M51 25c4 4 4 11 0 15"/>',
  ticket: '<path class="f" d="M8 17h48v10a6 6 0 0 0 0 11v10H8V38a6 6 0 0 0 0-11z"/><path d="M38 17v31" stroke-dasharray="4 4"/><path d="M17 28h13M17 36h9"/>',
  ship: '<path class="f" d="M7 38h50l-7 15H14z"/><path class="f" d="M16 38V26h28l6 12"/><path d="M26 26V14h9v12"/><circle class="a" cx="24" cy="32" r="2"/><circle class="a" cx="33" cy="32" r="2"/>',
  qr: '<rect class="f" x="9" y="9" width="46" height="46" rx="6"/><rect x="17" y="17" width="11" height="11"/><rect x="36" y="17" width="11" height="11"/><rect x="17" y="36" width="11" height="11"/><path class="a" d="M36 36h5v5h-5zM43 43h5v5h-5z"/>',
  card: '<rect class="f" x="7" y="15" width="50" height="34" rx="6"/><path class="a" d="M7 23h50v7H7z"/><path d="M15 40h12"/>',
  cup: '<path class="f" d="M12 25h32v14c0 9-6 15-16 15s-16-6-16-15z"/><path d="M44 29h5a6 6 0 0 1 0 13h-6"/><path class="s" d="M22 18c-3-4 3-6 0-10M33 18c-3-4 3-6 0-10"/>',
  again: '<path class="f" d="M32 10a22 22 0 1 0 0 44 22 22 0 0 0 0-44z"/><path class="s" d="M43 32a11 11 0 1 1-4-8.500M39 16v8h-8"/>',
  search: '<circle class="f" cx="27" cy="27" r="17"/><path d="M40 40l14 14"/><path class="s" d="M19 27a8 8 0 0 1 8-8"/>',
  path: '<circle class="f" cx="14" cy="48" r="6"/><circle class="a" cx="50" cy="16" r="6"/><path d="M20 48h13a8 8 0 0 0 0-16h-2a8 8 0 0 1 0-16h13" stroke-dasharray="5 5"/>',
  sketch: '<rect class="f" x="10" y="8" width="36" height="48" rx="5"/><path d="M17 18h22v12H17zM17 38h14M17 45h9"/><path class="a" d="M38 46l15-17 5 5-15 17-7 2z"/>',
  check: '<rect class="f" x="10" y="10" width="44" height="44" rx="8"/><path class="s" d="M20 33l8 8 16-18"/>',
  slide: '<rect class="f" x="7" y="12" width="50" height="33" rx="5"/><path class="a" d="M14 19h19v7H14z"/><path d="M14 33h28M14 38h18M32 45v9M23 54h18"/>',
  photo: '<rect class="f" x="7" y="16" width="50" height="37" rx="6"/><path d="M22 16l4-6h12l4 6"/><circle class="a" cx="32" cy="34" r="9"/>',
  size: '<path class="f" d="M32 9l21 11v23L32 55 11 43V20z"/><path d="M11 20l21 12 21-12M32 32v23"/><path class="s" d="M32 32L11 20"/>',
  weight: '<path class="f" d="M16 24h32l7 31H9z"/><path d="M24 24a8 8 0 1 1 16 0"/><path class="s" d="M32 45l5-9"/>',
  truck: '<path class="f" d="M5 18h32v28H5z"/><path class="f" d="M37 27h12l9 10v9H37z"/><circle class="a" cx="17" cy="48" r="5"/><circle class="a" cx="46" cy="48" r="5"/>',
  tag: '<path class="f" d="M9 9h22l25 25-22 22L9 31z"/><circle class="a" cx="21" cy="21" r="4"/>',
  shelf: '<path class="f" d="M8 10h48v44H8z"/><path d="M8 25h48M8 40h48"/><path class="a" d="M14 15h8v10h-8zM40 30h8v10h-8z"/><path d="M28 17h7v8h-7zM18 32h9v8h-9z"/>',
  cart: '<path class="f" d="M14 18h42l-6 23H20z"/><path d="M6 10h6l8 31"/><circle class="a" cx="25" cy="51" r="4"/><circle class="a" cx="45" cy="51" r="4"/>',
  star: '<path class="f" d="M32 8l7 16 17 2-13 11 4 17-15-9-15 9 4-17L8 26l17-2z"/><path class="s" d="M32 20v13h8"/>',
  pin: '<path class="f" d="M32 57S13 38 13 26a19 19 0 0 1 38 0c0 12-19 31-19 31z"/><circle class="a" cx="32" cy="26" r="7"/>',
  report: '<path class="f" d="M12 7h28l12 12v38H12z"/><path d="M40 7v12h12"/><path class="s" d="M20 47V36M30 47V28M40 47V33"/>',
  question: '<circle class="f" cx="32" cy="32" r="23"/><path class="s" d="M25 26c0-10 15-9 14 0-1 6-7 5-7 12"/><path d="M32 46v1"/>'
};
function art(name) { return '<svg class="d-art" viewBox="0 0 64 64" aria-hidden="true">' + ART[name] + '</svg>'; }

/* steps in a row, one after another; on a phone they run down the page */
function flow(steps, loop) {
  return '<ol class="d-flow' + (loop ? " d-loop" : "") + '" style="--n:' + steps.length + '">' + steps.map(function (s) {
    return '<li' + (s[3] ? ' class="is-key"' : '') + '>' + art(s[0]) + '<b>' + esc(s[1]) + '</b>' + (s[2] ? '<span>' + esc(s[2]) + '</span>' : '') + '</li>';
  }).join("") + '</ol>' + (loop ? '<p class="d-back">' + esc(loop) + '</p>' : '');
}
/* one thing feeding several, or several feeding one */
function fan(from, to) {
  var side = function (list, cls) { return '<ul class="' + cls + '">' + list.map(function (s) { return '<li>' + art(s[0]) + '<b>' + esc(s[1]) + '</b></li>'; }).join("") + '</ul>'; };
  return '<div class="d-fan">' + side(from, from.length > 1 ? "d-many" : "d-one") + '<i class="d-link" aria-hidden="true"></i>' + side(to, to.length > 1 ? "d-many" : "d-one") + '</div>';
}
function dots(total, lit, text) {
  var out = "";
  for (var i = 0; i < total; i++) out += '<i' + (i < lit ? ' class="on"' : '') + '></i>';
  return '<div class="d-dots" style="--c:' + (total > 20 ? 20 : total) + '" aria-hidden="true">' + out + '</div><p class="d-note">' + esc(text) + '</p>';
}
function bars(rows, text) {
  return '<dl class="d-bars">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd><i style="width:' + r[1] + '%"' + (r[2] ? ' class="on"' : '') + '></i></dd></div>'; }).join("") + '</dl><p class="d-note">' + esc(text) + '</p>';
}
function part(title, body) { return '<div class="d-part"><h3>' + esc(title) + '</h3>' + body + '</div>'; }
function months(n, text) {
  var out = "";
  for (var i = 1; i <= n; i++) out += '<li' + (i === n ? ' class="on"' : '') + '>' + i + '</li>';
  return '<ol class="d-months">' + out + '</ol><p class="d-note">' + esc(text) + '</p>';
}

var CASES = {
  "chat360": function () {
    return part("One phone call, stage by stage", flow([["person", "Caller speaks"], ["exchange", "Telephony"], ["hear", "Speech to text"], ["model", "The model"], ["speak", "Text to speech"], ["smile", "Caller hears"]])) +
      part("The pause before the answer", bars([["Before", 100], ["After", 50, true]], "End-to-end response time, cut by half. The bars compare the two; they are not milliseconds.")) +
      part("One flow, five channels", fan([["hub", "One flow"]], [["phone", "Voice"], ["chat", "WhatsApp"], ["sms", "SMS"], ["web", "Email"], ["megaphone", "RCS"]]));
  },
  "cordelia-cruises": function () {
    return part("The guest’s trip, in one app", flow([["search", "Discover"], ["ticket", "Book"], ["phone", "Manage"], ["ship", "Sail"]])) +
      part("Publish once, appear everywhere", fan([["hub", "One CMS"]], [["phone", "App"], ["web", "Web"], ["megaphone", "Marketing"]])) +
      part("Support, after Voice AI", dots(10, 2, "Voice AI cut support tickets by 20%: two in every ten."));
  },
  "nosh-house": function () {
    return part("The loop that brings people back", flow([["person", "Walk in"], ["qr", "Order by QR"], ["card", "Pay"], ["cup", "Eat"], ["again", "Loyalty on WhatsApp"]], "and back to the start")) +
      part("Nine months to break-even", months(9, "Month nine: the cafe covers its own running costs."));
  },
  "yapita-health": function () {
    return part("From an idea to something tested", flow([["search", "Research"], ["path", "Journeys"], ["sketch", "Prototype"], ["check", "Test"], ["chat", "First version"]])) +
      part("What the chatbot took on", dots(100, 7, "Seven of every hundred patient questions were resolved by the chatbot."));
  },
  "events-fusion": function () {
    return part("One story, shaped for each industry", fan([["report", "Core story"]], [["slide", "Pitch"], ["slide", "Pitch"], ["slide", "Pitch"], ["slide", "Pitch"]])) +
      part("What happens to a deck", flow([["person", "The buyer’s criteria"], ["slide", "The deck"], ["sms", "The follow-up"]]));
  }
};
var PROJECTS = {
  "Tragenie - travel discovery": function () { return fan([["photo", "Instagram"], ["chat", "Reddit"], ["star", "Google Reviews"]], [["pin", "One place to go"]]); },
  "BlankStore - dropshipping storefront": function () { return flow([["tag", "Brand"], ["shelf", "Catalogue"], ["cart", "Checkout"], ["truck", "Fulfilment"]]); },
  "Courier AI": function () { return flow([["photo", "One photo"], ["size", "Size"], ["weight", "Weight"], ["truck", "Which shipping"]]); },
  "Workforce intelligence (HR Workflow)": function () { return fan([["check", "ClickUp"], ["web", "Google Sheets"]], [["shelf", "Who can cover what"]]); },
  "Market research agent": function () { return flow([["question", "A market question"], ["model", "The agent"], ["report", "Findings"]]); },
  "This portfolio": function () { return '<img class="d-photo" src="images/keys/chat360.webp" alt="Lit keys on this site’s 3D keyboard" width="1200" height="900" loading="lazy" decoding="async">'; }
};
function figure(body, name, note) { return '<figure class="drawing" aria-label="' + esc(name) + ', as a drawing">' + body + (note ? '<figcaption>' + esc(note) + '</figcaption>' : '') + '</figure>'; }
export function caseDrawing(slug) { return CASES[slug] ? '<section class="draw-sec">' + figure(CASES[slug](), "The work", "Drawn from this case study. These are diagrams, not screenshots.") + '</section>' : ""; }
export function projectDrawing(title) { return PROJECTS[title] ? figure(PROJECTS[title](), title) : ""; }
