/**
 * The site's own text, cut into passages, and everything the assistant may
 * do with it: find the ones nearest a question, quote them word for word,
 * and say which pages they came from.
 *
 * createPassages(chunks) takes the index build-rag-index.mjs wrote, each
 * chunk { source, title, text, embedding }. Every passage handed out has the
 * owner's corrections applied to its text.
 */
export const EMBED_DIM = 768;

export function createPassages(chunks) {
  let decoded = null;
  const all = () => decoded || (decoded = decode(chunks));
  return {
    count: Array.isArray(chunks) ? chunks.length : 0,

    /* false when the index is missing or damaged, so nothing is answered from it */
    ready() {
      try { all(); return true; } catch { return false; }
    },

    /* the k passages closest in meaning to a question's vector, best first */
    nearest(vector, k) {
      return all()
        .map((c) => ({ ...c, score: cosine(vector, c.vec) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, k);
    },

    /* Up to two passages, from different pages, that use the question's own
       words; none when it has little in common with the site. This is
       extractive recovery, not a second language model. */
    quoting(question) {
      const terms = [...new Set(words(question).filter((t) => t.length > 2 && !GENERIC.has(t)))];
      if (!terms.length) return [];
      const named = (c) => (pagePriority(c.source, question) === 0 ? 1 : 0);
      const matches = all().map((c) => {
        const has = new Set(words(c.text));
        const hits = terms.filter((t) => has.has(t)).length;
        return { ...c, hits, score: hits / terms.length };
      }).filter((c) => c.hits && c.score >= 0.6)
        // the page of the project the question names, then the closest match
        .sort((a, b) => named(b) - named(a) || b.score - a.score || pagePriority(a.source, question) - pagePriority(b.source, question));
      return matches.filter((c, i) => matches.findIndex((m) => m.source === c.source) === i).slice(0, 2);
    }
  };
}

/* The pages passages came from, at most three, as links: a page once however
   many of its passages matched, the one the question is about first. Only
   retrieved pages are listed, never a presumed citation. */
export function sourcesOf(passages, question) {
  const seen = new Set();
  const sources = [];
  for (const p of passages) {
    if (!p.source || seen.has(p.source)) continue;
    seen.add(p.source);
    sources.push({ title: p.title, route: p.source });
  }
  // Stable sorting retains retrieval relevance within the same priority.
  return sources.sort((a, b) => pagePriority(a.route, question) - pagePriority(b.route, question)).slice(0, 3);
}

/* The owner's LinkedIn and email corrections, applied while a content-index
   rebuild is pending; never invent embeddings. */
export function corrected(text) {
  return String(text || "")
    .replace(/linkedin\.com\/in\/avinashdev09\/?/gi, "linkedin.com/in/avinashdevg/")
    .replace(/\bavinashdevg09@gmail\.com\b/gi, "avinashdev.garudapalli2027@mastersunion.org");
}

// Words so general that an unsupported salary or private-life question could
// match a passage on them, or on the name.
const GENERIC = new Set("a an the is are was were be been do does did can could would should will what which who why how when where about tell me my you your his he him her i it in into on of for to at and or with from have has avinash garudapalli please know more work experience".split(" "));
const words = (text) => String(text).toLowerCase().match(/[a-z0-9]+/g) || [];

function pagePriority(source, question) {
  const normalized = String(question || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (source.startsWith("#/work/")) {
    const project = source.slice(7).replace(/-/g, "");
    return normalized.includes(project) ? 0 : 1;
  }
  if (source === "#/contact" && /contact|email|linkedin|reach/.test(normalized)) return 0;
  if (source === "#/resume" && /resume|cv|qualification/.test(normalized)) return 0;
  if (source === "#/about" && /education|study|studies|degree/.test(normalized)) return 0;
  if (source === "#/") return 3;
  if (source === "#/contact") return 4;
  return 2;
}

/**
 * Embeddings ship base64-encoded int8 rather than JSON float arrays: same
 * vectors at ~1/6 the characters, which keeps the whole Worker small enough
 * to paste into the dashboard editor without risking a truncated script.
 * Cosine is scale-invariant, so comparing a float query against dequantized
 * int8 documents needs no rescaling.
 */
function decode(chunks) {
  if (!Array.isArray(chunks) || !chunks.length) throw new Error("Missing content index");
  return chunks.map((c) => {
    for (const field of ["embedding", "text", "source", "title"]) {
      if (typeof c[field] !== "string" || !c[field].trim()) throw new Error("Invalid content index");
    }
    const bin = atob(c.embedding);
    if (bin.length !== EMBED_DIM) throw new Error("Content index dimensions do not match");
    const vec = Int8Array.from(bin, (ch) => ch.charCodeAt(0));
    if (!vec.some((n) => n !== 0)) throw new Error("Invalid content index vector");
    return { source: c.source, title: c.title, text: corrected(c.text), vec };
  });
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
