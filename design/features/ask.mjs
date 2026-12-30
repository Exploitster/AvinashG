import { PROFILE } from "../content/profile.mjs";
import { isPage } from "../content/sections.mjs";
import { byWork } from "../content/work.mjs";
import { esc, el, reduceMotion } from "../core/dom.mjs";
import { CHAT_URL } from "../core/assistant.mjs";
import { addDialog } from "../core/dialogs.mjs";

/* Cycled through the input's placeholder rather than shown as chips: the
   range of answerable questions is the thing worth communicating, and a
   rotating hint does that without three buttons competing with the field
   they are meant to explain. */
export var ASK_SUGGESTIONS = [
  "What has he shipped in voice AI?",
  "What happened at Nosh House?",
  "How does he approach discovery?",
  "What did he own at Cordelia Cruises?",
  "Where has he travelled solo?",
  "What is he building on his own?",
  "How does he decide what not to build?",
  "What does he study, and where?"
];

var chatState = { msgs: [], busy: false, lastFocus: null };

function chatLoad() {
  try {
    var stored = JSON.parse(sessionStorage.getItem("ag.chat") || "[]");
    chatState.msgs = Array.isArray(stored) ? stored.filter(function (m) {
      return m && (m.role === "user" || m.role === "model") && typeof m.text === "string";
    }).slice(-30).map(function (m) {
      return { role: m.role, text: m.text.slice(0, 10000), error: !!m.error,
        sources: cleanSources(m.sources, ""), retry: typeof m.retry === "string" ? m.retry.slice(0, 600) : "" };
    }) : [];
  } catch (e) { chatState.msgs = []; }
}

/* Drops what the page cannot link to, and puts the case study the question
   names first, the overview and contact page last. */
function cleanSources(sources, question) {
  var seen = {}, q = String(question || "").toLowerCase();
  function rank(source) {
    var work = source.route.indexOf("#/work/") === 0 ? byWork(source.route.slice(7)) : null;
    if (work) return q.indexOf(work.org.toLowerCase()) >= 0 || q.indexOf(work.slug.replace(/-/g, " ")) >= 0 ? 0 : 1;
    return source.route === "#/contact" || source.route === "#/" ? 3 : 2;
  }
  return (Array.isArray(sources) ? sources : []).filter(function (source) {
    if (!source || typeof source.route !== "string" || typeof source.title !== "string") return false;
    var route = source.route;
    if (seen[route] || !isPage(route)) return false;
    seen[route] = true;
    return true;
  }).map(function (source) { return { route: source.route, title: source.title.slice(0, 120) }; })
    .sort(function (a, b) { return rank(a) - rank(b); }).slice(0, 3);
}

function chatSave() {
  try { sessionStorage.setItem("ag.chat", JSON.stringify(chatState.msgs)); }
  catch (e) { /* private mode or blocked storage: chat still works in-memory */ }
}

export function askBar() {
  // A conversation carried over from earlier in this tab is worth surfacing -
  // otherwise its only trace is a popup the visitor has no reason to reopen.
  var chips = chatState.msgs.length
    ? '<button class="ask-chip ask-resume" type="button" data-resume="1">' +
        'Continue where you left off (' + chatState.msgs.length + ')</button>'
    : "";
  chips += ["What did you own at Chat360?", "Tell me about your business experience", "What roles are you looking for?"].map(function (q) {
    return '<button class="ask-chip" type="button" data-ask="' + esc(q) + '">' + esc(q) + '</button>';
  }).join("");

  return '' +
    '<section class="ask" data-scene aria-label="Ask about Avinash">' +
      '<div class="rv">' +
        '<div class="ask-label">Ask this portfolio</div>' +
        '<form class="ask-form" id="askForm">' +
          '<div class="ask-field">' +
            '<svg class="ask-spark" viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
              'stroke-width="1.4" aria-hidden="true">' +
              '<path d="M8 1.6l1.6 4.2 4.2 1.6-4.2 1.6L8 13.2l-1.6-4.2L2.2 7.4l4.2-1.6z"/></svg>' +
            '<input class="ask-input" id="askInput" type="text" autocomplete="off" maxlength="600" ' +
              'placeholder="' + esc(ASK_SUGGESTIONS[0]) + '" ' +
              'aria-label="Ask a question about Avinash">' +
          '</div>' +
          '<button class="ask-send" type="submit">Ask</button>' +
        '</form>' +
        '<div class="ask-hint" id="askHint">' + chips + '</div>' +
      '</div>' +
    '</section>';
}

function chatOpen() {
  chatState.lastFocus = document.activeElement;
  el("chatScrim").hidden = false;
  document.body.classList.add("menu-open");
  chatRender();
  el("chatInput").focus();
}

function chatClose() {
  el("chatScrim").hidden = true;
  document.body.classList.remove("menu-open");
  if (chatState.lastFocus && chatState.lastFocus.focus) chatState.lastFocus.focus();
}

/* The model answers in light markdown. Escape first, then promote only bold
   and bullets - so the output is formatted without ever trusting the string. */
function mdLite(text) {
  var safe = esc(text);
  var lines = safe.split("\n");
  var out = "";
  var inList = false;

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var bullet = line.match(/^\s*[*-]\s+(.*)$/);
    if (bullet) {
      if (!inList) { out += "<ul class='msg-list'>"; inList = true; }
      out += "<li>" + bullet[1] + "</li>";
    } else {
      if (inList) { out += "</ul>"; inList = false; }
      out += line + "\n";
    }
  }
  if (inList) out += "</ul>";

  return out
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, '<code class="msg-code">$1</code>')
    .trim();
}

function chatRender() {
  var log = el("chatLog");
  var html = chatState.msgs.map(function (m) {
    // Sources land only once the answer has finished revealing, so they
    // read as a citation of what was just said rather than page furniture.
    var typing = m.reveal != null && m.reveal < m.text.length;
    var src = (m.sources || []).length && !typing
      ? '<div class="msg-src">' + m.sources.map(function (s, si) {
          var route = String(s.route || "");
          var style = ' style="--i:' + si + '"';
          return route.charAt(0) === "#"
            ? '<a' + style + ' href="' + esc(route === '#/resume' ? PROFILE.resume : route) + '">' + esc(route === '#/resume' ? 'Download résumé' : s.title) + '</a>'
            : '<span class="msg-doc"' + style + '>' + esc(s.title) + '</span>';
        }).join("") + '</div>'
      : "";
    return '<div class="msg msg-' + (m.role === "user" ? "you" : "bot") +
      (m.error ? " msg-err" : "") + '">' +
      '<div class="msg-who">' + (m.role === "user" ? "you" : "portfolio") + '</div>' +
      '<div class="msg-text">' +
        (m.role === "user"
          ? esc(m.text)
          : typing
            ? esc(m.text.slice(0, m.reveal)) + '<i class="msg-caret"></i>'
            : mdLite(m.text)) + src +
        (m.error ? '<div class="msg-actions">' +
          (m.retry ? '<button type="button" data-chat-retry="' + esc(m.retry) + '"' + (chatState.busy ? ' disabled' : '') + '>Retry</button>' : '') +
          '<a href="#/work">Browse work</a><a href="' + esc(PROFILE.resume) + '">Download résumé</a><a href="#/contact">Contact</a></div>' : '') +
      '</div>' +
    '</div>';
  }).join("");

  if (chatState.busy) {
    html += '<div class="msg msg-bot"><div class="msg-who">portfolio</div>' +
      '<div class="chat-typing"><span class="chat-typing-dots"><i></i><i></i><i></i></span>' +
      '<span class="chat-typing-label">reading the site</span></div></div>';
  }

  log.innerHTML = html;
  log.scrollTop = log.scrollHeight;
  el("chatSend").disabled = chatState.busy;
}

function chatPush(msg) {
  chatState.msgs.push(msg);
  chatSave();
  chatRender();
  askSyncResume();
}

/* Reveals a fresh answer progressively. Only ever runs on a just-arrived
   message - restored history renders complete, so reopening the popup never
   replays old answers. */
function chatReveal(msg) {
  if (reduceMotion || msg.text.length > 1400) { msg.reveal = null; chatRender(); return; }

  msg.reveal = 0;
  chatRender();

  // Patch the last bubble in place. A full re-render each frame would
  // restart every message's entry animation 60 times a second.
  var log = el("chatLog");
  var node = log.lastElementChild && log.lastElementChild.querySelector(".msg-text");
  if (!node) { msg.reveal = null; chatRender(); return; }

  var step = Math.max(2, Math.round(msg.text.length / 150));
  var timer = setInterval(function () {
    if (chatState.msgs.indexOf(msg) < 0) { clearInterval(timer); return; }
    msg.reveal += step;
    if (msg.reveal >= msg.text.length) {
      clearInterval(timer);
      msg.reveal = null; // settled: re-render as formatted markdown with sources
      chatRender();
      return;
    }
    node.innerHTML = esc(msg.text.slice(0, msg.reveal)) + '<i class="msg-caret"></i>';
    log.scrollTop = log.scrollHeight;
  }, 16);
}

/* Keeps the resume chip on the ask bar in step with the stored conversation. */
function askSyncResume() {
  var hint = el("askHint");
  if (!hint) return;
  var chip = hint.querySelector("[data-resume]");
  if (!chatState.msgs.length) {
    if (chip) chip.remove();
    return;
  }
  var label = "Continue where you left off (" + chatState.msgs.length + ")";
  if (chip) { chip.textContent = label; return; }
  var b = document.createElement("button");
  b.className = "ask-chip ask-resume";
  b.type = "button";
  b.setAttribute("data-resume", "1");
  b.textContent = label;
  hint.insertBefore(b, hint.firstChild);
}

function cancelChat() {
  chatState.requestId = (chatState.requestId || 0) + 1;
  if (chatState.controller) chatState.controller.abort();
  clearTimeout(chatState.timer);
  chatState.busy = false;
}

function chatAsk(question, retry) {
  question = String(question || "").trim();
  if (!question || chatState.busy) return;
  var priorTurns = chatState.msgs.filter(function (message) { return !message.error; });
  var lastTurn = priorTurns[priorTurns.length - 1];
  var retryingCurrentQuestion = retry && lastTurn && lastTurn.role === "user" && lastTurn.text === question;
  if (!retryingCurrentQuestion) chatPush({ role: "user", text: question });
  function fail(text, canRetry) {
    chatPush({ role: "model", error: true, text: text, retry: canRetry ? question : "" });
  }
  if (question.length > 600) { fail("Please keep your question under 600 characters.", false); return; }
  if (!CHAT_URL || typeof fetch !== "function") {
    fail("The assistant is unavailable here. You can still read my work, view my résumé or contact me directly.", true); return;
  }
  if (navigator.onLine === false) {
    fail("You appear to be offline. Reconnect and retry, or use the portfolio links below.", true); return;
  }
  chatState.busy = true;
  chatRender();
  var requestId = (chatState.requestId || 0) + 1;
  chatState.requestId = requestId;
  var controller = typeof AbortController === "function" ? new AbortController() : null;
  chatState.controller = controller;
  var history = chatState.msgs.filter(function (m) { return !m.error; }).slice(0, -1)
    .slice(-6).map(function (m) { return { role: m.role, text: m.text.slice(0, 2000) }; });
  var options = { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: question, history: history }) };
  if (controller) options.signal = controller.signal;
  var timedOut = false;
  var deadline = new Promise(function (resolve, reject) {
    chatState.timer = setTimeout(function () {
      timedOut = true;
      if (controller) controller.abort();
      reject(new Error("timeout"));
    }, 25000);
  });
  var operation = fetch(CHAT_URL, options).then(function (response) {
    return response.json().then(function (data) {
      if (!response.ok) {
        var error = new Error("response"); error.status = response.status; throw error;
      }
      if (!data || typeof data.answer !== "string" || !data.answer.trim()) throw new Error("invalid response");
      return data;
    });
  });
  Promise.race([operation, deadline]).then(function (data) {
    if (requestId !== chatState.requestId) return;
    clearTimeout(chatState.timer);
    chatState.busy = false;
    var msg = { role: "model", text: data.answer.trim().slice(0, 10000), sources: cleanSources(data.sources, question) };
    chatPush(msg);
    chatReveal(msg);
  }).catch(function (error) {
    if (requestId !== chatState.requestId) return;
    clearTimeout(chatState.timer);
    chatState.busy = false;
    var text = error.status === 429 ? "The assistant has reached its question limit. Please wait a little and retry." :
      timedOut || error.status === 504 ? "The assistant took too long to respond. Please retry, or browse the original work below." :
      "The assistant could not answer just now. Please retry, or use the original portfolio pages below.";
    fail(text, true);
  });
}

/* Types each suggestion into the placeholder and clears it again, so the
   field itself demonstrates what can be asked. Pauses whenever the visitor
   is actually using the input, and never runs under reduced-motion. */
var askRotator = null;

function askRotate() {
  if (askRotator) { clearTimeout(askRotator); askRotator = null; }
  var input = el("askInput");
  if (!input) return;
  if (reduceMotion) return;

  var i = 0, ch = 0, erasing = false;

  function step() {
    var live = el("askInput");
    if (!live) { askRotator = null; return; }

    // Hand the field back the moment it is in use.
    if (live.value || document.activeElement === live) {
      askRotator = setTimeout(step, 900);
      return;
    }

    var text = ASK_SUGGESTIONS[i % ASK_SUGGESTIONS.length];
    ch += erasing ? -2 : 1;

    if (ch >= text.length) {
      ch = text.length;
      erasing = true;
      live.setAttribute("placeholder", text);
      askRotator = setTimeout(step, 2100);
      return;
    }
    if (ch <= 0) {
      ch = 0;
      erasing = false;
      i++;
      askRotator = setTimeout(step, 260);
      return;
    }

    live.setAttribute("placeholder", text.slice(0, ch));
    askRotator = setTimeout(step, erasing ? 18 : 42);
  }

  askRotator = setTimeout(step, 1400);
}

/* hint: one still line in the field, for a page that does not want the
   suggestions typed into it */
export function askBind(hint) {
  var form = el("askForm");
  if (!form) return;
  if (hint) el("askInput").setAttribute("placeholder", hint);
  else askRotate();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var input = el("askInput");
    var q = input.value;
    if (!q.trim()) return;
    input.value = "";
    chatOpen();
    chatAsk(q);
  });

  el("askHint").addEventListener("click", function (e) {
    if (e.target.closest("[data-resume]")) { chatOpen(); return; }
    var b = e.target.closest("[data-ask]");
    if (!b) return;
    chatOpen();
    chatAsk(b.getAttribute("data-ask"));
  });
}

/* once, at start: the dialog the answers open in */
export function startAsk() {
  chatLoad();
  addDialog({ root: function () { return el("chatScrim"); }, isOpen: function () { return !el("chatScrim").hidden; }, close: chatClose });
  el("chatClose").addEventListener("click", chatClose);
  el("chatScrim").addEventListener("click", function (e) {
    if (e.target === el("chatScrim")) chatClose();
  });
  el("chatClear").addEventListener("click", function () {
    cancelChat();
    chatState.msgs = [];
    chatSave();
    chatRender();
    askSyncResume();
    el("chatInput").focus();
  });
  el("chatLog").addEventListener("click", function (e) {
    var retry = e.target.closest("[data-chat-retry]");
    if (retry) { chatAsk(retry.getAttribute("data-chat-retry"), true); return; }
    // A link to a page (or any cited source) navigates underneath the dialog,
    // so the dialog has to get out of the way.
    if (e.target.closest('a[href^="#/"], .msg-src a')) chatClose();
  });
  el("chatForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = el("chatInput");
    var q = input.value;
    if (!q.trim()) return;
    input.value = "";
    chatAsk(q);
  });
}
