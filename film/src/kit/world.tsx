/* Scenery: skies, ridges, cities, rooms. Everything is drawn in code on a
   1920x1080 canvas and takes the film time `t`, so clouds drift, water
   moves and windows flicker on their own while a scene plays. */
import React from "react";
import { rnd, W, H } from "../lib/clock";

export const C = {
  ink: "#1d1b2f", cream: "#f6efe3", paper: "#fbf7ef", marigold: "#f2a33a", vermilion: "#e0533d",
  teal: "#1f7a7a", night: "#1b2340", sky: "#9fd0e8", leaf: "#4f8a5b", pink: "#e59a8f", sand: "#e9c48a",
  slate: "#5b6478", mute: "#8a8fa3", line: "#d9d1c3", sea: "#2f7fa6",
};

let gid = 0;
const uid = (p: string) => `${p}${++gid}`;

export function Sky({ top, bottom, mid }: { top: string; bottom: string; mid?: string }) {
  const id = React.useMemo(() => uid("sky"), []);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          {mid ? <stop offset="0.55" stopColor={mid} /> : null}
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id})`} />
    </g>
  );
}

export function Sun({ x, y, r = 70, color = "#ffd98a", glow = 0.35 }: { x: number; y: number; r?: number; color?: string; glow?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 3.2} fill={color} opacity={glow * 0.25} />
      <circle cx={x} cy={y} r={r * 1.8} fill={color} opacity={glow * 0.5} />
      <circle cx={x} cy={y} r={r} fill={color} />
    </g>
  );
}

export function Moon({ x, y, r = 46 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.4} fill="#e8ecff" opacity={0.08} />
      <circle cx={x} cy={y} r={r} fill="#f3f0e2" />
      <circle cx={x + r * 0.42} cy={y - r * 0.2} r={r * 0.92} fill="#1b2340" opacity={0.92} />
    </g>
  );
}

export function Stars({ t, n = 90, seed = 3, h = 620 }: { t: number; n?: number; seed?: number; h?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const tw = 0.55 + 0.45 * Math.sin(t * (1 + rnd(seed + i * 3) * 2) + i);
        return <circle key={i} cx={rnd(seed + i) * W} cy={rnd(seed + i * 7.1) * h} r={0.8 + rnd(seed + i * 2.3) * 1.8} fill="#fff" opacity={0.25 + 0.6 * tw * rnd(seed + i * 5)} />;
      })}
    </g>
  );
}

export function Cloud({ x, y, s = 1, color = "#fff", opacity = 0.9 }: { x: number; y: number; s?: number; color?: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} fill={color}>
      <ellipse cx={0} cy={0} rx={90} ry={34} />
      <circle cx={-34} cy={-18} r={34} />
      <circle cx={18} cy={-30} r={44} />
      <circle cx={60} cy={-8} r={28} />
    </g>
  );
}

export function Clouds({ t, y = 180, speed = 12, n = 5, seed = 1, color = "#fff", opacity = 0.85 }: { t: number; y?: number; speed?: number; n?: number; seed?: number; color?: string; opacity?: number }) {
  const span = W + 600;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = ((rnd(seed + i) * span + t * speed * (0.6 + rnd(seed + i * 9) * 0.8)) % span) - 300;
        return <Cloud key={i} x={x} y={y + (rnd(seed + i * 4) - 0.5) * 140} s={0.6 + rnd(seed + i * 2) * 0.9} color={color} opacity={opacity} />;
      })}
    </g>
  );
}

/** A mountain range: a seeded silhouette, with snow on the peaks if asked. `shift` slides it for parallax. */
export function Ridge({ y, amp = 260, seed = 1, color, snow, shift = 0, peaks = 6, width = W + 800 }: { y: number; amp?: number; seed?: number; color: string; snow?: string; shift?: number; peaks?: number; width?: number }) {
  const pts: [number, number][] = [];
  const step = width / (peaks * 2);
  for (let i = 0; i <= peaks * 2; i++) {
    const up = i % 2 === 1;
    const h = up ? amp * (0.55 + rnd(seed + i) * 0.45) : amp * (0.1 + rnd(seed + i * 3) * 0.3);
    pts.push([-400 + i * step + (rnd(seed + i * 5) - 0.5) * step * 0.5, y - h]);
  }
  const off = ((shift % width) + width) % width;
  const path = (dx: number) => `M ${pts[0][0] + dx} ${H + 50} ` + pts.map(([x, yy]) => `L ${x + dx} ${yy}`).join(" ") + ` L ${pts[pts.length - 1][0] + dx} ${H + 50} Z`;
  const caps = (dx: number) =>
    pts.map(([x, yy], i) => {
      if (i % 2 === 0 || !snow) return null;
      const [px, py] = pts[i - 1], [nx, ny] = pts[i + 1];
      const k = 0.28;
      const lx = x + (px - x) * k, ly = yy + (py - yy) * k, rx = x + (nx - x) * k, ry = yy + (ny - yy) * k;
      return <path key={`${dx}-${i}`} d={`M ${lx + dx} ${ly} L ${x + dx} ${yy} L ${rx + dx} ${ry} L ${(x + rx) / 2 + dx} ${ry - 10} L ${x + dx} ${(ly + ry) / 2 + 6} L ${(x + lx) / 2 + dx} ${ly - 8} Z`} fill={snow} />;
    });
  return (
    <g>
      {[-off, width - off].map((dx) => (
        <g key={dx}>
          <path d={path(dx)} fill={color} />
          {caps(dx)}
        </g>
      ))}
    </g>
  );
}

export function Pines({ y, seed = 2, n = 26, color = "#24463a", shift = 0, s = 1, spread = W + 400 }: { y: number; seed?: number; n?: number; color?: string; shift?: number; s?: number; spread?: number }) {
  return (
    <g fill={color}>
      {Array.from({ length: n }, (_, i) => {
        const x = ((((rnd(seed + i) * spread + shift) % spread) + spread) % spread) - 200;
        const h = (90 + rnd(seed + i * 3) * 90) * s;
        const yy = y + rnd(seed + i * 7) * 30;
        return (
          <g key={i} transform={`translate(${x} ${yy})`}>
            <path d={`M 0 ${-h} L ${h * 0.28} ${-h * 0.45} L ${h * 0.16} ${-h * 0.45} L ${h * 0.36} 0 L ${-h * 0.36} 0 L ${-h * 0.16} ${-h * 0.45} L ${-h * 0.28} ${-h * 0.45} Z`} />
            <rect x={-5 * s} y={0} width={10 * s} height={18 * s} fill="#3b2a1e" />
          </g>
        );
      })}
    </g>
  );
}

export function Ground({ y, color, edge }: { y: number; color: string; edge?: string }) {
  return (
    <g>
      <rect x={-200} y={y} width={W + 400} height={H - y + 200} fill={color} />
      {edge ? <rect x={-200} y={y} width={W + 400} height={8} fill={edge} /> : null}
    </g>
  );
}

/** A city skyline with lit windows. */
export function Skyline({ y, seed = 4, color = "#33405c", lit = "#ffd27a", t = 0, n = 22, night = false, shift = 0 }: { y: number; seed?: number; color?: string; lit?: string; t?: number; n?: number; night?: boolean; shift?: number }) {
  const span = W + 400;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const w = 60 + rnd(seed + i) * 90;
        const h = 120 + rnd(seed + i * 3) * 300;
        const x = ((((i / n) * span + shift) % span) + span) % span - 200;
        const cols = Math.floor(w / 22), rows = Math.floor(h / 30);
        return (
          <g key={i}>
            <rect x={x} y={y - h} width={w} height={h} fill={color} />
            {rnd(seed + i * 11) > 0.6 ? <rect x={x + w * 0.4} y={y - h - 30} width={4} height={30} fill={color} /> : null}
            {Array.from({ length: cols * rows }, (_, k) => {
              const on = rnd(seed * 31 + i * 97 + k) > (night ? 0.45 : 0.8);
              if (!on) return null;
              const flick = night && rnd(i * 13 + k) > 0.97 ? 0.5 + 0.5 * Math.sin(t * 3 + k) : 1;
              return <rect key={k} x={x + 8 + (k % cols) * 22} y={y - h + 14 + Math.floor(k / cols) * 30} width={10} height={14} fill={lit} opacity={(night ? 0.9 : 0.35) * flick} />;
            })}
          </g>
        );
      })}
    </g>
  );
}

export function Sea({ y, t, color = C.sea, light = "#7fc3e0" }: { y: number; t: number; color?: string; light?: string }) {
  const rows = 6;
  return (
    <g>
      <rect x={-200} y={y} width={W + 400} height={H - y + 200} fill={color} />
      {Array.from({ length: rows }, (_, r) => {
        const yy = y + 18 + r * ((H - y) / rows);
        const off = (t * (30 + r * 12)) % 160;
        return (
          <g key={r} opacity={0.45 - r * 0.05}>
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} d={`M ${i * 160 - off - 80} ${yy} q 20 -10 40 0 q 20 10 40 0`} stroke={light} strokeWidth={4} fill="none" strokeLinecap="round" />
            ))}
          </g>
        );
      })}
    </g>
  );
}

export function Dunes({ y, t = 0, colors = ["#e7b77a", "#d9a15f", "#c98a4a"] }: { y: number; t?: number; colors?: string[] }) {
  return (
    <g>
      {colors.map((c, i) => {
        const yy = y + i * 70;
        const dx = (t * (6 + i * 10)) % 800;
        return (
          <path key={i} fill={c} d={`M ${-400 - dx} ${yy + 40} ${Array.from({ length: 6 }, (_, k) => `Q ${-200 - dx + k * 800} ${yy - 60 - i * 10} ${0 - dx + k * 800} ${yy + 20} T ${400 - dx + k * 800} ${yy + 30}`).join(" ")} L ${W + 1200} ${H + 100} L -400 ${H + 100} Z`} />
        );
      })}
    </g>
  );
}

/** A Rajasthani lake palace in silhouette: domes, chhatris and arches. */
export function Palace({ x, y, s = 1, color = "#f4e3c6", shade = "#e2c79c", water }: { x: number; y: number; s?: number; color?: string; shade?: string; water?: string }) {
  const dome = (cx: number, cy: number, r: number) => (
    <g>
      <path d={`M ${cx - r} ${cy} Q ${cx - r} ${cy - r * 1.3} ${cx} ${cy - r * 1.6} Q ${cx + r} ${cy - r * 1.3} ${cx + r} ${cy} Z`} fill={color} />
      <line x1={cx} y1={cy - r * 1.6} x2={cx} y2={cy - r * 2} stroke={shade} strokeWidth={4} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-260} y={-160} width={520} height={160} fill={color} />
      <rect x={-200} y={-250} width={400} height={90} fill={color} />
      {dome(-150, -250, 30)}
      {dome(0, -250, 46)}
      {dome(150, -250, 30)}
      {dome(-230, -160, 22)}
      {dome(230, -160, 22)}
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M ${-236 + i * 56} -10 L ${-236 + i * 56} -80 Q ${-216 + i * 56} -112 ${-196 + i * 56} -80 L ${-196 + i * 56} -10 Z`} fill={shade} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M ${-170 + i * 64} -170 L ${-170 + i * 64} -210 Q ${-156 + i * 64} -232 ${-142 + i * 64} -210 L ${-142 + i * 64} -170 Z`} fill={shade} />
      ))}
      {water ? <rect x={-300} y={0} width={600} height={8} fill={water} opacity={0.6} /> : null}
    </g>
  );
}

/** A pink honeycomb facade: Jaipur's old city. */
export function PinkFacade({ x, y, s = 1, color = "#e8907e", shade = "#c96f5f", lit = "#ffe0c2" }: { x: number; y: number; s?: number; color?: string; shade?: string; lit?: string }) {
  const tiers = 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: tiers }, (_, r) => {
        const w = 560 - r * 90, h = 70;
        const yy = -h * (r + 1);
        const n = Math.floor(w / 46);
        return (
          <g key={r}>
            <rect x={-w / 2} y={yy} width={w} height={h} fill={color} />
            <path d={`M ${-w / 2 - 6} ${yy} L ${w / 2 + 6} ${yy}`} stroke={shade} strokeWidth={8} />
            {Array.from({ length: n }, (_, i) => {
              const cx = -w / 2 + 23 + i * 46;
              return (
                <g key={i}>
                  <path d={`M ${cx - 14} ${yy + h - 8} L ${cx - 14} ${yy + 30} Q ${cx} ${yy + 6} ${cx + 14} ${yy + 30} L ${cx + 14} ${yy + h - 8} Z`} fill={shade} />
                  <circle cx={cx} cy={yy + 34} r={4} fill={lit} opacity={0.8} />
                </g>
              );
            })}
          </g>
        );
      })}
      <path d={`M -40 ${-70 * tiers} Q 0 ${-70 * tiers - 70} 40 ${-70 * tiers} Z`} fill={color} />
    </g>
  );
}

/** A room: wall, floor, skirting and an optional window with a view. */
export function Room({ wall, floor, window: win, night }: { wall: string; floor: string; window?: { x: number; y: number; w: number; h: number; view: React.ReactNode }; t?: number; night?: boolean }) {
  const id = React.useMemo(() => uid("win"), []);
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={980} fill={wall} />
      {win ? (
        <g>
          <clipPath id={id}>
            <rect x={win.x} y={win.y} width={win.w} height={win.h} rx={6} />
          </clipPath>
          <g clipPath={`url(#${id})`}>{win.view}</g>
          <rect x={win.x} y={win.y} width={win.w} height={win.h} rx={6} fill="none" stroke="#fff" strokeWidth={14} />
          <line x1={win.x + win.w / 2} y1={win.y} x2={win.x + win.w / 2} y2={win.y + win.h} stroke="#fff" strokeWidth={10} />
        </g>
      ) : null}
      <rect x={-200} y={780} width={W + 400} height={500} fill={floor} />
      <rect x={-200} y={770} width={W + 400} height={14} fill="#000" opacity={0.12} />
      {night ? <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#0b1030" opacity={0.25} /> : null}
    </g>
  );
}

export function Desk({ x, y, w = 520, color = "#b98552", top = "#d39b63" }: { x: number; y: number; w?: number; color?: string; top?: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height={18} rx={4} fill={top} />
      <rect x={x - w / 2 + 20} y={y + 18} width={14} height={150} fill={color} />
      <rect x={x + w / 2 - 34} y={y + 18} width={14} height={150} fill={color} />
    </g>
  );
}

export function Chair({ x, y, color = "#2f3a55", facing = 1 }: { x: number; y: number; color?: string; facing?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${facing} 1)`}>
      <rect x={-60} y={-130} width={22} height={140} rx={8} fill={color} />
      <rect x={-60} y={-18} width={120} height={20} rx={8} fill={color} />
      <rect x={-6} y={2} width={12} height={90} fill="#444" />
      <rect x={-50} y={88} width={100} height={10} rx={5} fill="#444" />
    </g>
  );
}

/** A campus block with columns: a university or a business school. */
export function Campus({ x, y, s = 1, color = "#e9dcc6", trim = "#c9b493", name }: { x: number; y: number; s?: number; color?: string; trim?: string; name?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-420} y={-330} width={840} height={330} fill={color} />
      <path d="M -460 -330 L 0 -450 L 460 -330 Z" fill={trim} />
      <rect x={-440} y={-344} width={880} height={18} fill={trim} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={-380 + i * 104} y={-310} width={34} height={290} fill="#fff" opacity={0.75} />
      ))}
      <rect x={-470} y={-20} width={940} height={24} fill={trim} />
      {name ? (
        <text x={0} y={-370} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#5b4a33" letterSpacing={6}>
          {name}
        </text>
      ) : null}
    </g>
  );
}

export function Door({ x, y, w = 150, h = 280, color = "#7a4f33", open = 0 }: { x: number; y: number; w?: number; h?: number; color?: string; open?: number }) {
  return (
    <g>
      <rect x={x - w / 2 - 12} y={y - h - 12} width={w + 24} height={h + 12} fill="#3b2a20" />
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#1a1410" />
      <g transform={`translate(${x - w / 2} ${y - h}) scale(${1 - open * 0.8} 1)`}>
        <rect x={0} y={0} width={w} height={h} fill={color} />
        <rect x={16} y={18} width={w - 32} height={h * 0.38} rx={4} fill="#000" opacity={0.12} />
        <rect x={16} y={h * 0.5} width={w - 32} height={h * 0.42} rx={4} fill="#000" opacity={0.12} />
        <circle cx={w - 22} cy={h * 0.52} r={7} fill="#e2c07a" />
      </g>
    </g>
  );
}

/** A winding road up a valley, drawn from the bottom of the frame to the horizon. */
export function Switchbacks({ y0 = H + 40, y1 = 520, x = 960, color = "#555b66", t = 0, p = 1 }: { y0?: number; y1?: number; x?: number; color?: string; t?: number; p?: number }) {
  const d = `M ${x - 200} ${y0} C ${x + 600} ${y0 - 120}, ${x + 500} ${y0 - 220}, ${x - 100} ${y0 - 260} S ${x - 500} ${y0 - 420}, ${x + 120} ${y0 - 470} S ${x + 260} ${y1 + 20}, ${x + 40} ${y1}`;
  return (
    <g>
      <path d={d} stroke={color} strokeWidth={64} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      <path d={d} stroke="#f2e6b8" strokeWidth={4} fill="none" strokeDasharray="0.012 0.012" pathLength={1} strokeDashoffset={-t * 0.02} opacity={p > 0.02 ? 0.9 : 0} />
    </g>
  );
}

export const ROAD_D = (x = 960, y0 = H + 40, y1 = 520) =>
  `M ${x - 200} ${y0} C ${x + 600} ${y0 - 120}, ${x + 500} ${y0 - 220}, ${x - 100} ${y0 - 260} S ${x - 500} ${y0 - 420}, ${x + 120} ${y0 - 470} S ${x + 260} ${y1 + 20}, ${x + 40} ${y1}`;

/** Camera: centre on (x, y) at zoom z. */
export function Cam({ x = W / 2, y = H / 2, z = 1, r = 0, children }: { x?: number; y?: number; z?: number; r?: number; children: React.ReactNode }) {
  return <g transform={`translate(${W / 2} ${H / 2}) rotate(${r}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
}

/** A soft vignette and warm grade over the whole frame. */
export function Grade({ tint = "#1d1b2f", amount = 0.38 }: { tint?: string; amount?: number }) {
  const id = React.useMemo(() => uid("vig"), []);
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={id} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" stopColor={tint} stopOpacity={0} />
          <stop offset="1" stopColor={tint} stopOpacity={amount} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill={`url(#${id})`} />
    </g>
  );
}
