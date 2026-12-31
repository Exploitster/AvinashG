import { esc } from "../core/dom.mjs";
import { icon } from "./icons.mjs";

/* Simple pictures of the work, for the redesign. Each is drawn only from what
   the case study or project already says; none is a screenshot, and the
   caption says so. Built from HTML, so the words stay readable on a phone,
   with the site's coloured icons for the objects. */

function art(name) { return '<span class="d-art">' + icon(name, 44) + '</span>'; }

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
    return part("One phone call, stage by stage", flow([["person", "Caller speaks"], ["dialpad", "Telephony"], ["mic", "Speech to text"], ["model", "The model"], ["speaker", "Text to speech"], ["smile", "Caller hears"]])) +
      part("The pause before the answer", bars([["Before", 100], ["After", 50, true]], "End-to-end response time, cut by half. The bars compare the two; they are not milliseconds.")) +
      part("One flow, five channels", fan([["flow", "One flow"]], [["phone", "Voice"], ["chat", "WhatsApp"], ["sms", "SMS"], ["mail", "Email"], ["megaphone", "RCS"]]));
  },
  "cordelia-cruises": function () {
    return part("The guest’s trip, in one app", flow([["search", "Discover"], ["ticket", "Book"], ["phone", "Manage"], ["ship", "Sail"]])) +
      part("Publish once, appear everywhere", fan([["flow", "One CMS"]], [["phone", "App"], ["web", "Web"], ["megaphone", "Marketing"]])) +
      part("Support, after Voice AI", dots(10, 2, "Voice AI cut support tickets by 20%: two in every ten."));
  },
  "nosh-house": function () {
    return part("The loop that brings people back", flow([["person", "Walk in"], ["qr", "Order by QR"], ["card", "Pay"], ["coffee", "Eat"], ["repeat", "Loyalty on WhatsApp"]], "and back to the start")) +
      part("Nine months to break-even", months(9, "Month nine: the cafe covers its own running costs."));
  },
  "yapita-health": function () {
    return part("From an idea to something tested", flow([["search", "Research"], ["route", "Journeys"], ["design", "Prototype"], ["check", "Test"], ["chat", "First version"]])) +
      part("What the chatbot took on", dots(100, 7, "Seven of every hundred patient questions were resolved by the chatbot."));
  },
  "events-fusion": function () {
    return part("One story, shaped for each industry", fan([["book", "Core story"]], [["slide", "Pitch"], ["slide", "Pitch"], ["slide", "Pitch"], ["slide", "Pitch"]])) +
      part("What happens to a deck", flow([["person", "The buyer’s criteria"], ["slide", "The deck"], ["mail", "The follow-up"]]));
  }
};
var PROJECTS = {
  "Tragenie - travel discovery": function () { return fan([["camera", "Instagram"], ["chat", "Reddit"], ["star", "Google Reviews"]], [["pin", "One place to go"]]); },
  "BlankStore - dropshipping storefront": function () { return flow([["tag", "Brand"], ["store", "Catalogue"], ["cart", "Checkout"], ["truck", "Fulfilment"]]); },
  "Courier AI": function () { return flow([["camera", "One photo"], ["size", "Size"], ["scales", "Weight"], ["truck", "Which shipping"]]); },
  "Workforce intelligence (HR Workflow)": function () { return fan([["check", "ClickUp"], ["table", "Google Sheets"]], [["team", "Who can cover what"]]); },
  "Market research agent": function () { return flow([["question", "A market question"], ["agent", "The agent"], ["report", "Findings"]]); },
  "This portfolio": function () { return fan([["briefcase", "My work"]], [["web", "Quick read"], ["keyboard", "Keyboard"], ["assistant", "Assistant"]]); }
};
function figure(body, name, note) { return '<figure class="drawing" aria-label="' + esc(name) + ', as a drawing">' + body + (note ? '<figcaption>' + esc(note) + '</figcaption>' : '') + '</figure>'; }
export function caseDrawing(slug) { return CASES[slug] ? '<section class="draw-sec">' + figure(CASES[slug](), "The work", "Drawn from this case study. These are diagrams, not screenshots.") + '</section>' : ""; }
export function projectDrawing(title) { return PROJECTS[title] ? figure(PROJECTS[title](), title) : ""; }
