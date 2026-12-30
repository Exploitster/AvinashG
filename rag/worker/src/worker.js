/**
 * RAG backend for avinashgarudapalli's portfolio.
 *
 * Holds the Gemini key server-side (Cloudflare secret) so it never ships to
 * the browser. Retrieval runs here too, over an index built offline by
 * ../../scripts/build-rag-index.mjs and bundled at deploy time.
 *
 * Flow: embed the visitor's question -> cosine-similarity against the
 * indexed chunks -> stuff the top matches into a Gemini generateContent call
 * that is instructed to answer only from that context.
 */
import indexData from "./index-data.json";
import { answerFrom, embed } from "./gemini.mjs";
import { createThrottle, json, readJson } from "./http.mjs";
import { createPassages, sourcesOf } from "./passages.mjs";
import { ratings } from "./ratings.mjs";
import { TEST_PAGE } from "./tester.mjs";

const TOP_K = 6;
const MAX_QUESTION_LEN = 600;
const MAX_HISTORY_TURNS = 6;
const MAX_BODY_BYTES = 128 * 1024;
const CHAT_TIMEOUT_MS = 20000;

const passages = createPassages(indexData);
const throttle = createThrottle(25);

// Defaults so the Worker runs correctly even deployed somewhere (e.g. the
// Cloudflare dashboard's own editor) that only sets the GEMINI_API_KEY secret
// and skips the rest of wrangler.toml's [vars].
const DEFAULT_EMBED_MODEL = "gemini-embedding-001";
const DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite";

// Bumped by hand on each paste-in deploy. /api/health reports it, so it is
// possible to tell from outside whether a new paste actually took effect --
// otherwise a silently-failed deploy looks identical to a code bug.
const VERSION = "v7-tighter-input";

export default {
  async fetch(request, env) {
    env = {
      ...env,
      EMBED_MODEL: env.EMBED_MODEL || DEFAULT_EMBED_MODEL,
      CHAT_MODEL: env.CHAT_MODEL || DEFAULT_CHAT_MODEL
    };
    // No credentials or cookies are involved, so "*" is both safe and the only
    // thing that works everywhere this gets called from: the portfolio, the
    // built-in tester, and Cloudflare's own dashboard preview pane.
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);

    // A self-served tester, so the backend can be exercised from any browser
    // before a site is wired to it — and afterwards as a health check.
    if (url.pathname === "/" && request.method === "GET") {
      return new Response(TEST_PAGE, {
        status: 200,
        headers: { ...cors, "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" }
      });
    }

    // Reports whether the secret is set without ever revealing it.
    if (url.pathname === "/api/health") {
      return json(
        {
          ok: true,
          version: VERSION,
          keyConfigured: !!env.GEMINI_API_KEY,
          chunks: passages.count,
          indexReady: passages.ready(),
          chatModel: env.CHAT_MODEL,
          seenOrigin: request.headers.get("Origin") || "(none sent)"
        },
        200,
        cors
      );
    }

    if (url.pathname === "/api/feedback") {
      return ratings(request, env, url, cors);
    }

    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return new Response("Not found", { status: 404, headers: cors });
    }

    if (!throttle.allow(request)) {
      return json({ error: "Too many questions from this connection. Try again in a few minutes.", code: "RATE_LIMITED" }, 429, { ...cors, "Retry-After": "60" });
    }

    if (!env.GEMINI_API_KEY) {
      return json({ error: "The assistant is temporarily unavailable. You can still read the case studies or contact Avinash directly.", code: "NOT_CONFIGURED" }, 503, cors);
    }

    const { value: body, tooLarge } = await readJson(request, MAX_BODY_BYTES);
    if (tooLarge) return json({ error: "That request is too large.", code: "TOO_LARGE" }, 413, cors);
    if (body === undefined) return json({ error: "Invalid JSON body", code: "INVALID_MESSAGE" }, 400, cors);

    if (typeof body?.message !== "string") {
      return json({ error: "message must be text", code: "INVALID_MESSAGE" }, 400, cors);
    }
    const question = body.message.trim();
    if (!question) return json({ error: "message is required", code: "INVALID_MESSAGE" }, 400, cors);
    if (question.length > MAX_QUESTION_LEN) {
      return json({ error: `message too long (max ${MAX_QUESTION_LEN} chars)`, code: "INVALID_MESSAGE" }, 400, cors);
    }
    const history = Array.isArray(body?.history) ? body.history.slice(-MAX_HISTORY_TURNS) : [];

    if (!passages.ready()) {
      return json({ error: "The assistant's content is being refreshed. Read the case studies or contact Avinash directly.", code: "INDEX_UNAVAILABLE" }, 503, cors);
    }

    const controller = new AbortController();
    const onDisconnect = () => controller.abort();
    request.signal.addEventListener("abort", onDisconnect, { once: true });
    if (request.signal.aborted) controller.abort();
    const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
    try {
      const found = passages.nearest(await embed(question, env, controller.signal), TOP_K);
      const answer = await answerFrom({ question, passages: found, history, env, signal: controller.signal });
      return json({ answer, sources: sourcesOf(found, question), answerMode: "generated" }, 200, cors);
    } catch (err) {
      const timedOut = controller.signal.aborted || err?.name === "AbortError" || err?.code === "UPSTREAM_TIMEOUT";
      // Never log an upstream URL or raw error: it may contain the API key.
      console.error("chat failed", timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE", err?.status || "");
      // A disconnected visitor must not receive a late result. For provider
      // failures, quote real passages only when the question has lexical support.
      if (!request.signal.aborted) {
        const quoted = passages.quoting(question);
        if (quoted.length) return json({ answer: excerpts(quoted), sources: sourcesOf(quoted, question), answerMode: "excerpts" }, 200, cors);
      }
      return json({
        error: timedOut
          ? "The assistant took too long. Try again, read the case studies, or contact Avinash directly."
          : "The assistant could not answer just now. Try again, read the case studies, or contact Avinash directly.",
        code: timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE"
      }, timedOut ? 504 : 502, cors);
    } finally {
      clearTimeout(timer);
      request.signal.removeEventListener("abort", onDisconnect);
    }
  }
};

/* The passages themselves, for when the model cannot be reached. */
function excerpts(quoted) {
  return "AI answers are temporarily unavailable. Here are matching excerpts from Avinash's portfolio:\n\n" + quoted.map((p) => {
    const text = p.text.trim();
    // Preserve source wording, including chunk boundaries, and mark truncation.
    return p.title + ":\n" + text.slice(0, 800) + (text.length > 800 ? "…" : "");
  }).join("\n\n");
}
