/* The assistant's Worker (rag/worker): one address, two routes. ?api=<worker
   chat url> tries the site against another Worker, remembered per tab. */
var CHAT = "https://quiet-frog-766b.avinashdevg09.workers.dev/api/chat";
try {
  var asked = new URLSearchParams(window.location.search).get("api");
  if (asked) sessionStorage.setItem("ag.api", asked);
  CHAT = sessionStorage.getItem("ag.api") || CHAT;
} catch (e) { /* storage blocked: the address above */ }

export var CHAT_URL = CHAT;
export var FEEDBACK_URL = CHAT.replace(/\/api\/chat$/, "/api/feedback");
