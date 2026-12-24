/* Ratings on their way to the assistant's Worker, which keeps them where the
   owner reads them. One that cannot be sent waits on this device and goes
   out on the next visit. */
import { FEEDBACK_URL } from "../core/assistant.mjs";

var WAITING = "ag.ride.queue";

function post(rating) {
  if (typeof fetch !== "function") return Promise.reject(new Error("offline"));
  // text/plain keeps this a simple request: no CORS preflight
  return fetch(FEEDBACK_URL, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(rating), keepalive: true })
    .then(function (r) { if (!r.ok) throw new Error("status " + r.status); });
}
function wait(rating) {
  try {
    var waiting = JSON.parse(localStorage.getItem(WAITING) || "[]");
    waiting.push(rating);
    localStorage.setItem(WAITING, JSON.stringify(waiting.slice(-5)));
  } catch (e) { /* storage blocked */ }
}

/* resolves once it is saved; rejects when it had to be kept for later */
export function sendRating(rating) {
  return post(rating).catch(function (err) { wait(rating); throw err; });
}
/* the visitor is leaving: a beacon outlives the page */
export function sendRatingLeaving(rating) {
  if (navigator.sendBeacon) navigator.sendBeacon(FEEDBACK_URL, new Blob([JSON.stringify(rating)], { type: "text/plain" }));
  else post(rating).catch(function () { /* the page is going */ });
}
export function sendWaitingRatings() {
  var waiting;
  try { waiting = JSON.parse(localStorage.getItem(WAITING) || "[]"); localStorage.removeItem(WAITING); } catch (e) { return; }
  waiting.forEach(function (rating) { sendRating(rating).catch(function () { /* kept again */ }); });
}
