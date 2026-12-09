/* The film's one clock. Every scene works in seconds of the whole film, and
   asks the timeline when a word is spoken, so what moves on screen moves with
   the voice: cue("cordelia-4", "twenty percent") is the moment those words
   start. The timeline comes from film/scripts/timeline.py. */
import { spring } from "remotion";
import timeline from "../timeline.json";

export const FPS = 30;
export const W = 1920;
export const H = 1080;

type Word = { w: string; s: number; e: number };
type Line = { id: string; text: string; start: number; dur: number; words: Word[] };
type Chapter = { id: string; title: string; head: string; sub: string; org: string; when: string; start: number; end: number; lines: Line[] };

export const T = timeline as { fps: number; total: number; chapters: Chapter[] };
export const CHAPTERS = T.chapters;

const norm = (w: string) => w.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9]/g, "");

const lines: Record<string, Line> = {};
for (const c of CHAPTERS) for (const l of c.lines) lines[l.id] = l;

export function chapter(id: string): Chapter {
  const c = CHAPTERS.find((x) => x.id === id);
  if (!c) throw new Error("no chapter " + id);
  return c;
}

export function line(id: string): Line {
  const l = lines[id];
  if (!l) throw new Error("no line " + id);
  return l;
}

/** Where a phrase sits in a line: the index of its first word, and how many words. */
function find(id: string, phrase: string, nth = 1) {
  const l = line(id);
  const want = phrase.split(/\s+/).map(norm).filter(Boolean);
  const have = l.words.map((w) => norm(w.w));
  let seen = 0;
  for (let i = 0; i + want.length <= have.length; i++) {
    if (want.every((w, k) => have[i + k] === w) && ++seen === nth) return { l, i, n: want.length };
  }
  throw new Error(`"${phrase}" is not in ${id}: ${l.text}`);
}

/** Film time (s) at which a phrase starts being spoken. */
export function cue(id: string, phrase: string, nth = 1): number {
  const { l, i } = find(id, phrase, nth);
  return l.start + l.words[i].s;
}

/** Film time (s) at which a phrase has been said. */
export function cueEnd(id: string, phrase: string, nth = 1): number {
  const { l, i, n } = find(id, phrase, nth);
  return l.start + l.words[i + n - 1].e;
}

export const lineStart = (id: string) => line(id).start;
export const lineEnd = (id: string) => line(id).start + line(id).dur;

/* Easing and timing helpers: all take film time t in seconds. */
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOut = (x: number) => {
  x = clamp01(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** 0 before `at`, 1 after `at + dur`, eased between. */
export const prog = (t: number, at: number, dur = 0.6, ease = easeOut) => ease((t - at) / dur);

/** A spring that starts at `at`: overshoots a little, then settles at 1. */
export function pop(t: number, at: number, damping = 11, stiffness = 140) {
  if (t < at) return 0;
  return spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, stiffness, mass: 0.7 } });
}

/** Piecewise path through [time, value] keys, eased between each pair. */
export function keys(t: number, k: [number, number][], ease = easeInOut) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1];
      const [t1, v1] = k[i];
      return lerp(v0, v1, ease((t - t0) / (t1 - t0)));
    }
  }
  return k[k.length - 1][1];
}

/** Counts from `from` to `to`, starting as the number is spoken. */
export const count = (t: number, at: number, to: number, dur = 0.9, from = 0) => lerp(from, to, prog(t, at, dur));

/** A deterministic pseudo-random number for a seed: same frame, same picture. */
export function rnd(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
