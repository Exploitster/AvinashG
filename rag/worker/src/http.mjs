export function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, "Content-Type": "application/json" }
  });
}

/* A request's JSON, read no further than `max` bytes. Gives { value }, or
   { tooLarge: true }, or {} when it is not JSON. */
export async function readJson(request, max) {
  if (Number(request.headers.get("Content-Length")) > max) return { tooLarge: true };
  if (!request.body) return {};
  const reader = request.body.getReader(), decoder = new TextDecoder();
  let size = 0, text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) { await reader.cancel(); return { tooLarge: true }; }
    text += decoder.decode(value, { stream: true });
  }
  try { return { value: JSON.parse(text + decoder.decode()) }; } catch { return {}; }
}

/**
 * Best-effort per-visitor throttle: allow(request) is false once an address
 * has asked more than `max` times in ten minutes.
 *
 * It replaced an origin allowlist that stopped no real abuse (curl sends no
 * Origin) while breaking real browsers. State is per-isolate, so the true
 * ceiling is higher than max under load -- enough to blunt a scripted
 * hammering of the Gemini quota, not a hard guarantee. Put Cloudflare's own
 * rate-limiting rules in front for that.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED = 5000;
export function createThrottle(max) {
  const visits = new Map();
  return {
    allow(request) {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const now = Date.now();
      const recent = (visits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
      recent.push(now);
      visits.set(ip, recent);

      // Bound memory on a long-lived isolate. Dropping only expired entries keeps
      // active visitors' windows intact; clearing everything reset the limit for
      // whoever was mid-burst at that moment.
      if (visits.size > MAX_TRACKED) {
        for (const [key, times] of visits) {
          if (now - times[times.length - 1] >= WINDOW_MS) visits.delete(key);
        }
        if (visits.size > MAX_TRACKED) visits.clear();
      }
      return recent.length <= max;
    }
  };
}
