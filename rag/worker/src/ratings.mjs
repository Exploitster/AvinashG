import { createThrottle, json } from "./http.mjs";

/* ---------------------------------------------------------------
   Ratings from the footer ride. Stored in the FEEDBACK KV namespace
   (one key per rating, newest first), readable by the owner in the
   Cloudflare dashboard or through GET /api/feedback?key=<admin key>.
   Without the binding the route says so instead of pretending to save.
   --------------------------------------------------------------- */
const throttle = createThrottle(8);

export async function ratings(request, env, url, cors) {
  const store = env.FEEDBACK;
  if (request.method === "GET") {
    const admin = env.FEEDBACK_ADMIN_KEY;
    if (!admin || url.searchParams.get("key") !== admin) {
      return json({ error: "Not authorised.", code: "UNAUTHORISED" }, 401, cors);
    }
    if (!store) return json({ error: "Feedback storage is not configured.", code: "STORAGE_NOT_CONFIGURED" }, 503, cors);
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
    return json({ summary, rows }, 200, cors);
  }
  if (request.method !== "POST") return new Response("Not found", { status: 404, headers: cors });

  if (!throttle.allow(request)) {
    return json({ error: "Thanks, that is plenty of feedback for now.", code: "RATE_LIMITED" }, 429, { ...cors, "Retry-After": "600" });
  }

  let body;
  try { body = await request.json(); } catch { body = null; }
  const now = Date.now();
  const rating = body && Number(body.rating);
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
