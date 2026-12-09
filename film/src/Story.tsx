/* The whole film: every chapter's scene on one clock, crossfading into the
   next as its first line approaches, with each narration line placed where
   the timeline says it starts. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CHAPTERS, FPS, T, W, H, prog } from "./lib/clock";
import { C } from "./kit/world";
import { SceneProps } from "./scenes/common";
import { Open, Beyond } from "./scenes/trip";
import { Pune, Fest, Aiesec, Turn } from "./scenes/early";
import { Yapita, Cordelia, Chat360 } from "./scenes/work";
import { Nosh, Fusion, Now, Close } from "./scenes/later";

const SCENES: Record<string, React.FC<SceneProps>> = {
  open: Open, pune: Pune, fest: Fest, aiesec: Aiesec, turn: Turn, yapita: Yapita, cordelia: Cordelia,
  chat360: Chat360, nosh: Nosh, fusion: Fusion, beyond: Beyond, now: Now, close: Close,
};

const FADE = 0.8;
/** When each chapter's picture arrives: just after the previous chapter's last word. */
const arrive = CHAPTERS.map((c, i) => (i === 0 ? -1 : CHAPTERS[i - 1].end + 0.15));

/** Chapter card, top left: where and when this part of the story happened. */
function Card({ t, i }: { t: number; i: number }) {
  const c = CHAPTERS[i];
  if (c.id === "close") return null;
  const at = Math.max(arrive[i] + 0.3, 0.4);
  const out = c.start + 4.6;
  const p = prog(t, at, 0.6);
  const o = 1 - prog(t, out, 0.5);
  if (p <= 0 || o <= 0) return null;
  const w = Math.max(c.head.length * 24, c.sub.length * 15, c.when.length * 14, c.title.length * 13) + 96;
  return (
    <g transform={`translate(${72 - (1 - p) * 50} 64)`} opacity={p * o}>
      <rect x={6} y={10} width={w} height={176} rx={22} fill="#000" opacity={0.16} />
      <rect x={0} y={0} width={w} height={176} rx={22} fill="rgba(251,247,239,.95)" />
      <rect x={0} y={0} width={10} height={176} rx={5} fill={C.marigold} />
      <text x={36} y={44} fontFamily="Inter" fontWeight={800} fontSize={18} letterSpacing={4} fill={C.vermilion}>
        {`${String(i + 1).padStart(2, "0")} · ${c.title.toUpperCase()}`}
      </text>
      <text x={36} y={96} fontFamily="Fraunces" fontWeight={700} fontSize={42} fill={C.ink}>{c.head}</text>
      <text x={36} y={132} fontFamily="Inter" fontWeight={600} fontSize={24} fill={C.ink} opacity={0.85}>{c.sub}</text>
      <text x={36} y={162} fontFamily="Inter" fontWeight={700} fontSize={20} fill={C.teal} letterSpacing={1}>{c.when}</text>
    </g>
  );
}

export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fadeOut = prog(t, T.total - 1.6, 1.4);
  return (
    <AbsoluteFill style={{ backgroundColor: C.cream }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {CHAPTERS.map((c, i) => {
          const from = arrive[i];
          const until = i + 1 < CHAPTERS.length ? arrive[i + 1] + FADE : 1e9;
          if (t < from || t > until) return null;
          const Scene = SCENES[c.id];
          const o = i === 0 ? 1 : prog(t, from, FADE, (x) => x);
          return (
            <g key={c.id} opacity={o}>
              <Scene t={t} c={c} />
            </g>
          );
        })}
        {CHAPTERS.map((c, i) => <Card key={c.id} t={t} i={i} />)}
        {fadeOut > 0 ? <rect x={0} y={0} width={W} height={H} fill={C.ink} opacity={fadeOut} /> : null}
      </svg>
      {CHAPTERS.flatMap((c) =>
        c.lines.map((l) => (
          <Sequence key={l.id} from={Math.round(l.start * FPS)} durationInFrames={Math.ceil((l.dur + 0.1) * FPS)} layout="none">
            <Audio src={staticFile(`audio/${l.id}.mp3`)} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
};
