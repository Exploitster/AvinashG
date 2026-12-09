/* Motion graphics. Every element takes `t` and the time `at` it should
   arrive, and scenes pass a cue() for `at`, so a number lands on screen
   as it is spoken, never before. */
import React from "react";
import { C } from "./world";
import { Icon } from "./things";
import { clamp01, count, easeOut, line, pop, prog, lerp } from "../lib/clock";

const FONT = "Inter";
const SERIF = "Fraunces";

/** A stat card: drops in at `at`, counts up to `value` as it is said. */
export function Stat({ x, y, t, at, value, prefix = "", suffix = "", label, color = C.vermilion, w = 420, dir = "up", out = 1e9, decimals = 0, from = 0, text }: {
  x: number; y: number; t: number; at: number; value?: number; prefix?: string; suffix?: string; label: string; color?: string; w?: number; dir?: "up" | "down" | "none"; out?: number; decimals?: number; from?: number; text?: string;
}) {
  const p = pop(t, at);
  const o = 1 - prog(t, out, 0.4);
  if (p <= 0 || o <= 0) return null;
  const n = value === undefined ? 0 : count(t, at, value, 1.0, from);
  const shown = text ?? `${prefix}${n.toFixed(decimals)}${suffix}`;
  const h = 210;
  return (
    <g transform={`translate(${x} ${y + (1 - p) * 40}) scale(${0.85 + 0.15 * p})`} opacity={clamp01(p * 1.4) * o}>
      <rect x={-w / 2 + 8} y={-h / 2 + 12} width={w} height={h} rx={26} fill="#000" opacity={0.18} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={C.paper} />
      <rect x={-w / 2} y={-h / 2} width={14} height={h} rx={7} fill={color} />
      <text x={-w / 2 + 44} y={-4} fontFamily={SERIF} fontWeight={700} fontSize={92} fill={color}>{shown}</text>
      {dir !== "none" ? (
        <g transform={`translate(${w / 2 - 60} -34) rotate(${dir === "up" ? 0 : 180})`}>
          <circle r={30} fill={color} opacity={0.14} />
          <path d="M 0 -16 L 0 16 M -12 -4 L 0 -16 L 12 -4" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      <text x={-w / 2 + 46} y={60} fontFamily={FONT} fontWeight={600} fontSize={28} fill={C.ink}>{label}</text>
    </g>
  );
}

/** A labelled pill. Can be struck through at `cross`. */
export function Chip({ x, y, t, at, text, color = C.teal, icon, cross, out = 1e9, size = 30, fill, ink }: {
  x: number; y: number; t: number; at: number; text: string; color?: string; icon?: string; cross?: number; out?: number; size?: number; fill?: string; ink?: string;
}) {
  const p = pop(t, at, 12, 170);
  const o = 1 - prog(t, out, 0.35);
  if (p <= 0 || o <= 0) return null;
  const w = text.length * size * 0.56 + (icon ? 96 : 56);
  const h = size * 2.1;
  const k = cross !== undefined ? prog(t, cross, 0.35) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill ?? C.paper} stroke={color} strokeWidth={4} />
      {icon ? <Icon name={icon} x={-w / 2 + 44} y={0} s={size / 44} color={color} sw={5} /> : null}
      <text x={icon ? -w / 2 + 80 : 0} y={size * 0.36} textAnchor={icon ? "start" : "middle"} fontFamily={FONT} fontWeight={700} fontSize={size} fill={ink ?? C.ink} opacity={1 - k * 0.5}>{text}</text>
      {k > 0 ? <line x1={-w / 2 + 14} y1={0} x2={-w / 2 + 14 + (w - 28) * k} y2={0} stroke={C.vermilion} strokeWidth={7} strokeLinecap="round" /> : null}
    </g>
  );
}

/** Words that arrive one by one in step with how they are spoken in a line.
    Rows are broken by an estimate; within a row the browser spaces the words. */
export function Spoken({ x, y, t, id, from = 0, to, size = 64, color = C.ink, weight = 800, font = SERIF, anchor = "middle", maxW = 1500, highlight = [] as string[], hi = C.vermilion, out = 1e9 }: {
  x: number; y: number; t: number; id: string; from?: number; to?: number; size?: number; color?: string; weight?: number; font?: string; anchor?: "start" | "middle"; maxW?: number; highlight?: string[]; hi?: string; out?: number;
}) {
  const l = line(id);
  const words = l.words.slice(from, to);
  const o = 1 - prog(t, out, 0.4);
  if (o <= 0 || t < l.start + (words[0]?.s ?? 0) - 0.1) return null;
  const rows: (typeof words)[] = [[]];
  let len = 0;
  for (const w of words) {
    const ww = (w.w.length + 1) * size * 0.5;
    if (len + ww > maxW && rows[rows.length - 1].length) {
      rows.push([]);
      len = 0;
    }
    rows[rows.length - 1].push(w);
    len += ww;
  }
  return (
    <g opacity={o}>
      {rows.map((r, ri) => {
        const rp = prog(t, l.start + r[0].s - 0.05, 0.3);
        return (
          <text key={ri} x={x} y={y + ri * size * 1.2 + (1 - rp) * 14} textAnchor={anchor} fontFamily={font} fontWeight={weight} fontSize={size}>
            {r.map((w, i) => {
              const p = prog(t, l.start + w.s - 0.05, 0.25);
              const isHi = highlight.some((h) => w.w.toLowerCase().replace(/[^a-z0-9%]/g, "").startsWith(h));
              return (
                <tspan key={i} fill={isHi ? hi : color} fillOpacity={p}>
                  {(i ? " " : "") + w.w}
                </tspan>
              );
            })}
          </text>
        );
      })}
    </g>
  );
}

/** A block of text that rises in at `at`. */
export function Rise({ x, y, t, at, children, size = 56, color = C.ink, weight = 800, font = SERIF, anchor = "middle", out = 1e9, dur = 0.5 }: {
  x: number; y: number; t: number; at: number; children: React.ReactNode; size?: number; color?: string; weight?: number; font?: string; anchor?: "start" | "middle" | "end"; out?: number; dur?: number;
}) {
  const p = prog(t, at, dur);
  const o = 1 - prog(t, out, 0.4);
  if (p <= 0 || o <= 0) return null;
  return (
    <text x={x} y={y + (1 - p) * 24} textAnchor={anchor} fontFamily={font} fontWeight={weight} fontSize={size} fill={color} opacity={p * o}>
      {children}
    </text>
  );
}

/** The chapter's lower third: who, where, when. */
export function LowerThird({ t, at, org, role, when, out, dark }: { t: number; at: number; org: string; role: string; when: string; out: number; dark?: boolean }) {
  const p = prog(t, at, 0.6);
  const o = 1 - prog(t, out, 0.5);
  if (p <= 0 || o <= 0) return null;
  const w = Math.max(org.length * 26, role.length * 17, when.length * 15) + 110;
  const ink = dark ? C.paper : C.ink;
  return (
    <g transform={`translate(${96 - (1 - p) * 60} 870)`} opacity={p * o}>
      <rect x={0} y={0} width={w} height={136} rx={18} fill={dark ? "rgba(15,18,35,.72)" : "rgba(251,247,239,.9)"} />
      <rect x={0} y={0} width={10} height={136} rx={5} fill={C.marigold} />
      <text x={36} y={50} fontFamily={SERIF} fontWeight={700} fontSize={40} fill={ink}>{org}</text>
      <text x={36} y={88} fontFamily={FONT} fontWeight={600} fontSize={26} fill={ink} opacity={0.85}>{role}</text>
      <text x={36} y={120} fontFamily={FONT} fontWeight={600} fontSize={22} fill={dark ? C.marigold : C.teal} letterSpacing={1}>{when}</text>
    </g>
  );
}

/** The chapter title that opens each chapter, big and brief. */
export function ChapterTitle({ t, at, n, title, out, dark }: { t: number; at: number; n: number; title: string; out: number; dark?: boolean }) {
  const p = prog(t, at, 0.7);
  const o = 1 - prog(t, out, 0.5);
  if (p <= 0 || o <= 0) return null;
  const ink = dark ? C.paper : C.ink;
  return (
    <g opacity={p * o} transform={`translate(96 ${140 - (1 - p) * 30})`}>
      <text x={0} y={0} fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={6} fill={C.marigold}>{`CHAPTER ${String(n).padStart(2, "0")}`}</text>
      <text x={0} y={70} fontFamily={SERIF} fontWeight={700} fontSize={64} fill={ink}>{title}</text>
      <rect x={0} y={96} width={140 * p} height={6} rx={3} fill={C.marigold} />
    </g>
  );
}

/** A lesson card: a quotation that the voice is saying. */
export function Lesson({ t, at, out, kicker, children, x = 960, y = 540, w = 1240, h = 300 }: { t: number; at: number; out: number; kicker: string; children: React.ReactNode; x?: number; y?: number; w?: number; h?: number }) {
  const p = pop(t, at, 14, 120);
  const o = 1 - prog(t, out, 0.4);
  if (p <= 0 || o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * p})`} opacity={clamp01(p) * o}>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={30} fill="#000" opacity={0.2} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={30} fill={C.paper} />
      <text x={-w / 2 + 60} y={-h / 2 + 70} fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={6} fill={C.vermilion}>{kicker}</text>
      <text x={-w / 2 + 40} y={-h / 2 + 150} fontFamily={SERIF} fontWeight={700} fontSize={160} fill={C.marigold} opacity={0.35}>“</text>
      {children}
    </g>
  );
}

/** A path that draws itself between `at` and `at + dur`. */
export function Draw({ d, t, at, dur = 0.8, color = C.ink, w = 6, dash, out = 1e9, cap = "round" as const }: { d: string; t: number; at: number; dur?: number; color?: string; w?: number; dash?: string; out?: number; cap?: "round" | "butt" }) {
  const p = prog(t, at, dur);
  const o = 1 - prog(t, out, 0.4);
  if (p <= 0 || o <= 0) return null;
  return (
    <g opacity={o}>
      {dash ? (
        <>
          <mask id={`m${Math.round(at * 1000)}${d.length}`}>
            <path d={d} stroke="#fff" strokeWidth={w + 6} fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap={cap} />
          </mask>
          <path d={d} stroke={color} strokeWidth={w} fill="none" strokeDasharray={dash} strokeLinecap={cap} mask={`url(#m${Math.round(at * 1000)}${d.length})`} />
        </>
      ) : (
        <path d={d} stroke={color} strokeWidth={w} fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap={cap} strokeLinejoin="round" />
      )}
    </g>
  );
}

/** A trend line that rises (or falls) as it is said. */
export function Trend({ x, y, w = 520, h = 240, t, at, dir = "up", color = C.teal, label, dur = 1.1 }: { x: number; y: number; w?: number; h?: number; t: number; at: number; dir?: "up" | "down"; color?: string; label?: string; dur?: number }) {
  const p = prog(t, at, dur);
  const a = prog(t, at - 0.3, 0.3);
  if (a <= 0) return null;
  const pts = [0, 0.18, 0.3, 0.46, 0.6, 0.78, 1].map((k, i) => [k * w, (dir === "up" ? 1 : 0) * h - (dir === "up" ? 1 : -1) * h * (k * 0.85 + [0, 0.06, -0.03, 0.08, 0.02, 0.07, 0.1][i])]);
  const d = "M " + pts.map((q) => q.join(" ")).join(" L ");
  const n = Math.floor(p * (pts.length - 1));
  const head = pts[Math.min(pts.length - 1, n + 1)];
  const prev = pts[n];
  const k = p * (pts.length - 1) - n;
  const hx = lerp(prev[0], head[0], k), hy = lerp(prev[1], head[1], k);
  return (
    <g transform={`translate(${x} ${y})`} opacity={a}>
      <line x1={0} y1={h + 10} x2={w} y2={h + 10} stroke={C.line} strokeWidth={4} />
      <path d={d} stroke={color} strokeWidth={10} fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap="round" strokeLinejoin="round" />
      {p > 0 ? <circle cx={hx} cy={hy} r={14} fill={color} /> : null}
      {label ? (
        <text x={0} y={h + 56} fontFamily={FONT} fontWeight={700} fontSize={30} fill={C.ink}>{label}</text>
      ) : null}
    </g>
  );
}

/** A soft panel behind graphics so they read over any scene. */
export function Panel({ x, y, w, h, t, at, out = 1e9, fill = "rgba(251,247,239,.94)", r = 28 }: { x: number; y: number; w: number; h: number; t: number; at: number; out?: number; fill?: string; r?: number }) {
  const p = easeOut(clamp01((t - at) / 0.45));
  const o = 1 - prog(t, out, 0.4);
  if (p <= 0 || o <= 0) return null;
  return (
    <g opacity={p * o}>
      <rect x={x + 8} y={y + 12 + (1 - p) * 30} width={w} height={h} rx={r} fill="#000" opacity={0.16} />
      <rect x={x} y={y + (1 - p) * 30} width={w} height={h} rx={r} fill={fill} />
    </g>
  );
}

/** A pop-in wrapper: scales its children in around (x, y). */
export function Pop({ x, y, t, at, out = 1e9, children, s = 1 }: { x: number; y: number; t: number; at: number; out?: number; children: React.ReactNode; s?: number }) {
  const p = pop(t, at);
  const o = 1 - prog(t, out, 0.35);
  if (p <= 0 || o <= 0) return null;
  return <g transform={`translate(${x} ${y}) scale(${p * s})`} opacity={clamp01(p * 1.5) * o}>{children}</g>;
}

/** Fades children in at `at` and out at `out`. */
export function Fade({ t, at, out = 1e9, dur = 0.5, children }: { t: number; at: number; out?: number; dur?: number; children: React.ReactNode }) {
  const o = prog(t, at, dur) * (1 - prog(t, out, dur));
  if (o <= 0) return null;
  return <g opacity={o}>{children}</g>;
}
