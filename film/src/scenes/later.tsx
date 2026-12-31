/* The café, the executive decks, the Post Graduate Program and Tragenie, and the close. */
import React from "react";
import { C, Sky, Sun, Clouds, Ground, Skyline, Room, Desk, Chair, Campus, Grade } from "../kit/world";
import { Phone, Laptop, Monitor, Bubble, QR, Cup, Icon } from "../kit/things";
import { Person, ME, CAST, STAND, SIT, TYPE, THINK, POINT, PRESENT, CHEER, PHONE, walk } from "../kit/Person";
import { Chip, Rise, Spoken, Pop, Stat, Draw, Panel, Trend, Fade } from "../kit/graphics";
import { cue, line, lineStart, lineEnd, prog, keys, pop, clamp01, lerp, rnd, count } from "../lib/clock";
import { Shot, stride, Pack, SceneProps } from "./common";

const OWNER = { ...ME, apron: "#2f5f4f" };
const CREW = [{ ...CAST[0], apron: "#2f5f4f" }, { ...CAST[1], apron: "#2f5f4f" }, { ...CAST[3], apron: "#2f5f4f" }];

function Cafe({ t, lit }: { t: number; lit: number }) {
  return (
    <g>
      <Sky top="#f3b27d" bottom="#fbe3c2" />
      <Skyline y={760} seed={61} color="#c99a86" n={20} />
      <Ground y={760} color="#cbb59a" edge="#b59c7d" />
      <rect x={560} y={300} width={800} height={460} fill="#f6efe3" />
      <rect x={540} y={280} width={840} height={40} fill="#2f5f4f" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M ${560 + i * 100} 320 l 100 0 l -10 60 l -80 0 Z`} fill={i % 2 ? "#fff" : "#2f5f4f"} />
      ))}
      <rect x={620} y={440} width={300} height={220} rx={8} fill="#ffe3a8" opacity={0.6 + 0.4 * lit} />
      <rect x={1000} y={440} width={140} height={320} fill="#7a4f33" />
      <rect x={1180} y={440} width={140} height={220} rx={8} fill="#ffe3a8" opacity={0.6 + 0.4 * lit} />
      <g opacity={0.25 + 0.75 * lit}>
        <rect x={700} y={190} width={520} height={86} rx={14} fill={C.ink} />
        <text x={960} y={250} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={50} fill={lit > 0.5 ? "#ffd27a" : "#9a8f80"}>Nosh House</text>
      </g>
      {lit > 0 ? <ellipse cx={960} cy={233} rx={320} ry={80} fill="#ffd27a" opacity={0.12 * lit} /> : null}
    </g>
  );
}

export function Nosh({ t, c }: SceneProps) {
  const L = (n: number) => lineStart(`nosh-${n}`) - 0.2;
  const lit = prog(t, cue("nosh-1", "Nosh House"), 0.5);
  const s5 = L(5);
  const months = cue("nosh-6", "nine months");
  return (
    <g>
      <Shot t={t} from={-1} to={L(3) + 0.5}>
        <Cafe t={t} lit={lit} />
        <Person x={keys(t, [[cue("nosh-1", "took over") - 0.2, 300], [cue("nosh-1", "Nosh House"), 860]], (x) => x)} y={880} s={0.72} pose={t < cue("nosh-1", "Nosh House") && t > cue("nosh-1", "took over") - 0.2 ? walk(stride(keys(t, [[cue("nosh-1", "took over") - 0.2, 0], [cue("nosh-1", "Nosh House"), 560]], (x) => x), 0.72)) : t > L(2) ? PRESENT : STAND} look={OWNER} t={t} />
        <Pop t={t} at={cue("nosh-1", "May")} x={1600} y={300}>
          <rect x={-90} y={-90} width={180} height={180} rx={16} fill="#fff" />
          <rect x={-90} y={-90} width={180} height={50} rx={16} fill={C.vermilion} />
          <text x={0} y={-54} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill="#fff">MAY</text>
          <text x={0} y={50} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={64} fill={C.ink}>2025</text>
        </Pop>
        <Chip t={t} at={cue("nosh-1", "family café")} x={1600} y={500} text="our family café" icon="star" color={C.marigold} size={26} />
        <Fade t={t} at={L(2)} out={L(3)}>
          <Pop t={t} at={cue("nosh-2", "dashboards")} x={360} y={420}>
            <rect x={-150} y={-100} width={300} height={200} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={-120 + i * 60} y={60 - [60, 100, 80, 130][i]} width={36} height={[60, 100, 80, 130][i]} fill={C.mute} />)}
            <line x1={-130} y1={-90} x2={130} y2={90} stroke={C.vermilion} strokeWidth={10} strokeLinecap="round" opacity={prog(t, cue("nosh-2", "someone else"), 0.3)} />
          </Pop>
          <Chip t={t} at={cue("nosh-2", "every order")} x={1560} y={620} text="every order" icon="doc" color={C.teal} size={26} />
          <Chip t={t} at={cue("nosh-2", "every margin")} x={1560} y={720} text="every margin" icon="rupee" color={C.teal} size={26} />
          <Chip t={t} at={cue("nosh-2", "every minute")} x={1560} y={820} text="every minute of service" icon="clock" color={C.teal} size={26} />
          <Rise t={t} at={cue("nosh-2", "ours now")} x={360} y={640} size={48} color={C.vermilion}>ours now</Rise>
        </Fade>
      </Shot>
      {/* inside: the journey, QR ordering into the point of sale, WhatsApp loyalty */}
      <Shot t={t} from={L(3)} to={s5 + 0.5}>
        <Room wall="#f2e4cf" floor="#a9805c" />
        <rect x={0} y={560} width={1920} height={30} fill="#7a5638" />
        {CREW.map((look, i) => (
          <Person key={i} x={200 + i * 160} y={880} s={0.6} pose={i === 1 ? PRESENT : STAND} look={look} t={t + i} seed={i + 2} opacity={prog(t, cue("nosh-3", "kitchen") + i * 0.1, 0.4)} />
        ))}
        <Person x={720} y={880} s={0.66} pose={t > cue("nosh-3", "redesigned") ? POINT : STAND} look={OWNER} t={t} />
        <Fade t={t} at={cue("nosh-3", "customer journey") - 0.2} out={L(4)}>
          {[["search", "Find us", "finding us"], ["pin", "Visit", "finding us"], ["phone", "Order", "QR ordering"], ["rupee", "Pay", "payments"], ["star", "Come back", "coming back"]].map(([icon, label, w], i) => {
            const a = Math.PI + (i * Math.PI) / 4;
            const x = 1360 + Math.cos(a) * 330, y = 520 + Math.sin(a) * 300;
            const at = cue("nosh-3", w) + (i === 1 ? 0.3 : 0);
            return (
              <Pop key={i} t={t} at={at} x={x} y={y}>
                <circle r={58} fill={C.paper} stroke={C.teal} strokeWidth={5} />
                <Icon name={icon} x={0} y={0} s={1} color={C.teal} sw={5} />
                <text x={0} y={92} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={24} fill={C.ink}>{label}</text>
              </Pop>
            );
          })}
          <Draw t={t} at={cue("nosh-3", "finding us")} dur={cue("nosh-3", "coming back") - cue("nosh-3", "finding us") + 0.3} d="M 1030 520 A 330 300 0 0 1 1690 520" color={C.teal} w={5} dash="12 10" />
          <Pop t={t} at={cue("nosh-3", "QR")} x={1240} y={760} s={0.9}>
            <rect x={-110} y={-10} width={220} height={20} fill="#7a5638" />
            <QR x={-60} y={-150} s={0.9} />
          </Pop>
          <Pop t={t} at={cue("nosh-3", "point of sale")} x={1620} y={780}>
            <rect x={-90} y={-70} width={180} height={120} rx={14} fill={C.ink} />
            <rect x={-70} y={-52} width={140} height={60} rx={6} fill="#9fe0c8" />
            <text x={0} y={36} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={20} fill="#fff">POS</text>
          </Pop>
          <Draw t={t} at={cue("nosh-3", "wired")} dur={0.5} d="M 1320 700 Q 1450 640 1530 740" color={C.vermilion} w={6} />
        </Fade>
        <Fade t={t} at={L(4)}>
          <Phone x={1180} y={520} s={0.6}>
            <rect x={0} y={0} width={300} height={70} fill="#1f8f5a" />
            <text x={150} y={46} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#fff">Nosh House</text>
            {[0, 1, 2].map((i) => {
              const p = pop(t, cue("nosh-4", "run on their own") + i * 0.35);
              return p > 0 ? (
                <g key={i} transform={`translate(20 ${100 + i * 100})`} opacity={Math.min(1, p)}>
                  <rect x={0} y={0} width={240} height={70} rx={18} fill="#dcf8c6" />
                  <rect x={18} y={18} width={180 - i * 30} height={12} rx={6} fill="#5f8f6a" />
                  <rect x={18} y={42} width={120} height={10} rx={5} fill="#9cc3a4" />
                </g>
              ) : null;
            })}
          </Phone>
          <Chip t={t} at={cue("nosh-4", "WhatsApp")} x={1180} y={140} text="WhatsApp campaigns" icon="chat" color="#1f8f5a" size={26} />
          <Chip t={t} at={cue("nosh-4", "Reelo")} x={1180} y={240} text="via Reelo" icon="gear" color={C.slate} size={24} />
          <Pop t={t} at={cue("nosh-4", "loyalty")} x={1620} y={420}>
            <rect x={-140} y={-80} width={280} height={160} rx={16} fill="#fff" stroke={C.marigold} strokeWidth={5} />
            <text x={0} y={-40} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill={C.marigold}>LOYALTY</text>
            {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={-100 + i * 50} cy={20} r={18} fill={i < Math.round(count(t, cue("nosh-4", "loyalty"), 5, 1.2)) ? C.marigold : C.line} />)}
          </Pop>
          <Chip t={t} at={cue("nosh-4", "discounts")} cross={cue("nosh-4", "discounts") + 0.2} x={1620} y={590} text="% discounts" color={C.vermilion} size={26} />
          <Chip t={t} at={cue("nosh-4", "service rules")} x={1620} y={720} text="new service rules" icon="doc" color={C.teal} size={26} />
          <Chip t={t} at={cue("nosh-4", "grow revenue")} x={1620} y={830} text="grow revenue" icon="star" color={C.teal} size={26} />
        </Fade>
      </Shot>
      {/* the numbers */}
      <Shot t={t} from={s5}>
        <rect x={0} y={0} width={1920} height={1080} fill={C.cream} />
        <Trend t={t} at={cue("nosh-5", "Monthly")} x={200} y={260} w={640} h={340} label="Monthly recurring revenue" dir="up" color={C.teal} dur={1.6} />
        <Stat t={t} at={cue("nosh-5", "fifty percent")} x={1300} y={360} value={50} prefix="+" suffix="%" label="monthly recurring revenue" color={C.teal} dir="up" w={560} />
        {/* nine months to break even */}
        <Fade t={t} at={lineStart("nosh-6") - 0.2}>
          <line x1={1040} y1={760} x2={1780} y2={760} stroke={C.ink} strokeWidth={3} strokeDasharray="10 8" />
          <text x={1780} y={740} textAnchor="end" fontFamily="Inter" fontWeight={700} fontSize={22} fill={C.ink}>break-even</text>
          {Array.from({ length: 9 }, (_, i) => {
            const at = lineStart("nosh-6") + (months - lineStart("nosh-6")) * (i / 8);
            const h = 40 + i * 14;
            const p = prog(t, at, 0.25);
            return (
              <g key={i}>
                <rect x={1060 + i * 78} y={880 - h * p} width={52} height={h * p} rx={6} fill={i === 8 ? C.marigold : C.line} />
                <text x={1086 + i * 78} y={916} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={20} fill={C.ink} opacity={p}>{i + 1}</text>
              </g>
            );
          })}
          <Rise t={t} at={months} x={1400} y={680} size={40} color={C.marigold}>break-even in 9 months</Rise>
        </Fade>
        <Rise t={t} at={cue("nosh-6", "prioritise")} x={480} y={860} size={38} font="Inter" weight={800} color={C.ink}>owning the numbers</Rise>
      </Shot>
      <Grade amount={0.22} />
    </g>
  );
}

function Slide({ x, y, t, at, tailored, label, color }: { x: number; y: number; t: number; at: number; tailored: number; label: string; color: string }) {
  return (
    <Pop t={t} at={at} x={x} y={y}>
      <rect x={-170} y={-100} width={340} height={200} rx={12} fill="#fff" stroke={tailored > 0.5 ? color : C.line} strokeWidth={4} />
      <rect x={-140} y={-74} width={lerp(200, 160, tailored)} height={20} rx={10} fill={tailored > 0.5 ? color : C.line} />
      {tailored > 0.5 ? (
        <g>
          <text x={-140} y={10} fontFamily="Fraunces" fontWeight={700} fontSize={40} fill={C.ink}>{label}</text>
          <rect x={-140} y={40} width={120} height={36} rx={8} fill={color} opacity={0.25} />
          <rect x={0} y={40} width={120} height={36} rx={8} fill={color} opacity={0.5} />
        </g>
      ) : (
        Array.from({ length: 4 }, (_, i) => <rect key={i} x={-140} y={-30 + i * 28} width={280} height={12} rx={6} fill={C.line} />)
      )}
    </Pop>
  );
}

export function Fusion({ t, c }: SceneProps) {
  const rebuilt = prog(t, cue("fusion-2", "rebuilt"), 0.5);
  const s3 = lineStart("fusion-3") - 0.2;
  return (
    <g>
      <Room wall="#e6e8ee" floor="#5b6478" />
      <rect x={240} y={150} width={1000} height={520} rx={12} fill="#2a2f45" />
      <rect x={260} y={170} width={960} height={480} rx={6} fill="#f7f8fb" />
      {["a", "b", "c"].map((s, i) => (
        <Slide key={s} t={t} at={cue("fusion-1", "Generic decks") + i * 0.15} x={420 + i * 320} y={330} tailored={prog(t, cue("fusion-2", "each industry") + i * 0.25, 0.3)} label="Tailored" color={[C.teal, C.vermilion, C.marigold][i]} />
      ))}
      {/* the deal, stalled, then moving */}
      <Fade t={t} at={cue("fusion-1", "stalling") - 0.2} out={s3}>
        <rect x={340} y={560} width={800} height={24} rx={12} fill={C.line} />
        <rect x={340} y={560} width={800 * lerp(0.35, 0.9, prog(t, cue("fusion-2", "decide"), 0.8))} height={24} rx={12} fill={rebuilt > 0 ? C.teal : C.mute} />
        <text x={340} y={620} fontFamily="Inter" fontWeight={700} fontSize={26} fill={C.ink}>{rebuilt > 0 ? "deal moving" : "deal stalled"}</text>
      </Fade>
      {/* the executive room */}
      <rect x={300} y={790} width={1320} height={40} rx={12} fill="#3b2f2a" />
      {[CAST[3], CAST[0], CAST[4], CAST[2]].map((look, i) => (
        <Person key={i} x={420 + i * 360} y={980} s={0.58} pose={SIT} look={{ ...look, jacket: ["#2b3245", "#3a2f45", "#24384a", "#40312b"][i] }} t={t} seed={i} opacity={prog(t, cue("fusion-2", "executive room") + i * 0.1, 0.4)} />
      ))}
      <Person x={1730} y={880} s={0.66} facing={-1} pose={t > cue("fusion-2", "rebuilt") ? PRESENT : STAND} look={ME} t={t} />
      {/* how executives read: skim, then decide */}
      <Fade t={t} at={cue("fusion-2", "skim") - 0.1} out={s3}>
        <Draw t={t} at={cue("fusion-2", "skim")} dur={0.6} d="M 300 260 L 1180 260 L 320 360 L 900 360" color={C.vermilion} w={5} dash="10 10" />
        <Pop t={t} at={cue("fusion-2", "skim")} x={300} y={260}><Icon name="eye" x={0} y={0} s={0.9} color={C.vermilion} sw={5} /></Pop>
        <Pop t={t} at={cue("fusion-2", "decide")} x={1180} y={430}>
          <circle r={46} fill={C.teal} />
          <Icon name="check" x={0} y={0} s={1.1} color="#fff" sw={7} />
        </Pop>
      </Fade>
      <Panel t={t} at={s3} x={1290} y={140} w={560} h={600} />
      <Trend t={t} at={cue("fusion-3", "Engagement")} x={1350} y={190} w={440} h={160} label="Engagement" dir="up" color={C.teal} />
      <Trend t={t} at={cue("fusion-3", "time to close")} x={1350} y={490} w={440} h={140} label="Time to close" dir="down" color={C.vermilion} />
      <Grade amount={0.22} />
    </g>
  );
}

export function Now({ t, c }: SceneProps) {
  const s2 = lineStart("now-2") - 0.2;
  const s3 = lineStart("now-3") - 0.2;
  const merge = prog(t, cue("now-2", "two halves"), 0.7);
  return (
    <g>
      <Shot t={t} from={-1} to={s2 + 0.5}>
        <Sky top="#9cc8e4" bottom="#f4ead6" />
        <Clouds t={t} y={160} n={4} seed={13} />
        <Campus x={1250} y={800} s={0.75} color="#dfe3ea" trim="#9aa7bd" />
        <Ground y={800} color="#c9d3b0" />
        <Person x={keys(t, [[lineStart("now-1"), 240], [cue("now-1", "Post Graduate Program"), 720]], (x) => x)} y={920} s={0.72} pose={t < cue("now-1", "Post Graduate Program") ? walk(stride(keys(t, [[lineStart("now-1"), 0], [cue("now-1", "Post Graduate Program"), 480]], (x) => x), 0.72)) : STAND} look={{ ...ME, satchel: true }} t={t} />
        <Rise t={t} at={cue("now-1", "Gurugram")} x={1250} y={150} size={36} font="Inter" weight={800}>GURUGRAM</Rise>
        <Rise t={t} at={cue("now-1", "twenty twenty-six")} x={1250} y={270} size={110} color={C.marigold}>2026</Rise>
        <Chip t={t} at={cue("now-1", "Post Graduate Program")} x={1250} y={330} text="Post Graduate Program · Technology & Business" icon="book" color={C.teal} size={26} />
        <Rise t={t} at={cue("now-1", "Masters' Union")} x={1250} y={430} size={48} color={C.ink}>Masters' Union</Rise>
      </Shot>
      <Shot t={t} from={s2} to={s3 + 0.5}>
        <rect x={0} y={0} width={960 + lerp(0, -0, merge)} height={1080} fill="#dfeeea" />
        <rect x={960} y={0} width={960} height={1080} fill="#fbe9dc" />
        <Pop t={t} at={cue("now-2", "Technology")} x={lerp(480, 860, merge)} y={480}>
          <circle r={130} fill={C.teal} />
          <Icon name="gear" x={0} y={0} s={2.4} color="#fff" sw={5} />
          <text x={0} y={190} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={48} fill={C.ink} opacity={1 - merge}>Technology</text>
        </Pop>
        <Pop t={t} at={cue("now-2", "business")} x={lerp(1440, 1060, merge)} y={480}>
          <circle r={130} fill={C.vermilion} />
          <Icon name="rupee" x={0} y={0} s={2.4} color="#fff" sw={5} />
          <text x={0} y={190} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={48} fill={C.ink} opacity={1 - merge}>Business</text>
        </Pop>
        <Rise t={t} at={cue("now-2", "product call")} x={960} y={800} size={54} color={C.ink}>every product call</Rise>
      </Shot>
      <Shot t={t} from={s3}>
        <Sky top="#9fd0e8" bottom="#f6ecd6" />
        <Ground y={820} color="#d9ccb2" />
        <Phone x={960} y={500} s={0.68} glow={C.marigold}>
          <rect x={0} y={0} width={300} height={620} fill="#fffaf0" />
          <text x={150} y={70} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={40} fill={C.ink}>Tragenie</text>
          {[0, 1, 2].map((s, i) => (
            <g key={i} opacity={prog(t, cue("now-3", "honest signal") + i * 0.3, 0.3)}>
              <rect x={20} y={120 + i * 150} width={260} height={120} rx={18} fill="#fff" stroke={C.line} strokeWidth={3} />
              <rect x={36} y={136 + i * 150} width={60} height={60} rx={10} fill={[C.teal, C.marigold, C.vermilion][i]} opacity={0.6} />
              <rect x={108} y={146 + i * 150} width={150} height={14} rx={7} fill={C.ink} opacity={0.7} />
              <rect x={108} y={174 + i * 150} width={120} height={12} rx={6} fill={C.line} />
            </g>
          ))}
        </Phone>
        <Pop t={t} at={cue("now-3", "Tragenie")} x={960} y={110}>
          <text x={0} y={0} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill={C.vermilion} letterSpacing={4}>SHIPPED</text>
        </Pop>
        {[["Instagram", -1, 260], ["Reddit", -1, 470], ["Google Reviews", 1, 360]].map(([s, side, y], i) => {
          const at = cue("now-3", s as string);
          const fly = prog(t, at + 0.5, 0.8);
          const x0 = 960 + (side as number) * 560;
          return (
            <g key={i} opacity={1 - fly * 0.8}>
              <Chip t={t} at={at} x={lerp(x0, 960, fly)} y={lerp(y as number, 420, fly)} text={s as string} icon="search" color={[C.vermilion, C.marigold, C.teal][i]} size={28} />
            </g>
          );
        })}
        <Person x={keys(t, [[cue("now-3", "A traveller") - 0.4, 1950], [cue("now-3", "A traveller") + 0.8, 1500]], (x) => x)} y={930} s={0.7} facing={-1} pose={t < cue("now-3", "A traveller") + 0.8 ? walk(stride(t * 150, 0.7), true) : PHONE} look={{ ...ME, pack: true }} t={t} />
        <Rise t={t} at={cue("now-3", "building for travellers")} x={480} y={760} size={44} color={C.ink}>a traveller, building</Rise>
        <Rise t={t} at={cue("now-3", "building for travellers") + 0.3} x={480} y={820} size={44} color={C.vermilion}>for travellers</Rise>
      </Shot>
      <Grade amount={0.22} />
    </g>
  );
}

const STONES: [string, string][] = [["Leadership", "Leadership"], ["Business", "business"], ["Design", "Design"], ["Product", "product"], ["AI", "AI"], ["Ownership", "owning"]];

export function Close({ t, c }: SceneProps) {
  const pos = STONES.map((_, i) => [260 + i * 280, 760 - i * 60] as [number, number]);
  const reached = STONES.map(([, w]) => cue("close-1", w));
  let k = 0;
  for (let i = 0; i < reached.length; i++) if (t > reached[i]) k = i;
  const prevAt = reached[Math.max(0, k)];
  const nextI = Math.min(k + 1, 5);
  const hop = k < 5 && t > reached[k] ? prog(t, reached[nextI] - 0.35, 0.35) : 0;
  const px = lerp(pos[k][0], pos[nextI][0], hop), py = lerp(pos[k][1], pos[nextI][1], hop) - Math.sin(hop * Math.PI) * 80;
  const team = cue("close-3", "team beside me");
  const wins = cue("close-3", "wins");
  const end = lineStart("close-4") - 0.1;
  return (
    <g>
      <Sky top="#f6c79a" mid="#f8dcb8" bottom="#fbf0e0" />
      <Sun x={1600} y={260} r={80} color="#fff1c8" glow={0.5} />
      <Clouds t={t} y={200} n={4} seed={17} />
      <Draw t={t} at={cue("close-2", "Every chapter")} dur={1.4} d={`M ${pos.map((p) => p.join(" ")).join(" L ")}`} color={C.marigold} w={8} dash="16 12" />
      {STONES.map(([label], i) => (
        <Pop key={label} t={t} at={reached[i]} x={pos[i][0]} y={pos[i][1]}>
          <ellipse cx={0} cy={10} rx={110} ry={34} fill="#8a7d6b" />
          <ellipse cx={0} cy={0} rx={110} ry={34} fill="#c9bba5" />
          <text x={0} y={90} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={38} fill={C.ink}>{label}</text>
        </Pop>
      ))}
      {t > reached[0] - 0.4 && t < end + 0.6 ? (
        <Person x={t < reached[0] ? lerp(80, pos[0][0], prog(t, reached[0] - 0.4, 0.4)) : px} y={(t < reached[0] ? pos[0][1] : py) - 4} s={0.5} pose={t > wins ? CHEER : hop > 0 && hop < 1 ? { ...STAND, legF: { a: 30, b: 50 }, legB: { a: -20, b: 30 } } : STAND} look={ME} t={t} opacity={1 - prog(t, end, 0.5)} />
      ) : null}
      {CAST.slice(0, 5).map((look, i) => {
        const at = team + i * 0.12;
        const x = pos[5][0] - 160 + (i - 2) * 90 + (i >= 2 ? 160 : 0);
        return <Person key={i} x={x} y={pos[5][1] + 20 + (i % 2) * 20} s={0.44} pose={t > wins ? CHEER : STAND} look={look} t={t + i} seed={i} opacity={prog(t, at, 0.4) * (1 - prog(t, end, 0.5))} />;
      })}
      {/* the last line, said and shown */}
      <rect x={0} y={0} width={1920} height={1080} fill={C.ink} opacity={prog(t, end, 0.6) * 0.92} />
      <Spoken t={t} id="close-4" x={960} y={560} size={96} color={C.paper} highlight={["far"]} hi={C.marigold} />
      <Grade amount={0.22} />
    </g>
  );
}
