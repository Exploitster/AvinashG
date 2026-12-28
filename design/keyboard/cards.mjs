import { PROFILE } from "../content/profile.mjs";
import { IMPACT, TRACE } from "../content/career.mjs";
import { WORK } from "../content/work.mjs";
import { EXPERIMENTS, PROCESS } from "../content/lab.mjs";
import { BEYOND } from "../content/profile.mjs";
import { RECENT } from "../content/trip.mjs";
import { STORY, STORY_FILM } from "../content/story.mjs";
import { siteById } from "../content/products.mjs";
import { esc } from "../core/dom.mjs";
import { ASK_SUGGESTIONS } from "../features/ask.mjs";
import { ICONS, KEYS, ORDER, JOB_IDS, keyById, keyName, keyCap, pressable, roleInfo } from "./keys.mjs";

/* What each key looks like as HTML: its card over the board, its button on
   the flat keyboard, and the home page that holds them. Everything it says
   is the site's own content. */
export function logoHtml(k, size) {
  if (k.pic) return '<span class="kb-logo kb-pic"><img src="' + k.pic + '" alt="" width="' + size + '" height="' + size + '" decoding="async"></span>';
  if (k.logo) return '<span class="kb-logo' + (k.dark ? " kb-logo-dark" : "") + '"><img src="' + k.logo + '" alt="" width="' + size + '" height="' + size + '" decoding="async"></span>';
  if (k.icon) return '<span class="kb-logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[k.icon] + '"/></svg></span>';
  return '<span class="kb-logo"><b>' + esc(k.mark || "") + '</b></span>';
}
/* the film's chapter, for a role: its title is the hook, its numbers the proof */
var CHAPTER_OF = { fest: "fest", aiesec: "aiesec", yapita: "yapita", cordelia: "cordelia", chat360: "chat360", nosh: "nosh", ef: "fusion", mu: "now" };
function chapterFor(id) {
  var sid = CHAPTER_OF[id];
  for (var i = 0; i < STORY.length; i++) if (STORY[i].id === sid) return STORY[i];
  return null;
}
/* what each key's card says beyond its title: a hook, numbers, a few lines
   and a peek at what the page holds - all from the site's own content */
function capital(t) { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }
function firstSentence(t) { var m = /^(.+?[.?!])(\s|$)/.exec(t || ""); return m ? m[1] : t; }
function cardBody(k) {
  var b = { hook: "", stats: [], pts: [], chips: [], chipsH: "" };
  var top3 = function (a) { return a.slice(0, 3); };
  if (k.kind === "role") {
    var info = roleInfo(k), ch = chapterFor(k.id), w = info.work;
    if (ch) { b.hook = ch.title; b.q = true; }
    b.stats = w && w.metrics ? top3(w.metrics) : (ch && ch.stats ? top3(ch.stats) : []); // the case study's figures, from the résumé, first
    b.pts = info.points.slice(0, 3);
    if (k.id === "mu") { b.chipsH = "Built here"; b.chips = EXPERIMENTS.map(function (x) { return x.title.split(" - ")[0]; }); }
    if (w && w.inits) { b.chipsH = "Inside the case study"; b.chips = w.inits.slice(0, 4).map(function (x) { return x.name; }); }
  } else if (k.kind === "project") {
    var p = EXPERIMENTS[k.project], site = p.site && siteById(p.site), live = site && site.url;
    b.hook = firstSentence(p.problem);
    b.stats = [{ v: capital(p.status), k: "Status" }, { v: String((p.parts || []).length), k: "Building blocks" }];
    b.pts = ["What I tried: " + p.approach];
    var rest = p.problem.slice(b.hook.length).trim(); if (rest) b.pts.unshift(rest);
    if (live) b.pts.push("You can open it: " + live.replace(/^https?:\/\//, "").replace(/\/$/, ""));
    b.chipsH = "Built from"; b.chips = (p.parts || []).slice(0, 6);
  } else if (k.id === "story") {
    b.stats = [{ v: Math.floor(STORY_FILM.dur / 60) + " min", k: "First-person narration" }, { v: String(STORY_FILM.ch.length), k: "Chapters" }, { v: "CC", k: "Captioned" }];
    b.pts = [k.text];
    b.chipsH = "Chapters include"; b.chips = STORY.slice(1, 5).map(function (c) { return c.title; });
  } else if (k.id === "about") {
    b.pts = ["Philomath: following questions across subjects.", "Metacognist: examining my own thinking."];
    b.chipsH = "Lenses I bring"; b.chips = ["Design", "Technology", "Business", "Human behaviour"];
  } else if (k.id === "experience") {
    b.stats = [{ v: String(JOB_IDS.length), k: "Roles" }, { v: "2018–26", k: "Years" }, { v: "6", k: "Stages" }];
    b.pts = [k.text];
    b.chipsH = "The path"; b.chips = TRACE.map(function (t) { return t.stage; });
  } else if (k.id === "work") {
    b.stats = top3(IMPACT);
    b.pts = WORK.slice(0, 3).map(function (w) { return w.org + ": " + w.title; });
  } else if (k.id === "lab") {
    b.pts = [k.text];
    b.chipsH = EXPERIMENTS.length + " experiments"; b.chips = EXPERIMENTS.map(function (x) { return x.title.split(" - ")[0] + " · " + x.status; });
  } else if (k.id === "thinking") {
    b.pts = [k.text];
    b.chipsH = PROCESS.length + " steps"; b.chips = PROCESS.map(function (x) { return x.n + " " + x.name; });
  } else if (k.id === "beyond") {
    b.pts = BEYOND.slice();
  } else if (k.id === "trip") {
    var t = RECENT[0];
    b.hook = t.title;
    b.pts = [t.intro, "Draft: I am still putting this in my own words."];
    b.chipsH = "The route"; b.chips = t.journey.filter(function (j) { return j.stop; }).map(function (j) { return j.stop; });
    b.stats = top3(t.facts.map(function (f) { var m = /^(\S+)\s+(.*)$/.exec(f[1]); return m ? { v: m[1], k: m[2] } : { v: f[1], k: "" }; }));
  } else if (k.id === "youtube" || k.id === "storypage") {
    b.pts = [k.text];
    b.chipsH = "Chapters include"; b.chips = STORY.slice(1, 5).map(function (c) { return c.title; });
  } else if (k.id === "contact" || k.id === "connect") {
    b.pts = [k.text, PROFILE.email, PROFILE.phone];
    b.chipsH = "Also on"; b.chips = ["LinkedIn"];
  } else if (k.id === "ask") {
    b.pts = [k.text, "It answers only from what is on this site, and says so when it does not know."];
    b.chipsH = "Try asking"; b.chips = ASK_SUGGESTIONS.slice(0, 4);
  } else if (k.id === "rate") {
    b.pts = [k.text, "Let go at the number you mean; past 5, into the red, is a wheelie."];
    b.stats = [{ v: "1–5", k: "Your rating" }, { v: "3D", k: "Adventure bike" }];
  } else if (k.id === "linkedin") {
    b.pts = [k.text];
  } else if (k.id === "top") {
    b.pts = [k.text, "The desk, the monitor and the keyboard, from where you came in."];
  } else if (k.text) b.pts = [k.text];
  return b;
}
export function cardHtml(id) {
  var k = keyById(id); if (!k) return "";
  var kick, head, sub, go, cp = ORDER.indexOf(id);
  if (k.kind === "role") {
    var info = roleInfo(k), ri = JOB_IDS.indexOf(id);
    kick = id === "mu" ? k.year + " · Now studying" : k.year + " · Role " + (ri + 1) + " of " + JOB_IDS.length;
    head = info.role; sub = keyName(k) + (info.where ? " · " + info.where : "") + " · " + info.when;
    go = info.go;
  } else if (k.kind === "project") {
    var p = EXPERIMENTS[k.project];
    kick = "Project · " + p.status; head = p.title; sub = "Self-directed work";
    go = "Open the project";
  } else {
    kick = k.kind === "nav" ? "Go to" : k.kind === "story" ? "Story" : "Action";
    head = k.title; sub = k.sub; go = k.go;
  }
  var bd = cardBody(k);
  var more = (bd.pts.length ? '<ul>' + bd.pts.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : "") +
    (bd.chips.length ? '<div class="kb-card-peek"><p>' + esc(bd.chipsH) + '</p><ul>' + bd.chips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></div>' : "");
  var href = /^#/.test(k.act) ? k.act : k.act === "linkedin" ? PROFILE.linkedin : "#/";
  return '<div class="kb-card-top"><p class="kb-card-k">' + esc(kick) + (cp >= 0 ? '<span>' + (cp + 1) + ' / ' + ORDER.length + '</span>' : "") + '</p>' +
    '<div class="kb-card-h">' + logoHtml(k, 40) + '<div><h3>' + esc(head) + '</h3><p class="kb-card-sub">' + esc(sub) + '</p></div></div></div>' +
    (bd.hook ? '<p class="kb-card-hook">' + (bd.q ? "“" + esc(bd.hook) + "”" : esc(bd.hook)) + '</p>' : "") +
    (bd.stats.length ? '<dl class="kb-card-stats">' + bd.stats.map(function (x) { return '<div><dt>' + esc(x.v) + '</dt><dd>' + esc(x.k) + '</dd></div>'; }).join("") + '</dl>' : "") +
    // on phones the detail folds behind "See more", so the card leaves room to scroll
    (more ? '<div class="kb-card-more" id="kbCardMore">' + more + '</div>' : "") +
    '<div class="kb-card-foot"><a class="kb-card-go" href="' + esc(href) + '" data-kb-go="' + esc(id) + '"' +
      (k.act === "linkedin" ? ' target="_blank" rel="noreferrer"' : "") + '>' + esc(go) + ' <span aria-hidden="true">→</span></a>' +
    (more ? '<button class="kb-card-more-btn" type="button" aria-expanded="false" aria-controls="kbCardMore">See more</button>' : "") +
    (pressable(k) ? '<p class="kb-card-key">Key <kbd class="kb-kbd">' + esc(keyCap(k)) + '</kbd></p>' : "") + '</div>';
}
/* the keyboard as buttons: screen readers and keyboard users always have
   it, and it is what everyone sees without the 3D scene */
function keyButtons() {
  var groups = [
    ["My career, oldest first", KEYS.filter(function (k) { return k.kind === "role"; })],
    ["Story and projects", KEYS.filter(function (k) { return k.kind === "story" || k.kind === "project"; })],
    ["Go to", KEYS.filter(function (k) { return k.kind === "nav"; })],
    ["Actions", KEYS.filter(function (k) { return k.kind === "action"; })]
  ];
  return '<nav class="kbd" id="kbDom" aria-label="The keyboard: every part of this portfolio">' + groups.map(function (g) {
    return '<div class="kbd-group"><h2 class="kbd-h">' + esc(g[0]) + '</h2><ul class="kbd-keys">' + g[1].map(function (k) {
      var sub = k.kind === "role" ? k.year : k.kind === "project" ? EXPERIMENTS[k.project].status : k.sub;
      return '<li><button class="kbd-key" type="button" data-kb="' + k.id + '">' + logoHtml(k, 36) +
        '<span class="kbd-name"><b>' + esc(keyName(k)) + '</b><span>' + esc(sub) + '</span></span>' +
        '<kbd class="kb-kbd" aria-hidden="true">' + esc(keyCap(k)) + '</kbd></button></li>';
    }).join("") + '</ul></div>';
  }).join("") + '</nav>';
}
export function homeHtml() {
  return '<div class="kbh" id="kbHome">' +
    '<div class="kbh-intro" id="kbIntro">' +
      '<p class="kb-kicker">&gt; whoami</p>' +
      '<h1 id="kbTitle">Avinash</h1>' +
      '<p class="kbh-tag">AI Product Manager · Metacognist &amp; Philomath</p>' +
      '<p class="kbh-live">My whole portfolio lives on this keyboard. Scroll to sit down, then keep scrolling: it moves key by key.</p>' +
      '<p class="kbh-flat">My whole portfolio, as a keyboard. Each key opens one part of it.</p>' +
    '</div>' +
    '<div class="kbh-runway" id="kbRunway" aria-hidden="true"></div>' +
    keyButtons() +
  '</div>';
}
