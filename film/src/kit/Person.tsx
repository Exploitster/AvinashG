/* An illustrated person with real joints: hips, knees, shoulders, elbows,
   a head that tilts, eyes that blink. Scenes pose it and move it, so the
   character walks, sits, points, climbs and carries a pack as the story
   says so, instead of a stick figure sliding about.

   Angles are in degrees. For a limb, `a` swings the upper part forward
   (positive) or back, and `b` bends the joint: knees bend back, elbows bend
   forward. The figure faces right; `facing: -1` mirrors it. Its origin is
   between the feet, on the ground. */
import React from "react";

export type Limb = { a: number; b: number };
export type Pose = {
  lean: number; head: number; bob: number;
  armF: Limb; armB: Limb; legF: Limb; legB: Limb;
  hipY?: number; // set when sitting: hip height above the ground
};

export type Look = {
  skin: string; hair: string; hairStyle: "wavy" | "short" | "long" | "bun" | "cap";
  shirt: string; pants: string; shoes: string;
  glasses?: boolean; jacket?: string; pack?: boolean; satchel?: boolean; apron?: string; lanyard?: string;
};

export const ME: Look = {
  skin: "#9a6442", hair: "#17110e", hairStyle: "wavy", shirt: "#f4f1ea", pants: "#2b3245", shoes: "#1c1c22", glasses: true,
};

const THIGH = 96, SHIN = 94, TORSO = 150, UPPER = 78, FORE = 72;

export const STAND: Pose = {
  lean: 0, head: 0, bob: 0,
  armF: { a: 6, b: 8 }, armB: { a: -6, b: 8 }, legF: { a: 3, b: 0 }, legB: { a: -3, b: 0 },
};

export const mix = (p: Pose, q: Pose, k: number): Pose => {
  const l = (x: number, y: number) => x + (y - x) * k;
  const limb = (a: Limb, b: Limb) => ({ a: l(a.a, b.a), b: l(a.b, b.b) });
  return {
    lean: l(p.lean, q.lean), head: l(p.head, q.head), bob: l(p.bob, q.bob),
    armF: limb(p.armF, q.armF), armB: limb(p.armB, q.armB), legF: limb(p.legF, q.legF), legB: limb(p.legB, q.legB),
    hipY: p.hipY === undefined && q.hipY === undefined ? undefined : l(p.hipY ?? legsH(p), q.hipY ?? legsH(q)),
  };
};

/** One step of a walk; `phase` advances 2π per stride pair. */
export function walk(phase: number, carry = false): Pose {
  const s = Math.sin(phase), c = Math.cos(phase);
  return {
    lean: carry ? 8 : 3, head: carry ? -4 : 0, bob: -5 * Math.abs(c),
    legF: { a: 26 * s, b: 8 + 34 * Math.max(0, Math.sin(phase + 1.6)) },
    legB: { a: -26 * s, b: 8 + 34 * Math.max(0, Math.sin(phase + 1.6 + Math.PI)) },
    armF: carry ? { a: 28, b: 70 } : { a: -22 * s, b: 18 },
    armB: carry ? { a: 24, b: 76 } : { a: 22 * s, b: 18 },
  };
}

export const SIT: Pose = {
  lean: -4, head: 0, bob: 0, hipY: 118,
  legF: { a: 88, b: 88 }, legB: { a: 84, b: 86 }, armF: { a: 30, b: 50 }, armB: { a: 24, b: 50 },
};
export const TYPE: Pose = { ...SIT, lean: 6, head: 6, armF: { a: 52, b: 52 }, armB: { a: 48, b: 56 } };
export const POINT: Pose = { ...STAND, armF: { a: 98, b: 4 }, head: -4 };
export const WAVE = (t: number): Pose => ({ ...STAND, armF: { a: 160, b: 30 + 22 * Math.sin(t * 9) }, head: -3 });
export const THUMB: Pose = { ...STAND, lean: -3, armF: { a: 84, b: 4 }, head: -2 };
export const CHEER: Pose = { ...STAND, armF: { a: 165, b: 12 }, armB: { a: 160, b: 14 }, head: -10, bob: -4 };
export const THINK: Pose = { ...STAND, armF: { a: 40, b: 128 }, armB: { a: 18, b: 60 }, head: 6 };
export const PRESENT: Pose = { ...STAND, armF: { a: 74, b: 18 }, armB: { a: -4, b: 10 }, head: -2 };
export const STRAPS: Pose = { ...STAND, armF: { a: 22, b: 96 }, armB: { a: 18, b: 100 } };
export const PHONE: Pose = { ...STAND, armF: { a: 40, b: 104 }, head: 12 };
export const STEP_UP: Pose = { ...STAND, lean: 10, legF: { a: 62, b: 70 }, legB: { a: -6, b: 4 }, armF: { a: 60, b: 30 }, armB: { a: -20, b: 20 } };

function legsH(p: Pose) {
  const h = (l: Limb) => THIGH * Math.cos((l.a * Math.PI) / 180) + SHIN * Math.cos(((l.a - l.b) * Math.PI) / 180);
  return Math.max(h(p.legF), h(p.legB));
}

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

function Leg({ l, pants, shoes, back }: { l: Limb; pants: string; shoes: string; back?: boolean }) {
  const c = back ? shade(pants, 0.78) : pants;
  return (
    <g transform={`rotate(${-l.a})`}>
      <line x1={0} y1={0} x2={0} y2={THIGH} stroke={c} strokeWidth={36} strokeLinecap="round" />
      <g transform={`translate(0 ${THIGH}) rotate(${l.b})`}>
        <line x1={0} y1={0} x2={0} y2={SHIN} stroke={c} strokeWidth={31} strokeLinecap="round" />
        <g transform={`translate(0 ${SHIN}) rotate(${l.a - l.b})`}>
          <path d="M -16 -6 Q -18 12 -6 14 L 34 14 Q 40 14 38 6 Q 30 -6 10 -8 Z" fill={back ? shade(shoes, 0.8) : shoes} />
          <rect x={-16} y={10} width={56} height={5} rx={2.5} fill="#e9e4da" opacity={0.85} />
        </g>
      </g>
    </g>
  );
}

function Arm({ l, sleeve, skin, back, long }: { l: Limb; sleeve: string; skin: string; back?: boolean; long?: boolean }) {
  const s = back ? shade(sleeve, 0.8) : sleeve;
  const k = back ? shade(skin, 0.85) : skin;
  return (
    <g transform={`rotate(${-l.a})`}>
      <line x1={0} y1={0} x2={0} y2={UPPER} stroke={s} strokeWidth={30} strokeLinecap="round" />
      <g transform={`translate(0 ${UPPER}) rotate(${-l.b})`}>
        <line x1={0} y1={0} x2={0} y2={FORE} stroke={long ? s : k} strokeWidth={25} strokeLinecap="round" />
        {long ? <line x1={0} y1={FORE - 8} x2={0} y2={FORE} stroke={k} strokeWidth={22} strokeLinecap="round" /> : null}
        <circle cx={0} cy={FORE + 6} r={14} fill={k} />
      </g>
    </g>
  );
}

function Hair({ style, color }: { style: Look["hairStyle"]; color: string }) {
  if (style === "wavy")
    return (
      <path fill={color} d="M -46 6 Q -54 -30 -30 -48 Q -24 -62 -2 -60 Q 10 -70 26 -60 Q 46 -60 50 -40 Q 58 -26 48 -14 Q 40 -24 30 -22 Q 20 -30 6 -24 Q -6 -30 -16 -22 Q -22 -10 -26 4 Q -34 0 -36 14 Z" />
    );
  if (style === "short")
    return <path fill={color} d="M -46 4 Q -50 -40 -10 -52 Q 30 -58 48 -30 Q 50 -18 44 -16 Q 20 -30 -20 -22 Q -28 -8 -30 8 Z" />;
  if (style === "cap")
    return (
      <g>
        <path fill={color} d="M -46 -6 Q -44 -54 2 -56 Q 46 -54 48 -10 Z" />
        <path fill={color} d="M 30 -16 L 78 -12 Q 80 -6 74 -4 L 30 -6 Z" />
      </g>
    );
  if (style === "bun")
    return (
      <g fill={color}>
        <circle cx={-34} cy={-46} r={20} />
        <path d="M -48 14 Q -54 -44 0 -52 Q 44 -54 50 -22 Q 30 -34 -10 -26 Q -26 -6 -26 22 Z" />
      </g>
    );
  return <path fill={color} d="M -50 60 Q -60 -46 0 -54 Q 48 -56 52 -20 Q 30 -34 -6 -26 Q -24 0 -24 40 Q -30 62 -50 60 Z" />;
}

export function Person({ x, y, s = 1, facing = 1, pose = STAND, look = ME, t = 0, smile = 1, talk = 0, seed = 0, opacity = 1 }: {
  x: number; y: number; s?: number; facing?: number; pose?: Pose; look?: Look; t?: number; smile?: number; talk?: number; seed?: number; opacity?: number;
}) {
  const hip = (pose.hipY ?? legsH(pose)) - pose.bob;
  const blink = ((t + seed * 1.7) % 3.6) < 0.12 ? 0.12 : 1;
  const mouthOpen = talk > 0 ? 3 + 5 * Math.abs(Math.sin(t * 14 + seed)) * talk : 0;
  const top = look.jacket ?? look.shirt;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} opacity={opacity}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.14} />
      <g transform={`translate(0 ${-hip})`}>
        <g transform={`rotate(${pose.lean})`}>
          {look.pack ? (
            <g transform={`translate(-46 ${-TORSO + 6})`}>
              <rect x={-44} y={-18} width={70} height={150} rx={22} fill="#c8562e" />
              <rect x={-40} y={60} width={62} height={44} rx={12} fill="#a9431f" />
              <rect x={-48} y={-46} width={80} height={30} rx={15} fill="#3d6b52" />
              <line x1={-36} y1={-31} x2={24} y2={-31} stroke="#2c4f3b" strokeWidth={3} />
            </g>
          ) : null}
          <g transform={`translate(0 0)`}><Leg l={pose.legB} pants={look.pants} shoes={look.shoes} back /></g>
          <g transform={`translate(0 ${-TORSO + 14})`}><Arm l={pose.armB} sleeve={top} skin={look.skin} back long={!!look.jacket} /></g>
          {/* torso */}
          <path d={`M -36 0 Q -42 ${-TORSO / 2} -34 ${-TORSO + 6} Q 0 ${-TORSO - 16} 34 ${-TORSO + 6} Q 42 ${-TORSO / 2} 36 0 Z`} fill={top} />
          {look.jacket ? (
            <g>
              <path d={`M 4 ${-TORSO + 2} L 18 ${-TORSO + 70} L 8 -4 L -2 -4 Z`} fill={look.shirt} />
              <path d={`M 4 ${-TORSO + 2} L 22 ${-TORSO + 40} L 10 ${-TORSO + 56}`} fill="none" stroke={shade(look.jacket, 0.7)} strokeWidth={3} />
            </g>
          ) : (
            <path d={`M -2 ${-TORSO + 2} Q 10 ${-TORSO + 18} 22 ${-TORSO + 4}`} fill="none" stroke={shade(look.shirt, 0.82)} strokeWidth={4} />
          )}
          {look.apron ? <path d={`M -30 ${-TORSO + 50} L 32 ${-TORSO + 50} L 36 10 L -34 10 Z`} fill={look.apron} /> : null}
          {look.lanyard ? (
            <g>
              <path d={`M -10 ${-TORSO + 4} L 6 ${-TORSO + 64} L 22 ${-TORSO + 4}`} fill="none" stroke={look.lanyard} strokeWidth={4} />
              <rect x={-4} y={-TORSO + 60} width={22} height={28} rx={3} fill="#fff" stroke={look.lanyard} strokeWidth={2} />
            </g>
          ) : null}
          {look.pack ? (
            <path d={`M -20 ${-TORSO + 2} Q 14 ${-TORSO + 50} 8 ${-TORSO + 110}`} fill="none" stroke="#7a2e14" strokeWidth={9} strokeLinecap="round" />
          ) : null}
          {look.satchel ? (
            <g>
              <path d={`M -22 ${-TORSO + 4} L 30 ${-30}`} stroke="#6b4a2d" strokeWidth={8} />
              <rect x={14} y={-46} width={46} height={36} rx={8} fill="#8a5d36" />
            </g>
          ) : null}
          {/* neck and head */}
          <rect x={-9} y={-TORSO - 20} width={20} height={26} rx={8} fill={shade(look.skin, 0.9)} />
          <g transform={`translate(6 ${-TORSO - 60}) rotate(${pose.head})`}>
            <ellipse cx={-30} cy={6} rx={9} ry={13} fill={shade(look.skin, 0.92)} />
            <ellipse cx={0} cy={0} rx={44} ry={48} fill={look.skin} />
            <Hair style={look.hairStyle} color={look.hair} />
            {/* face, three-quarters to the right */}
            <g transform={`translate(0 ${-4})`}>
              <path d="M 4 -14 q 9 -5 18 0 M 30 -14 q 7 -4 13 0" stroke={look.hair} strokeWidth={4} fill="none" strokeLinecap="round" />
              <ellipse cx={14} cy={0} rx={4.5} ry={5.5 * blink} fill="#1a1412" />
              <ellipse cx={36} cy={0} rx={4} ry={5 * blink} fill="#1a1412" />
              {look.glasses ? (
                <g fill="none" stroke="#141414" strokeWidth={4}>
                  <rect x={1} y={-10} width={26} height={19} rx={4} />
                  <rect x={30} y={-10} width={18} height={19} rx={4} />
                  <line x1={27} y1={-3} x2={30} y2={-3} />
                  <line x1={1} y1={-4} x2={-26} y2={-2} />
                </g>
              ) : null}
              <path d="M 44 6 q 6 8 -2 12" stroke={shade(look.skin, 0.75)} strokeWidth={3} fill="none" strokeLinecap="round" />
              {mouthOpen > 0 ? (
                <ellipse cx={26} cy={28} rx={10} ry={mouthOpen} fill="#5a2420" />
              ) : (
                <path d={`M 12 ${24} Q 26 ${24 + 10 * smile} 40 ${22}`} stroke="#4a1f1a" strokeWidth={4} fill={smile > 0.7 ? "#fff" : "none"} strokeLinecap="round" />
              )}
            </g>
          </g>
          <g transform={`translate(0 ${-TORSO + 14})`}><Arm l={pose.armF} sleeve={top} skin={look.skin} long={!!look.jacket} /></g>
          <Leg l={pose.legF} pants={look.pants} shoes={look.shoes} />
        </g>
      </g>
    </g>
  );
}

/** Other people in the story: teammates, guests, customers. Varied, never the same twice in a row. */
export const CAST: Look[] = [
  { skin: "#c58c62", hair: "#2a1d16", hairStyle: "long", shirt: "#2f7d74", pants: "#26324a", shoes: "#2b2b2b" },
  { skin: "#7a4b2e", hair: "#111", hairStyle: "short", shirt: "#e0a23a", pants: "#3a3a46", shoes: "#3a2a20" },
  { skin: "#e0b48a", hair: "#4a2f1d", hairStyle: "bun", shirt: "#d4553c", pants: "#2c3a5a", shoes: "#222" },
  { skin: "#8d5a3b", hair: "#1a1a1a", hairStyle: "cap", shirt: "#4561a8", pants: "#2f2f2f", shoes: "#1f1f1f" },
  { skin: "#b07a52", hair: "#20150f", hairStyle: "short", shirt: "#6e4fa0", pants: "#2a2a35", shoes: "#2b2b2b" },
  { skin: "#d9a27a", hair: "#3b2416", hairStyle: "long", shirt: "#8fb35a", pants: "#36404f", shoes: "#2b2b2b" },
];
