/* The assistant's Worker (rag/worker): one address, two routes. ?api=<worker
   chat url> tries the site against another Worker, remembered per tab: one
   of the owner's own, or any while the site runs on this machine. A link
   anyone could send must not hand visitors' questions, and the answers they
   read, to somebody else's server. */
var CHAT = "https://quiet-frog-766b.avinashdevg09.workers.dev/api/chat";
try {
  var asked = new URLSearchParams(window.location.search).get("api");
  if (asked) sessionStorage.setItem("ag.api", asked);
  asked = new URL(sessionStorage.getItem("ag.api") || CHAT);
  if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) ||
    (asked.protocol === "https:" && /\.avinashdevg09\.workers\.dev$/.test(asked.hostname))) CHAT = asked.href;
} catch (e) { /* storage blocked, or not an address: the one above */ }

export var CHAT_URL = CHAT;
export var FEEDBACK_URL = CHAT.replace(/\/api\/chat$/, "/api/feedback");
