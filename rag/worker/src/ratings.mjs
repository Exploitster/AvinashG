import { createThrottle, json, readJson } from "./http.mjs";

/* ---------------------------------------------------------------
   Ratings from the footer ride. Stored in the FEEDBACK KV namespace
   (one key per rating, newest first), readable by the owner in the
   Cloudflare dashboard or through GET /api/feedback, with the admin key as
   ?key= or in an "Authorization: Bearer" header, which no log keeps.
   Without the binding the route says so instead of pretending to save.
   --------------------------------------------------------------- */
const throttle = createThrottle(8);
const MAX_BODY_BYTES = 16 * 1024;
// visitors' notes and contacts: for the owner's screen, not for a cache or another site
const PRIVATE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/* compared as digests, so the time it takes says nothing about the key */
async function sameKey(given, admin) {
  const digest = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([digest(given), digest(admin)]);
  return a.reduce((diff, n, i) => diff | (n ^ b[i]), 0) === 0;
}

export async function ratings(request, env, url, cors) {
  const store = env.FEEDBACK;
  if (request.method === "GET") {
    const admin = env.FEEDBACK_ADMIN_KEY;
    const bearer = /^Bearer (.+)$/.exec(request.headers.get("Authorization") || "");
    const given = bearer ? bearer[1] : url.searchParams.get("key") || "";
    if (!admin || !(await sameKey(given, admin))) return json({ error: "Not authorised.", code: "UNAUTHORISED" }, 401, PRIVATE);
    if (!store) return json({ error: "Feedback storage is not configured.", code: "STORAGE_NOT_CONFIGURED" }, 503, PRIVATE);
    const rows = [];
    let cursor;
    do {
      const page = await store.list({ prefix: "fb:", cursor, limit: 1000 });
      for (const k of page.keys) {
        const v = await store.get(k.name, "json");
        if (v) rows.push(v);
      }
      cursor = page.list_complete ? null : page.cursor;
    } while (cursor && rows.length < 5000);
    rows.sort((a, b) => (a.at < b.at ? 1 : -1));
    const rated = rows.filter((r) => r.rating >= 1 && r.rating <= 5);
    const summary = {
      total: rows.length,
      lovedIt: rows.filter((r) => r.rating > 5).length,
      average: rated.length ? +(rated.reduce((a, r) => a + r.rating, 0) / rated.length).toFixed(2) : null
    };
    return json({ summary, rows }, 200, PRIVATE);
  }
  if (request.method !== "POST") return new Response("Not found", { status: 404, headers: cors });

  if (!throttle.allow(request)) {
    return json({ error: "Thanks, that is plenty of feedback for now.", code: "RATE_LIMITED" }, 429, { ...cors, "Retry-After": "600" });
  }

  const { value: body, tooLarge } = await readJson(request, MAX_BODY_BYTES);
  if (tooLarge) return json({ error: "That note is too long.", code: "TOO_LARGE" }, 413, cors);
  const now = Date.now();
  const rating = body?.rating;
  if (!Number.isInteger(rating) || rating < 1 || rating > 6) {
    return json({ error: "A rating from 1 to 5, or 6 for loved it, is required.", code: "BAD_RATING" }, 400, cors);
  }
  const text = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const entry = {
    at: new Date(now).toISOString(),
    rating,
    lovedIt: rating > 5,
    note: text(body.note, 1000),
    wantsPortfolio: rating > 5 && body.wantsPortfolio === true,
    contact: rating > 5 ? text(body.contact, 200) : "",
    page: text(body.page, 80),
    country: (request.cf && request.cf.country) || ""
  };
  if (!store) return json({ error: "Feedback storage is not configured.", code: "STORAGE_NOT_CONFIGURED" }, 503, cors);
  // Inverted timestamp keys list newest first.
  const key = "fb:" + String(9e15 - now).padStart(16, "0") + ":" + Math.random().toString(36).slice(2, 8);
  await store.put(key, JSON.stringify(entry));
  return json({ ok: true }, 201, cors);
}
