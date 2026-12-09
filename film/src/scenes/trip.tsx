/* The mountain, and the long way to it. The opening climbs the trail;
   "beyond" goes back to Mumbai and travels there the way it happened:
   a train to Udaipur, a hitchhiked truck to Jaipur, trains to Gurugram
   and Delhi, an overnight bus up the Parvati valley, then four days on foot. */
import React from "react";
import { C, Sky, Sun, Ridge, Clouds, Ground, Skyline, Pines, Palace, PinkFacade, Dunes, Stars, Moon, Grade } from "../kit/world";
import { Train, Rails, Truck, Bus, Signboard, Flag, Icon } from "../kit/things";
import { Person, ME, STAND, STRAPS, THUMB, STEP_UP, CHEER, walk, mix } from "../kit/Person";
import { Chip, Draw, Pop, Rise, Spoken, Panel, Fade } from "../kit/graphics";
import { cue, cueEnd, line, lineStart, lineEnd, prog, keys, count, clamp01, lerp, pop, easeInOut, rnd, W, H } from "../lib/clock";
import { Shot, stride, Pack, SceneProps } from "./common";

const TREKKER = { ...ME, pack: true };
const slopeY = (x: number) => 1000 - (x + 200) * 0.2;
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** The trail at dawn. `dist` is how far the walker has gone; the world scrolls past. */
function Peaks({ t, dist }: { t: number; dist: number }) {
  return (
    <g>
      <Sky top="#2c3a6b" mid="#e48a6a" bottom="#f8cf9c" />
      <Sun x={1420} y={470} r={64} color="#ffe2a6" glow={0.5} />
      <Clouds t={t} y={250} speed={10} n={4} seed={9} opacity={0.6} />
      <Ridge y={680} amp={430} seed={11} color="#8a93b8" snow="#f5f3ff" shift={-dist * 0.05} peaks={5} />
      <Ridge y={790} amp={300} seed={5} color="#5b6890" snow="#e3e7f6" shift={-dist * 0.14} peaks={6} />
      <Clouds t={t + 40} y={640} speed={18} n={3} seed={21} opacity={0.35} />
      <path d={`M -200 ${slopeY(-200)} L 2200 ${slopeY(2200)} L 2200 1300 L -200 1300 Z`} fill="#3f4b63" />
      <path d={`M -200 ${slopeY(-200)} L 2200 ${slopeY(2200)}`} stroke="#e9ecf6" strokeWidth={16} />
      {Array.from({ length: 14 }, (_, i) => {
        const span = 2600;
        const x = ((((i * 197 + rnd(i) * 120 - dist) % span) + span) % span) - 300;
        const y = slopeY(x) + 30 + rnd(i * 3) * 120;
        return <ellipse key={i} cx={x} cy={y} rx={30 + rnd(i * 5) * 40} ry={12 + rnd(i * 7) * 10} fill="#2f394d" />;
      })}
    </g>
  );
}

/** Markers that sit on the trail ahead, scrolling past as the walker climbs. */
function TrailMark({ at, t, wx, dist, label, color = C.marigold }: { at: number; t: number; wx: number; dist: number; label: string; color?: string }) {
  const x = 760 + (wx - dist);
  const p = pop(t, at);
  if (p <= 0 || x < -200 || x > 2100) return null;
  const y = slopeY(x);
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <rect x={-3} y={-90} width={6} height={90} fill="#2b2b2b" />
      <rect x={-56} y={-150} width={112} height={56} rx={12} fill={color} />
      <text x={0} y={-112} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill={C.ink}>{label}</text>
    </g>
  );
}

function Altitude({ t, at, out, x = 1700 }: { t: number; at: number; out: number; x?: number }) {
  const a = prog(t, at - 0.3, 0.4) * (1 - prog(t, out, 0.4));
  if (a <= 0) return null;
  const n = count(t, at, 14000, 1.1);
  const f = n / 14000;
  return (
    <g opacity={a} transform={`translate(${x} 200)`}>
      <rect x={-6} y={0} width={12} height={460} rx={6} fill="rgba(255,255,255,.35)" />
      <rect x={-6} y={460 - 460 * f} width={12} height={460 * f} rx={6} fill={C.paper} />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={-22} y1={i * 65} x2={-8} y2={i * 65} stroke="#fff" strokeWidth={3} opacity={0.6} />
      ))}
      <g transform={`translate(0 ${460 - 460 * f})`}>
        <circle r={14} fill={C.marigold} />
        <text x={-34} y={14} textAnchor="end" fontFamily="Fraunces" fontWeight={700} fontSize={64} fill={C.paper}>{fmt(n)}</text>
        <text x={-34} y={50} textAnchor="end" fontFamily="Inter" fontWeight={700} fontSize={26} fill={C.paper} letterSpacing={4}>FEET</text>
      </g>
    </g>
  );
}

/** A walker on the slope, mid-stride. */
function Climber({ t, dist, s = 0.78, x = 760, pose }: { t: number; dist: number; s?: number; x?: number; pose?: ReturnType<typeof walk> }) {
  const p = pose ?? { ...walk(stride(dist, s), true), lean: 11, armF: { a: 22, b: 96 }, armB: { a: 18, b: 100 } };
  return <Person x={x} y={slopeY(x) + 6} s={s} pose={p} look={TREKKER} t={t} />;
}

function Breath({ t, at, x, y }: { t: number; at: number; x: number; y: number }) {
  if (t < at) return null;
  return (
    <g>
      {[0, 1, 2, 3].map((k) => {
        const age = ((t - at + k * 0.45) % 1.8) / 1.8;
        return <circle key={k} cx={x + age * 70} cy={y - age * 30} r={6 + age * 16} fill="#fff" opacity={(1 - age) * 0.5} />;
      })}
    </g>
  );
}

function Wind({ t, at }: { t: number; at: number }) {
  const a = prog(t, at, 0.5);
  if (a <= 0) return null;
  return (
    <g opacity={a * 0.7} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round">
      {Array.from({ length: 6 }, (_, i) => {
        const x = ((t * 420 + i * 330) % 2300) - 200;
        const y = 260 + i * 70;
        return <path key={i} d={`M ${x} ${y} q 60 -16 120 0 q 30 8 50 -6`} />;
      })}
    </g>
  );
}

export function Open({ t, c }: SceneProps) {
  const L1 = line("open-1"), L2 = line("open-2"), L3 = line("open-3");
  const dist = (t - c.start + 2) * 70;
  const back = cue("open-3", "Let me");
  const rewind = prog(t, back + 0.3, 1.4, easeInOut);
  const z = lerp(1.04, 1, prog(t, c.start - 1, 6)) - rewind * 0.08;
  const planAt = cue("open-2", "I planned");
  return (
    <g>
      <g transform={`translate(${W / 2} ${H / 2}) scale(${z}) translate(${-W / 2} ${-H / 2})`}>
        <Peaks t={t} dist={dist} />
        <Wind t={t} at={cue("open-2", "thin")} />
        {[1, 2, 3, 4].map((k) => (
          <TrailMark key={k} t={t} at={cue("open-2", "four") + (k - 1) * 0.18} wx={dist + 330 + (k - 1) * 260 - (t - cue("open-2", "four")) * 0} dist={dist} label={`DAY ${k}`} />
        ))}
        {Array.from({ length: 10 }, (_, k) => {
          const at = planAt + k * ((cueEnd("open-2", "step by step") - planAt) / 10);
          const wx = 900 + (planAt - c.start + 2) * 70 + k * 90;
          const x = 760 + (wx - dist);
          const p = prog(t, at, 0.2);
          if (p <= 0) return null;
          return <ellipse key={k} cx={x} cy={slopeY(x) - 8 + (k % 2) * 14} rx={16} ry={7} fill="#fff" opacity={0.8 * p} transform={`rotate(-11 ${x} ${slopeY(x)})`} />;
        })}
        <Climber t={t} dist={dist} />
        <Breath t={t} at={cue("open-2", "thin")} x={835} y={slopeY(760) - 380} />
        <Chip t={t} at={cue("open-2", "Twenty-odd")} out={L3.start} x={560} y={slopeY(560) - 330} text="20-odd kg" icon="mountain" color={C.vermilion} size={28} />
        <Draw t={t} at={cue("open-2", "only way")} dur={0.7} out={L3.start} d="M 1460 560 L 1460 300 M 1410 350 L 1460 300 L 1510 350" color={C.paper} w={12} />
      </g>
      <Altitude t={t} at={cue("open-1", "Fourteen")} out={L3.start} />
      {/* How I like to work: the two things the trail taught */}
      <Panel t={t} at={cue("open-3", "That's how")} out={back + 0.2} x={1130} y={250} w={690} h={330} />
      <Rise t={t} at={cue("open-3", "That's how")} out={back + 0.2} x={1180} y={330} anchor="start" size={44}>How I like to work</Rise>
      {[
        ["Something heavy to carry", cue("open-3", "Something")],
        ["A plan for every step", cue("open-3", "a plan")],
      ].map(([text, at], i) => (
        <g key={i}>
          <Pop t={t} at={at as number} out={back + 0.2} x={1206} y={410 + i * 90}>
            <circle r={26} fill={C.teal} />
            <Icon name="check" x={0} y={0} s={0.8} color="#fff" sw={6} />
          </Pop>
          <Rise t={t} at={(at as number) + 0.05} out={back + 0.2} x={1250} y={422 + i * 90} anchor="start" size={34} font="Inter" weight={700}>{text as string}</Rise>
        </g>
      ))}
      {/* "Let me take you back": the picture winds back and fades to paper */}
      {rewind > 0 ? (
        <g>
          <rect x={0} y={0} width={W} height={H} fill="#f3e5c8" opacity={rewind * 0.85} />
          <g transform={`translate(960 520) rotate(${-rewind * 540})`} opacity={clamp01(rewind * 3) * (1 - prog(t, lineEnd("open-3"), 0.5))}>
            <circle r={84} fill="none" stroke={C.ink} strokeWidth={8} strokeDasharray="380 200" />
            <path d="M -84 -10 L -84 30 L -50 8" fill={C.ink} />
          </g>
        </g>
      ) : null}
      <Grade amount={0.32} />
    </g>
  );
}

/* ---- the route map that tracks the journey ---- */
const CITY: Record<string, [number, number]> = {
  Mumbai: [72.88, 19.08], Udaipur: [73.71, 24.58], Jaipur: [75.79, 26.91], Gurugram: [77.03, 28.46], Delhi: [77.21, 28.61], Kasol: [77.31, 32.01],
};
const mp = (k: string) => {
  const [lon, lat] = CITY[k];
  return [(lon - 72.4) * 62, (32.9 - lat) * 44] as [number, number];
};
const leg = (a: string, b: string, bend = 0.12) => {
  const [x1, y1] = mp(a), [x2, y2] = mp(b);
  const mx = (x1 + x2) / 2 + (y2 - y1) * bend, my = (y1 + y2) / 2 - (x2 - x1) * bend;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
};

function RouteMap({ t, out }: { t: number; out: number }) {
  const intro = cue("beyond-1", "Mumbai");
  const o = prog(t, intro - 0.3, 0.5) * (1 - prog(t, out, 0.5));
  if (o <= 0) return null;
  const legs: { a: string; b: string; at: number; dur: number; icon: string; color: string }[] = [
    { a: "Mumbai", b: "Udaipur", at: cue("beyond-2", "train"), dur: cue("beyond-2", "Udaipur") - cue("beyond-2", "train") + 0.3, icon: "train", color: C.teal },
    { a: "Udaipur", b: "Jaipur", at: cue("beyond-2", "truck"), dur: lineEnd("beyond-2") + 1.6 - cue("beyond-2", "truck"), icon: "truck", color: C.vermilion },
    { a: "Jaipur", b: "Gurugram", at: cue("beyond-3", "Trains"), dur: cue("beyond-3", "Gurugram") - cue("beyond-3", "Trains") + 0.2, icon: "train", color: C.teal },
    { a: "Gurugram", b: "Delhi", at: cue("beyond-3", "Delhi") - 0.2, dur: 0.3, icon: "", color: C.teal },
    { a: "Delhi", b: "Kasol", at: cue("beyond-3", "overnight"), dur: cue("beyond-3", "valley") - cue("beyond-3", "overnight") + 0.8, icon: "bus", color: "#4561a8" },
  ];
  const reach: Record<string, number> = { Mumbai: intro, Udaipur: cue("beyond-2", "Udaipur"), Jaipur: cue("beyond-2", "Jaipur"), Gurugram: cue("beyond-3", "Gurugram"), Delhi: cue("beyond-3", "Delhi"), Kasol: cue("beyond-1", "Kasol") };
  const label: Record<string, [number, number, "start" | "end"]> = { Mumbai: [18, 8, "start"], Udaipur: [18, 8, "start"], Jaipur: [18, 8, "start"], Gurugram: [-16, 22, "end"], Delhi: [-16, -10, "end"], Kasol: [-18, 8, "end"] };
  return (
    <g opacity={o} transform="translate(1480 110)">
      <rect x={10} y={14} width={380} height={720} rx={28} fill="#000" opacity={0.18} />
      <rect x={0} y={0} width={380} height={720} rx={28} fill={C.paper} />
      <text x={30} y={692} fontFamily="Inter" fontWeight={800} fontSize={20} letterSpacing={4} fill={C.vermilion}>THE LONG WAY ROUND</text>
      <g transform="translate(30 20)">
        {/* as the crow flies, then the real route */}
        <Draw t={t} at={cue("beyond-1", "to Kasol")} dur={0.6} d={`M ${mp("Mumbai").join(" ")} L ${mp("Kasol").join(" ")}`} color={C.mute} w={3} dash="8 10" out={cue("beyond-1", "long way")} />
        <Draw t={t} at={cue("beyond-1", "long way")} dur={0.9} d={["Mumbai Udaipur", "Udaipur Jaipur", "Jaipur Gurugram", "Gurugram Delhi", "Delhi Kasol"].map((p) => leg(p.split(" ")[0], p.split(" ")[1]).replace(/^M [^Q]+/, (m) => m)).join(" ")} color={C.line} w={5} dash="2 10" />
        {legs.map((l, i) => (
          <g key={i}>
            <Draw t={t} at={l.at} dur={l.dur} d={leg(l.a, l.b)} color={l.color} w={7} />
            {l.icon ? (
              <Pop t={t} at={l.at} x={(mp(l.a)[0] + mp(l.b)[0]) / 2 + (l.a === "Delhi" ? -34 : 34)} y={(mp(l.a)[1] + mp(l.b)[1]) / 2}>
                <circle r={30} fill={l.color} />
                <Icon name={l.icon} x={0} y={0} s={0.62} color="#fff" sw={5} />
              </Pop>
            ) : null}
          </g>
        ))}
        {/* on foot from Kasol */}
        <Draw t={t} at={cue("beyond-4", "Four")} dur={1.2} d={`M ${mp("Kasol").join(" ")} q 30 -10 40 -30`} color={C.marigold} w={7} />
        {Object.keys(CITY).map((k) => {
          const [x, y] = mp(k);
          const at = reach[k];
          const p = pop(t, at);
          const [lx, ly, an] = label[k];
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={9} fill={p > 0 ? C.ink : C.line} />
              {p > 0 ? <circle cx={x} cy={y} r={9 + 10 * (1 - clamp01(t - at))} fill="none" stroke={C.ink} strokeWidth={2} opacity={1 - clamp01(t - at)} /> : null}
              <text x={x + lx} y={y + ly} textAnchor={an} fontFamily="Inter" fontWeight={700} fontSize={24} fill={C.ink} opacity={clamp01(p)}>{k}</text>
            </g>
          );
        })}
      </g>
    </g>
  );
}

function Highway({ t, dusk = 0 }: { t: number; dusk?: number }) {
  return (
    <g>
      <Sky top={dusk ? "#f19b6b" : "#8fc6e6"} bottom={dusk ? "#f7d59a" : "#f5e2b8"} />
      <Sun x={1180} y={dusk ? 560 : 220} r={70} color="#fff1c4" glow={0.4} />
      <Clouds t={t} y={200} speed={14} n={3} seed={4} opacity={0.7} />
      <Dunes y={600} t={0} />
      <rect x={-200} y={800} width={2400} height={150} fill="#5f5a57" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={-200 + i * 180} y={868} width={90} height={10} fill="#f2e6b8" />
      ))}
      <rect x={-200} y={950} width={2400} height={200} fill="#d9a15f" />
    </g>
  );
}

export function Beyond({ t, c }: SceneProps) {
  const L1 = line("beyond-1"), L2 = line("beyond-2"), L3 = line("beyond-3"), L4 = line("beyond-4"), L5 = line("beyond-5");
  /* shot times */
  const s2 = lineEnd("beyond-1") + 0.15;               // platform: on to the train
  const s2b = cue("beyond-2", "Udaipur") - 0.1;       // rolling past Udaipur
  const s2c = cue("beyond-2", "Then") - 0.2;           // the highway: thumb out
  const s2d = lineEnd("beyond-2") + 1.7;               // Jaipur
  const s3 = L3.start - 0.25;                          // trains through Gurugram, Delhi
  const s3b = cue("beyond-3", "Delhi") + 0.35;          // bus stand, night
  const s3c = cue("beyond-3", "Every") - 0.1;           // the valley road
  const s4 = L4.start - 0.3;                           // back on the trail
  const s5 = L5.start - 0.25;                          // the top

  /* shot 1: Mumbai, the pack goes on */
  const lift = prog(t, cue("beyond-1", "I went") - 0.1, 0.7);
  const packOn = lift >= 1;

  /* shot 2: the train */
  const boardT = L2.start - 0.15;
  const walk2 = keys(t, [[s2, 560], [boardT - 0.25, 820]], (x) => x);
  const go = boardT + 0.1;
  const trainDist = t < go ? 0 : 0.5 * 1400 * (t - go) ** 2;

  /* shot 2c: the truck */
  const thumb = cue("beyond-2", "hitchhiked");
  const stopAt = cue("beyond-2", "truck") + 0.45;
  const truckX = keys(t, [[s2c, -700], [stopAt, 1086]], (x) => 1 - (1 - x) ** 2.4);
  const doorOpen = prog(t, stopAt, 0.3) * (1 - prog(t, stopAt + 1.1, 0.3));
  const climb = prog(t, stopAt + 0.3, 0.6);
  const leave = stopAt + 1.4;
  const truckGo = t < leave ? 0 : 0.5 * 1400 * (t - leave) ** 2;
  const truckDist = (truckX + 700) + truckGo;

  /* shot 3b: the bus */
  const busWalkEnd = s3b + 0.7;
  const busClimb = prog(t, busWalkEnd, 0.5);
  const seated = busWalkEnd + 0.55;
  const depart = Math.max(seated + 0.4, cue("beyond-3", "Parvati") - 0.25);
  const busGo = t < depart ? 0 : 0.5 * 650 * (t - depart) ** 2;

  /* shot 3c: up the valley, along the switchbacks */
  const road: [number, number][] = [[-100, 1120], [1450, 980], [1540, 930], [520, 830], [450, 770], [1330, 690], [1390, 640], [820, 575], [760, 540]];
  const segs = road.slice(1).map((q, i) => Math.hypot(q[0] - road[i][0], q[1] - road[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  const along = (f: number) => {
    let d = clamp01(f) * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i]) {
        const k = d / segs[i];
        return { x: lerp(road[i][0], road[i + 1][0], k), y: lerp(road[i][1], road[i + 1][1], k), dir: road[i + 1][0] >= road[i][0] ? 1 : -1 };
      }
      d -= segs[i];
    }
    return { x: road[road.length - 1][0], y: road[road.length - 1][1], dir: -1 };
  };
  const busF = prog(t, s3c, L4.start - s3c - 0.2, (x) => x);
  const bp = along(busF);
  const dawn = prog(t, s3c + 1.5, 3);

  /* shot 4: the trail again */
  const dist4 = (t - s4 + 3) * 70;

  return (
    <g>
      {/* 1. Mumbai at dusk: pick up the pack */}
      <Shot t={t} from={-1} to={s2 + 0.5}>
        <Sky top="#f0a37a" mid="#f6c99b" bottom="#fbe3bf" />
        <Sun x={420} y={560} r={60} color="#fff0c8" />
        <Skyline y={760} seed={6} color="#8a6f7f" n={22} />
        <Skyline y={800} seed={9} color="#6c556a" n={18} shift={140} />
        <Ground y={800} color="#d8c3a5" edge="#c4ab89" />
        {!packOn ? <Pack x={lerp(640, 540, lift)} y={lerp(812, 650, lift)} s={0.82} r={lerp(-8, 0, lift)} /> : null}
        <Person x={520} y={812} s={0.82} pose={packOn ? STRAPS : mix(STAND, { ...STAND, lean: 14, armF: { a: 60, b: 20 }, armB: { a: 40, b: 30 } }, Math.sin(lift * Math.PI))} look={packOn ? TREKKER : ME} t={t} />
        <Rise t={t} at={cue("beyond-1", "Mumbai")} x={520} y={300} size={34} font="Inter" weight={800} color={C.ink}>MUMBAI</Rise>
        <Chip t={t} at={cue("beyond-1", "alone")} x={520} y={370} text="solo" icon="users" color={C.teal} size={28} />
        <Chip t={t} at={cue("beyond-1", "No bike")} cross={cue("beyond-1", "No bike") + 0.2} x={880} y={470} text="bike" icon="bike" color={C.vermilion} size={30} />
        <Chip t={t} at={cue("beyond-1", "no flights")} cross={cue("beyond-1", "no flights") + 0.2} x={880} y={580} text="flights" icon="plane" color={C.vermilion} size={30} />
      </Shot>

      {/* 2. the platform: walk on, the train pulls out */}
      <Shot t={t} from={s2} to={s2b + 0.5}>
        <Sky top="#9cc8e4" bottom="#f4e6c8" />
        <Skyline y={640} seed={3} color="#a9b5c9" n={20} shift={-trainDist * 0.2} />
        <rect x={-200} y={640} width={2400} height={40} fill="#7f8796" />
        <Rails y={760} dist={0} />
        <g transform={`translate(${-trainDist} 0)`}>
          <Train x={1640} y={760} s={0.85} cars={5} faces={t > boardT ? [11] : []} />
        </g>
        <rect x={-200} y={790} width={2400} height={300} fill="#b7aa96" />
        <rect x={-200} y={790} width={2400} height={14} fill="#f2c94c" />
        <g transform={`translate(${-trainDist * 0.0} 0)`}>
          <Signboard x={260} y={540} text="MUMBAI" sub="PLATFORM 4" s={0.8} />
        </g>
        {t < boardT + 0.35 ? (
          <Person x={walk2} y={900} s={0.74} pose={t < boardT - 0.25 ? walk(stride(walk2 - 560, 0.74), true) : STEP_UP} look={TREKKER} t={t} opacity={1 - prog(t, boardT, 0.3)} facing={1} />
        ) : null}
      </Shot>

      {/* 2b. past Udaipur's lake palace */}
      <Shot t={t} from={s2b} to={s2c + 0.5}>
        <Sky top="#7fbde0" bottom="#f7e1b5" />
        <Sun x={1500} y={250} r={60} color="#fff3cf" />
        <Ridge y={560} amp={140} seed={33} color="#b49b86" peaks={7} shift={-(t - s2b) * 40} />
        <rect x={-200} y={560} width={2400} height={200} fill="#5ea3c4" />
        <Palace x={1000 - (t - s2b) * 60} y={640} s={0.7} water="#fff" />
        <Rails y={830} />
        <Train x={((t - s2b) * 1100) % 3200 + 300} y={830} s={0.8} cars={6} faces={[11]} />
        <rect x={-200} y={860} width={2400} height={300} fill="#c9a874" />
        <Pop t={t} at={cue("beyond-2", "Udaipur")} x={360} y={480}>
          <Signboard x={0} y={0} text="UDAIPUR" s={0.8} />
        </Pop>
      </Shot>

      {/* 2c. Rajasthan highway: thumb out, the truck stops, climb in */}
      <Shot t={t} from={s2c} to={s2d + 0.5}>
        <Highway t={t} />
        <Pop t={t} at={cue("beyond-2", "Jaipur")} x={330} y={560}>
          <rect x={-6} y={0} width={12} height={240} fill="#666" />
          <rect x={-170} y={-90} width={340} height={110} rx={10} fill="#1e7a46" stroke="#fff" strokeWidth={5} />
          <text x={-20} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={52} fill="#fff">JAIPUR</text>
          <path d="M 110 -36 L 150 -36 M 134 -52 L 152 -36 L 134 -20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
        </Pop>
        {climb < 1 ? (
          <Person x={1050} y={910 - climb * 60} s={0.72} facing={climb > 0 ? 1 : -1} pose={climb > 0 ? STEP_UP : t > thumb ? THUMB : STRAPS} look={TREKKER} t={t} opacity={1 - prog(t, stopAt + 0.6, 0.3)} />
        ) : null}
        <Truck x={truckX + truckGo} y={900} s={0.8} dist={truckDist} door={doorOpen} rider={prog(t, stopAt + 0.8, 0.3)} />
      </Shot>

      {/* 2d. Jaipur: the truck rolls in past the pink city */}
      <Shot t={t} from={s2d} to={s3 + 0.5}>
        <Sky top="#f3a77c" bottom="#fbe0b8" />
        <PinkFacade x={960} y={800} s={1.05} />
        <rect x={-200} y={800} width={2400} height={300} fill="#c98a6c" />
        <Truck x={-500 + (t - s2d) * 700} y={960} s={0.62} dist={(t - s2d) * 700} rider={1} />
        <Rise t={t} at={s2d + 0.2} x={960} y={200} size={40} font="Inter" weight={800}>JAIPUR</Rise>
      </Shot>

      {/* 3. trains on, into the night: Gurugram, Delhi */}
      <Shot t={t} from={s3} to={s3b + 0.5}>
        <Sky top="#1d2550" mid="#5a4a7a" bottom="#e0936f" />
        <Stars t={t} n={40} h={300} />
        <Skyline y={700} seed={12} color="#2a2f4d" night t={t} n={24} shift={-(t - s3) * 160} />
        <Rails y={820} dist={(t - s3) * 900} />
        <Train x={1500} y={820} s={0.8} cars={5} faces={[12]} night dist={(t - s3) * 900} />
        <rect x={-200} y={850} width={2400} height={300} fill="#3a3346" />
        <Pop t={t} at={cue("beyond-3", "Gurugram")} out={cue("beyond-3", "Delhi") - 0.05} x={420} y={460}>
          <Signboard x={0} y={0} text="GURUGRAM" s={0.8} />
        </Pop>
        <Pop t={t} at={cue("beyond-3", "Delhi")} x={420} y={460}>
          <Signboard x={0} y={0} text="DELHI" s={0.8} />
        </Pop>
      </Shot>

      {/* 3b. the overnight bus: walk up, climb in, take the window seat, go */}
      <Shot t={t} from={s3b} to={s3c + 0.5}>
        <Sky top="#141a3a" bottom="#3b3561" />
        <Moon x={300} y={180} />
        <Stars t={t} n={60} h={400} />
        <Skyline y={720} seed={18} color="#262b49" night t={t} n={20} />
        <rect x={-200} y={720} width={2400} height={400} fill="#2c2c3a" />
        <rect x={-200} y={900} width={2400} height={200} fill="#3b3a4c" />
        <g transform={`translate(${busGo} 0)`}>
          <Bus x={1300} y={880} s={0.85} door={prog(t, s3b, 0.3) * (1 - prog(t, seated, 0.3))} me={t > seated ? 5 : -1} faces={[1, 3]} dist={busGo} />
        </g>
        {busClimb < 1 ? (
          <Person x={keys(t, [[s3b, 1000], [busWalkEnd, 1272]], (x) => x)} y={930 - busClimb * 50} s={0.68} pose={busClimb > 0 ? STEP_UP : walk(stride(keys(t, [[s3b, 0], [busWalkEnd, 272]], (x) => x), 0.68), true)} look={TREKKER} t={t} opacity={1 - prog(t, busWalkEnd + 0.25, 0.25)} />
        ) : null}
        <Pop t={t} at={cue("beyond-3", "overnight")} x={480} y={330}>
          <Chip t={t} at={cue("beyond-3", "overnight")} x={0} y={0} text="overnight bus" icon="bus" color={C.marigold} size={30} />
        </Pop>
      </Shot>

      {/* 3c. up the Parvati valley, turn by turn, as dawn comes */}
      <Shot t={t} from={s3c} to={s4 + 0.5}>
        <Sky top={dawn > 0.5 ? "#3a4a80" : "#161c3f"} mid={dawn > 0.5 ? "#c98a8a" : "#2a2f5a"} bottom={dawn > 0.5 ? "#f3c79b" : "#4a4470"} />
        <rect x={0} y={0} width={W} height={H} fill="#f3c79b" opacity={dawn * 0.25} />
        <Ridge y={560} amp={380} seed={41} color="#4d5a86" snow="#dfe4f5" peaks={5} />
        <Pines y={600} seed={8} n={30} color="#22394a" />
        <path d={`M ${road.map((p) => p.join(" ")).join(" L ")}`} stroke="#4a4f5c" strokeWidth={46} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={`M ${road.map((p) => p.join(" ")).join(" L ")}`} stroke="#e8dca8" strokeWidth={3} fill="none" strokeDasharray="18 18" strokeLinejoin="round" />
        <Pines y={980} seed={15} n={18} color="#173027" s={1.4} />
        <g transform={`translate(${bp.x} ${bp.y}) scale(${bp.dir * lerp(0.26, 0.12, busF)} ${lerp(0.26, 0.12, busF)})`}>
          <Bus x={0} y={0} s={1} night dist={busF * 4000} me={5} />
        </g>
        <Pop t={t} at={cue("beyond-3", "turn")} x={1180} y={470}>
          <rect x={-5} y={0} width={10} height={200} fill="#6b5a45" />
          <path d="M -10 -40 L 140 -40 L 170 -10 L 140 20 L -10 20 Z" fill={C.paper} />
          <path d="M 10 -110 L -140 -110 L -170 -80 L -140 -50 L 10 -50 Z" fill={C.paper} />
          <text x={70} y={-1} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={34} fill={C.ink}>?</text>
          <text x={-70} y={-70} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={34} fill={C.ink}>?</text>
        </Pop>
        <Pop t={t} at={cue("beyond-3", "spot")} x={1180} y={300}>
          <Icon name="pin" x={0} y={0} s={1.5} color={C.vermilion} sw={7} />
        </Pop>
        <Rise t={t} at={cue("beyond-3", "Parvati")} x={480} y={240} size={40} font="Inter" weight={800} color={C.paper}>PARVATI VALLEY</Rise>
      </Shot>

      {/* 4. back where we came in: the trail */}
      <Shot t={t} from={s4} to={s5 + 0.5}>
        <Peaks t={t} dist={dist4} />
        {[1, 2, 3, 4].map((k) => (
          <TrailMark key={k} t={t} at={cue("beyond-4", "Four") + (k - 1) * 0.12} wx={(cue("beyond-4", "Four") - s4 + 3) * 70 + 320 + (k - 1) * 250} dist={dist4} label={`DAY ${k}`} />
        ))}
        <Climber t={t} dist={dist4} />
        <Altitude t={t} at={cue("beyond-4", "fourteen")} out={s5 + 0.3} />
      </Shot>

      {/* 5. the top */}
      <Shot t={t} from={s5}>
        <Sky top="#4a6fb0" mid="#9cc4e6" bottom="#f8dcb0" />
        <Sun x={1500} y={300} r={70} color="#fff3d1" />
        <Clouds t={t} y={300} speed={16} n={4} seed={31} opacity={0.8} />
        <Ridge y={900} amp={240} seed={52} color="#7d88ad" snow="#f3f2ff" peaks={6} />
        <path d="M 360 1100 L 960 690 L 1560 1100 Z" fill="#46526e" />
        <path d="M 860 758 L 960 690 L 1060 758 L 1010 748 L 960 772 L 910 748 Z" fill="#f4f2ff" />
        <Flag x={1040} y={724} t={t} color={C.marigold} s={0.8} />
        <Person x={940} y={702} s={0.62} pose={mix(STRAPS, CHEER, prog(t, s5 + 0.4, 0.6))} look={TREKKER} t={t} />
        <Spoken t={t} id="beyond-5" x={960} y={190} size={62} highlight={["carry", "uphill"]} maxW={1300} />
      </Shot>

      <RouteMap t={t} out={s4} />
      <Grade amount={0.28} />
    </g>
  );
}
