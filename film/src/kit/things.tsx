/* Vehicles, devices and small props. Wheels turn with distance travelled,
   so a vehicle's wheels stop when it stops. */
import React from "react";
import { C } from "./world";
import { rnd } from "../lib/clock";

function Wheel({ x, y, r, turn, hub = "#c9c9c9" }: { x: number; y: number; r: number; turn: number; hub?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle r={r} fill="#1c1c1f" />
      <circle r={r * 0.55} fill={hub} />
      {[0, 60, 120].map((a) => (
        <line key={a} x1={0} y1={-r * 0.5} x2={0} y2={r * 0.5} stroke="#777" strokeWidth={4} transform={`rotate(${a})`} />
      ))}
    </g>
  );
}

/** An Indian Railways-style train: a loco and coaches. `dist` is how far it has travelled, in px. */
export function Train({ x, y, s = 1, dist = 0, cars = 4, color = "#2c4f8c", stripe = C.marigold, faces = [] as number[], night }: { x: number; y: number; s?: number; dist?: number; cars?: number; color?: string; stripe?: string; faces?: number[]; night?: boolean }) {
  const turn = (dist / (2 * Math.PI * 22)) * 360;
  const L = 420;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: cars }, (_, i) => {
        const cx = -i * (L + 16);
        const loco = i === 0;
        return (
          <g key={i} transform={`translate(${cx} 0)`}>
            <rect x={-L} y={-190} width={L} height={160} rx={loco ? 40 : 14} fill={loco ? "#b63a2b" : color} />
            {loco ? <path d={`M -40 -190 Q 10 -170 6 -60 L -40 -30 Z`} fill="#8f2a1f" /> : null}
            <rect x={-L} y={-80} width={L} height={14} fill={stripe} />
            {Array.from({ length: loco ? 2 : 6 }, (_, k) => {
              const wx = loco ? -150 + k * 70 : -L + 26 + k * 66;
              const lit = night ? "#ffd27a" : "#cfe6f2";
              return (
                <g key={k}>
                  <rect x={wx} y={-168} width={46} height={52} rx={8} fill={lit} opacity={night ? 0.9 : 1} />
                  <line x1={wx} y1={-150} x2={wx + 46} y2={-150} stroke="#fff" strokeWidth={2} opacity={0.6} />
                  {faces.includes(i * 10 + k) ? (
                    <g>
                      <circle cx={wx + 23} cy={-138} r={12} fill="#9a6442" />
                      <path d={`M ${wx + 9} ${-140} Q ${wx + 14} ${-160} ${wx + 30} ${-156} Q ${wx + 40} ${-150} ${wx + 36} ${-144}`} fill="#17110e" />
                    </g>
                  ) : null}
                </g>
              );
            })}
            {loco ? <circle cx={-12} cy={-100} r={10} fill="#ffe7a0" /> : null}
            <rect x={-L + 10} y={-30} width={L - 20} height={12} fill="#222" />
            <Wheel x={-L + 70} y={-6} r={22} turn={turn} />
            <Wheel x={-L + 130} y={-6} r={22} turn={turn} />
            <Wheel x={-130} y={-6} r={22} turn={turn} />
            <Wheel x={-70} y={-6} r={22} turn={turn} />
          </g>
        );
      })}
    </g>
  );
}

export function Rails({ y, color = "#6b6257", dist = 0 }: { y: number; color?: string; dist?: number }) {
  const off = dist % 60;
  return (
    <g>
      <rect x={-200} y={y + 4} width={2400} height={30} fill="#8a7d6b" />
      {Array.from({ length: 42 }, (_, i) => (
        <rect key={i} x={-200 + i * 60 - off} y={y + 6} width={30} height={18} fill="#5a4a3a" />
      ))}
      <rect x={-200} y={y} width={2400} height={8} fill={color} />
    </g>
  );
}

/** A Rajasthan highway goods truck: painted cab, tarp, and the slogan on the tailboard. Faces right. */
export function Truck({ x, y, s = 1, dist = 0, door = 0, driver = true, rider = 0 }: { x: number; y: number; s?: number; dist?: number; door?: number; driver?: boolean; rider?: number }) {
  const turn = (dist / (2 * Math.PI * 40)) * 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* load body */}
      <rect x={-520} y={-300} width={380} height={240} rx={10} fill="#d9662c" />
      <path d="M -520 -300 Q -330 -360 -140 -300 Z" fill="#6f8f3e" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={-506 + i * 62} y={-286} width={10} height={210} fill="#b94e1d" />
      ))}
      <rect x={-520} y={-120} width={380} height={30} fill="#f2c94c" />
      <text x={-330} y={-98} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#7a1f12" letterSpacing={3}>HORN OK PLEASE</text>
      {/* cab */}
      <path d="M -130 -60 L -130 -250 Q -128 -270 -100 -270 L 20 -270 Q 60 -268 70 -230 L 96 -120 L 96 -60 Z" fill="#f2a33a" />
      <path d="M -112 -250 L 16 -250 Q 42 -248 50 -220 L 66 -150 L -112 -150 Z" fill="#cfe6f2" />
      {driver ? (
        <g>
          <circle cx={-10} cy={-196} r={22} fill="#7a4b2e" />
          <path d="M -32 -204 Q -30 -230 -6 -228 Q 16 -226 14 -206 Z" fill="#fff" />
          <rect x={-34} y={-176} width={48} height={30} rx={10} fill="#fff" />
        </g>
      ) : null}
      {rider > 0 ? (
        <g opacity={rider}>
          <circle cx={-78} cy={-192} r={22} fill="#9a6442" />
          <path d="M -100 -196 Q -100 -224 -76 -222 Q -52 -222 -54 -200 Q -66 -212 -80 -206 Q -92 -212 -100 -196 Z" fill="#17110e" />
          <rect x={-74} y={-200} width={20} height={11} rx={3} fill="none" stroke="#111" strokeWidth={3} />
          <rect x={-104} y={-172} width={50} height={26} rx={10} fill="#f4f1ea" />
        </g>
      ) : null}
      {/* door opens toward the viewer */}
      <g transform={`translate(-120 -150) scale(${1 - door * 0.75} 1)`}>
        <rect x={0} y={0} width={150} height={90} fill="#e0892a" />
        <rect x={110} y={30} width={26} height={8} rx={4} fill="#7a4b1f" />
      </g>
      <path d="M -130 -280 Q -20 -310 70 -280" stroke="#e0533d" strokeWidth={10} fill="none" />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx={-110 + i * 40} cy={-288} r={6} fill={["#e0533d", "#1f7a7a", "#f2c94c", "#4561a8", "#e0533d"][i]} />
      ))}
      <rect x={76} y={-112} width={30} height={20} rx={4} fill="#ffe7a0" />
      <rect x={-530} y={-64} width={640} height={22} fill="#333" />
      <rect x={-150} y={-44} width={14} height={30} fill="#222" />
      <rect x={-150} y={-30} width={10} height={20} fill="#e0533d" />
      <Wheel x={-440} y={-20} r={40} turn={turn} />
      <Wheel x={-330} y={-20} r={40} turn={turn} />
      <Wheel x={20} y={-20} r={40} turn={turn} />
      {/* step */}
      <rect x={-96} y={-40} width={50} height={10} fill="#555" />
    </g>
  );
}

/** An overnight sleeper bus, facing right. `door` opens it; `faces` puts people at windows. */
export function Bus({ x, y, s = 1, dist = 0, door = 0, night = true, faces = [] as number[], me = -1 }: { x: number; y: number; s?: number; dist?: number; door?: number; night?: boolean; faces?: number[]; me?: number }) {
  const turn = (dist / (2 * Math.PI * 38)) * 360;
  const lit = night ? "#ffd27a" : "#cfe6f2";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-640} y={-330} width={720} height={290} rx={34} fill="#f6efe3" />
      <rect x={-640} y={-150} width={720} height={36} fill="#1f7a7a" />
      <rect x={-640} y={-110} width={720} height={14} fill={C.marigold} />
      <text x={-300} y={-124} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#fff" letterSpacing={6}>SLEEPER · A/C</text>
      {Array.from({ length: 7 }, (_, k) => {
        const wx = -616 + k * 84;
        return (
          <g key={k}>
            <rect x={wx} y={-300} width={70} height={120} rx={10} fill={lit} opacity={night ? 0.85 : 1} />
            {faces.includes(k) || me === k ? (
              <g>
                <circle cx={wx + 35} cy={-224} r={20} fill={me === k ? "#9a6442" : ["#c58c62", "#7a4b2e", "#e0b48a"][k % 3]} />
                <path d={`M ${wx + 13} ${-228} Q ${wx + 18} ${-256} ${wx + 40} ${-252} Q ${wx + 60} ${-246} ${wx + 56} ${-232}`} fill="#17110e" />
                {me === k ? <rect x={wx + 20} y={-232} width={30} height={10} rx={3} fill="none" stroke="#111" strokeWidth={3} /> : null}
                <rect x={wx + 12} y={-204} width={46} height={24} rx={8} fill={me === k ? "#f4f1ea" : "#4561a8"} />
              </g>
            ) : null}
          </g>
        );
      })}
      {/* front */}
      <path d="M 20 -330 Q 80 -330 84 -260 L 84 -60 L 20 -60 Z" fill="#e7ddcb" />
      <rect x={-20} y={-300} width={92} height={150} rx={12} fill={lit} opacity={0.75} />
      {/* door, folding open */}
      <rect x={-26} y={-260} width={44} height={210} fill="#2a2a30" />
      <g transform={`translate(-26 -260) scale(${1 - door * 0.85} 1)`}>
        <rect x={0} y={0} width={44} height={210} fill="#d9cdb7" />
        <rect x={6} y={10} width={32} height={90} rx={4} fill={lit} opacity={0.7} />
      </g>
      <rect x={-40} y={-50} width={70} height={12} fill="#555" />
      <rect x={70} y={-120} width={22} height={18} rx={4} fill="#fff6c8" />
      {night ? <path d="M 92 -112 L 420 -60 L 420 -150 Z" fill="#fff6c8" opacity={0.18} /> : null}
      <Wheel x={-520} y={-30} r={38} turn={turn} />
      <Wheel x={-80} y={-30} r={38} turn={turn} />
    </g>
  );
}

export function Ship({ x, y, s = 1, t = 0 }: { x: number; y: number; s?: number; t?: number }) {
  const bob = Math.sin(t * 1.4) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <path d="M -520 -60 L 520 -60 L 440 60 L -470 60 Z" fill="#1d2b4f" />
      <rect x={-520} y={-80} width={1040} height={26} fill="#f6efe3" />
      <rect x={-460} y={-170} width={860} height={92} fill="#fff" />
      <rect x={-380} y={-250} width={680} height={82} fill="#fff" />
      <rect x={-280} y={-320} width={460} height={72} fill="#fff" />
      {[-170, -250, -320].map((yy, r) =>
        Array.from({ length: 22 - r * 6 }, (_, i) => <rect key={`${r}-${i}`} x={-440 + r * 90 + i * 38} y={yy + 22} width={22} height={18} rx={4} fill="#2f7fa6" opacity={0.8} />),
      )}
      <rect x={60} y={-400} width={90} height={82} rx={10} fill="#e0533d" />
      <rect x={60} y={-400} width={90} height={20} fill="#1d2b4f" />
      <text x={-40} y={-90} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#1d2b4f" letterSpacing={8}>CORDELIA</text>
    </g>
  );
}

/** A phone; its screen content is drawn in a 300x620 box. */
export function Phone({ x, y, s = 1, r = 0, children, glow }: { x: number; y: number; s?: number; r?: number; children?: React.ReactNode; glow?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {glow ? <rect x={-190} y={-350} width={380} height={700} rx={70} fill={glow} opacity={0.25} /> : null}
      <rect x={-170} y={-330} width={340} height={660} rx={52} fill="#15151b" />
      <rect x={-150} y={-310} width={300} height={620} rx={36} fill="#fff" />
      <g transform="translate(-150 -310)">{children}</g>
      <rect x={-46} y={-300} width={92} height={18} rx={9} fill="#15151b" />
    </g>
  );
}

export function Laptop({ x, y, s = 1, children, open = 1 }: { x: number; y: number; s?: number; children?: React.ReactNode; open?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`scale(1 ${Math.max(0.02, open)})`} style={{ transformOrigin: "0px 0px" }}>
        <g transform={`translate(0 0) scale(1 1)`}>
          <rect x={-190} y={-250} width={380} height={250} rx={14} fill="#2a2d36" />
          <rect x={-174} y={-236} width={348} height={222} rx={6} fill="#f7f9fc" />
          <g transform="translate(-174 -236)">{children}</g>
        </g>
      </g>
      <path d="M -230 0 L 230 0 L 210 18 L -210 18 Z" fill="#b9bec9" />
    </g>
  );
}

export function Monitor({ x, y, w = 520, h = 320, children }: { x: number; y: number; w?: number; h?: number; children?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 - 14} y={-h - 14} width={w + 28} height={h + 28} rx={16} fill="#22252d" />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill="#f7f9fc" />
      <g transform={`translate(${-w / 2} ${-h})`}>{children}</g>
      <rect x={-14} y={14} width={28} height={60} fill="#3a3d46" />
      <rect x={-90} y={70} width={180} height={12} rx={6} fill="#3a3d46" />
    </g>
  );
}

export function Bubble({ x, y, w = 240, h = 64, text, from = "left", color = "#eef1f6", ink = C.ink, size = 22, p = 1 }: { x: number; y: number; w?: number; h?: number; text: string; from?: "left" | "right"; color?: string; ink?: string; size?: number; p?: number }) {
  if (p <= 0) return null;
  const tail = from === "left" ? `M 14 ${h - 6} L -8 ${h + 10} L 34 ${h - 4} Z` : `M ${w - 14} ${h - 6} L ${w + 8} ${h + 10} L ${w - 34} ${h - 4} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p * 1.5)}>
      <rect x={0} y={0} width={w} height={h} rx={22} fill={color} />
      <path d={tail} fill={color} />
      <text x={20} y={h / 2 + size * 0.35} fontFamily="Inter" fontWeight={600} fontSize={size} fill={ink}>{text}</text>
    </g>
  );
}

/** A voice waveform. `noise` adds hiss; `human` rounds it into speech. */
export function Wave({ x, y, w = 600, h = 120, t, noise = 0, color = C.teal, bars = 48, live = 1 }: { x: number; y: number; w?: number; h?: number; t: number; noise?: number; color?: string; bars?: number; live?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: bars }, (_, i) => {
        const env = Math.sin((i / bars) * Math.PI);
        const v = env * (0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i * 0.55) * Math.cos(t * 2.3 + i * 0.21))) * live;
        const n = noise * (0.3 + 0.7 * rnd(Math.floor(t * 20) * 97 + i));
        const hh = Math.max(6, (v + n) * h);
        return <rect key={i} x={(i / bars) * w} y={-hh / 2} width={(w / bars) * 0.6} height={hh} rx={3} fill={n > v ? "#9aa0ad" : color} />;
      })}
    </g>
  );
}

export function QR({ x, y, s = 1, seed = 7 }: { x: number; y: number; s?: number; seed?: number }) {
  const n = 13;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-8} y={-8} width={n * 10 + 16} height={n * 10 + 16} rx={8} fill="#fff" />
      {Array.from({ length: n * n }, (_, i) => {
        const cx = i % n, cy = Math.floor(i / n);
        const finder = (cx < 3 && cy < 3) || (cx > n - 4 && cy < 3) || (cx < 3 && cy > n - 4);
        if (finder) return null;
        return rnd(seed + i) > 0.52 ? <rect key={i} x={cx * 10} y={cy * 10} width={10} height={10} fill={C.ink} /> : null;
      })}
      {[[0, 0], [n - 3, 0], [0, n - 3]].map(([fx, fy], i) => (
        <g key={i}>
          <rect x={fx * 10} y={fy * 10} width={30} height={30} fill={C.ink} />
          <rect x={fx * 10 + 6} y={fy * 10 + 6} width={18} height={18} fill="#fff" />
          <rect x={fx * 10 + 10} y={fy * 10 + 10} width={10} height={10} fill={C.ink} />
        </g>
      ))}
    </g>
  );
}

export function Signboard({ x, y, text, sub, s = 1 }: { x: number; y: number; text: string; sub?: string; s?: number }) {
  const w = Math.max(260, text.length * 30 + 60);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2 + 20} y={0} width={10} height={150} fill="#444" />
      <rect x={w / 2 - 30} y={0} width={10} height={150} fill="#444" />
      <rect x={-w / 2} y={-90} width={w} height={96} rx={6} fill="#f7d332" stroke="#111" strokeWidth={6} />
      <text x={0} y={-36} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#111" letterSpacing={2}>{text}</text>
      {sub ? <text x={0} y={-6} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={18} fill="#333" letterSpacing={3}>{sub}</text> : null}
    </g>
  );
}

export function Flag({ x, y, t, color = C.vermilion, s = 1 }: { x: number; y: number; t: number; color?: string; s?: number }) {
  const w = Math.sin(t * 5) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-3} y={-170} width={6} height={170} fill="#5a4a3a" />
      <path d={`M 3 -170 Q 50 ${-180 + w} 96 -160 Q 60 ${-140 - w} 96 -120 Q 50 ${-110 + w} 3 -120 Z`} fill={color} />
    </g>
  );
}

export function Stall({ x, y, s = 1, color = C.vermilion }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-70} y={-110} width={140} height={110} fill="#f6efe3" />
      <path d="M -86 -110 L 86 -110 L 70 -160 L -70 -160 Z" fill={color} />
      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} d={`M ${-86 + i * 43} -110 q 21.5 24 43 0`} fill={i % 2 ? "#fff" : color} />
      ))}
      <rect x={-60} y={-60} width={120} height={14} fill={color} opacity={0.5} />
    </g>
  );
}

export function Cup({ x, y, s = 1, t = 0 }: { x: number; y: number; s?: number; t?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${-14 + i * 14} -60 q ${8 * Math.sin(t * 3 + i)} -14 0 -28 q ${-8 * Math.sin(t * 3 + i)} -14 0 -28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
      ))}
      <path d="M -34 -50 L 34 -50 L 26 0 L -26 0 Z" fill="#fff" />
      <path d="M 32 -40 q 24 2 18 20 q -6 12 -22 10" stroke="#fff" strokeWidth={7} fill="none" />
      <rect x={-30} y={-36} width={58} height={12} fill={C.marigold} />
    </g>
  );
}

/** Simple line icons, 64 px, centred. */
export function Icon({ name, x, y, s = 1, color = C.ink, sw = 5 }: { name: string; x: number; y: number; s?: number; color?: string; sw?: number }) {
  const st = { stroke: color, strokeWidth: sw, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g = (k: React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{k}</g>;
  switch (name) {
    case "bike":
      return g(<g {...st}><circle cx={-20} cy={10} r={14} /><circle cx={22} cy={10} r={14} /><path d="M -20 10 L -4 -12 L 14 -12 L 22 10 M -4 -12 L 4 10 L -20 10 M 10 -20 L 18 -20" /></g>);
    case "plane":
      return g(<g {...st}><path d="M -30 4 L 30 -8 Q 38 -6 32 0 L -26 14 Z M -6 0 L -18 -22 L -10 -22 L 10 -4 M -4 10 L -10 26 L -2 26 L 10 8 M -26 12 L -32 0" /></g>);
    case "train":
      return g(<g {...st}><rect x={-20} y={-26} width={40} height={42} rx={10} /><path d="M -20 -4 L 20 -4 M -12 26 L -18 32 M 12 26 L 18 32" /><circle cx={-9} cy={8} r={3} /><circle cx={9} cy={8} r={3} /></g>);
    case "truck":
      return g(<g {...st}><rect x={-30} y={-18} width={34} height={28} rx={3} /><path d="M 4 -10 L 20 -10 L 30 2 L 30 10 L 4 10" /><circle cx={-18} cy={16} r={6} /><circle cx={18} cy={16} r={6} /></g>);
    case "bus":
      return g(<g {...st}><rect x={-26} y={-26} width={52} height={46} rx={10} /><path d="M -26 0 L 26 0 M -16 20 L -16 28 M 16 20 L 16 28" /><circle cx={-14} cy={10} r={3} /><circle cx={14} cy={10} r={3} /></g>);
    case "boot":
      return g(<g {...st}><path d="M -16 -26 L 6 -26 L 6 4 L 28 12 Q 32 22 26 24 L -16 24 Z M -16 14 L 28 14" /></g>);
    case "mountain":
      return g(<g {...st}><path d="M -32 22 L -8 -18 L 4 0 L 14 -12 L 32 22 Z M -14 -8 L -8 -2 L -2 -8" /></g>);
    case "phone":
      return g(<g {...st}><path d="M -18 -22 Q -6 -28 -2 -16 L 0 -8 Q 0 -2 -6 0 Q -2 10 8 16 Q 12 10 18 12 L 26 16 Q 34 22 24 30 Q 4 36 -14 14 Q -30 -6 -18 -22 Z" /></g>);
    case "chat":
      return g(<g {...st}><path d="M -26 -18 Q -26 -26 -18 -26 L 18 -26 Q 26 -26 26 -18 L 26 6 Q 26 14 18 14 L -4 14 L -18 26 L -16 14 L -18 14 Q -26 14 -26 6 Z" /></g>);
    case "sms":
      return g(<g {...st}><rect x={-26} y={-22} width={52} height={38} rx={8} /><path d="M -14 16 L -20 28 L -2 16" /><path d="M -12 -4 L 12 -4" /></g>);
    case "mail":
      return g(<g {...st}><rect x={-28} y={-20} width={56} height={40} rx={6} /><path d="M -28 -16 L 0 6 L 28 -16" /></g>);
    case "rcs":
      return g(<g {...st}><rect x={-26} y={-24} width={52} height={40} rx={10} /><path d="M -12 -8 L 12 -8 M -12 2 L 4 2 M -10 16 L -16 28 L 2 16" /><circle cx={22} cy={-22} r={6} fill={color} /></g>);
    case "headset":
      return g(<g {...st}><path d="M -24 8 L -24 -2 Q -24 -28 0 -28 Q 24 -28 24 -2 L 24 8" /><rect x={-30} y={0} width={12} height={22} rx={5} /><rect x={18} y={0} width={12} height={22} rx={5} /><path d="M 24 22 Q 22 32 6 32" /></g>);
    case "robot":
      return g(<g {...st}><rect x={-22} y={-18} width={44} height={36} rx={8} /><path d="M 0 -18 L 0 -28" /><circle cx={0} cy={-30} r={3} /><circle cx={-9} cy={-2} r={4} /><circle cx={9} cy={-2} r={4} /><path d="M -8 10 L 8 10" /></g>);
    case "check":
      return g(<g {...st}><path d="M -20 0 L -6 14 L 22 -14" /></g>);
    case "cross":
      return g(<g {...st}><path d="M -18 -18 L 18 18 M 18 -18 L -18 18" /></g>);
    case "users":
      return g(<g {...st}><circle cx={-10} cy={-12} r={10} /><path d="M -28 20 Q -28 2 -10 2 Q 8 2 8 20" /><circle cx={16} cy={-8} r={8} /><path d="M 12 6 Q 28 4 30 20" /></g>);
    case "doc":
      return g(<g {...st}><path d="M -18 -26 L 8 -26 L 20 -14 L 20 26 L -18 26 Z M 8 -26 L 8 -14 L 20 -14 M -8 -2 L 10 -2 M -8 10 L 10 10" /></g>);
    case "clock":
      return g(<g {...st}><circle cx={0} cy={0} r={24} /><path d="M 0 -12 L 0 0 L 10 8" /></g>);
    case "rupee":
      return g(<g {...st}><path d="M -14 -22 L 16 -22 M -14 -10 L 16 -10 M -14 -22 Q 10 -22 10 -10 Q 10 2 -12 2 L 10 24" /></g>);
    case "star":
      return g(<g {...st}><path d="M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 22 L 0 11 L -17 22 L -11 4 L -26 -8 L -7 -8 Z" /></g>);
    case "eye":
      return g(<g {...st}><path d="M -30 0 Q 0 -26 30 0 Q 0 26 -30 0 Z" /><circle cx={0} cy={0} r={8} /></g>);
    case "search":
      return g(<g {...st}><circle cx={-6} cy={-6} r={16} /><path d="M 6 6 L 22 22" /></g>);
    case "pin":
      return g(<g {...st}><path d="M 0 26 Q -22 2 -22 -8 Q -22 -26 0 -26 Q 22 -26 22 -8 Q 22 2 0 26 Z" /><circle cx={0} cy={-8} r={6} /></g>);
    case "gear":
      return g(<g {...st}><circle cx={0} cy={0} r={10} /><path d="M 0 -26 L 0 -18 M 0 18 L 0 26 M -26 0 L -18 0 M 18 0 L 26 0 M -18 -18 L -13 -13 M 13 13 L 18 18 M 18 -18 L 13 -13 M -13 13 L -18 18" /></g>);
    case "layers":
      return g(<g {...st}><path d="M 0 -24 L 28 -10 L 0 4 L -28 -10 Z M -28 2 L 0 16 L 28 2 M -28 14 L 0 28 L 28 14" /></g>);
    case "globe":
      return g(<g {...st}><circle cx={0} cy={0} r={24} /><path d="M -24 0 L 24 0 M 0 -24 Q -14 0 0 24 Q 14 0 0 -24" /></g>);
    case "megaphone":
      return g(<g {...st}><path d="M -24 -8 L -8 -8 L 20 -24 L 20 24 L -8 8 L -24 8 Z M -16 8 L -10 26" /></g>);
    case "book":
      return g(<g {...st}><path d="M 0 -18 Q -14 -26 -28 -20 L -28 22 Q -14 16 0 24 Q 14 16 28 22 L 28 -20 Q 14 -26 0 -18 Z M 0 -18 L 0 24" /></g>);
    case "rocket":
      return g(<g {...st}><path d="M 0 -30 Q 16 -14 12 12 L -12 12 Q -16 -14 0 -30 Z M -12 4 L -22 18 L -10 16 M 12 4 L 22 18 L 10 16 M -6 18 L 0 30 L 6 18" /><circle cx={0} cy={-8} r={5} /></g>);
    default:
      return g(<circle r={20} {...st} />);
  }
}
