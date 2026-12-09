/* Pune, the fest, AIESEC in 2020, and the turn toward design. */
import React from "react";
import { C, Sky, Sun, Clouds, Ground, Skyline, Campus, Door, Room, Desk, Chair, Grade } from "../kit/world";
import { Laptop, Bubble, Stall, Icon, Flag } from "../kit/things";
import { Person, ME, CAST, STAND, SIT, TYPE, THINK, POINT, PRESENT, CHEER, walk, mix } from "../kit/Person";
import { Chip, Rise, Spoken, Lesson, Pop, Stat, Draw, Panel, Fade } from "../kit/graphics";
import { cue, cueEnd, line, lineStart, lineEnd, prog, keys, pop, clamp01, lerp, rnd } from "../lib/clock";
import { Shot, stride, SceneProps } from "./common";

const STUDENT = { ...ME, satchel: true };

/** A thought bubble holding a question, which can be struck out. */
function Question({ x, y, t, at, text, cross, out = 1e9, color = C.ink, w = 620 }: { x: number; y: number; t: number; at: number; text: string; cross?: number; out?: number; color?: string; w?: number }) {
  const p = pop(t, at, 12, 150);
  const o = 1 - prog(t, out, 0.4);
  if (p <= 0 || o <= 0) return null;
  const k = cross !== undefined ? prog(t, cross, 0.4) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={o}>
      <circle cx={-w / 2 + 10} cy={120} r={14} fill="#fff" />
      <circle cx={-w / 2 + 40} cy={96} r={20} fill="#fff" />
      <rect x={-w / 2 + 40} y={-70} width={w} height={150} rx={75} fill="#fff" />
      <text x={40} y={22} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={52} fill={color} opacity={1 - k * 0.45}>{text}</text>
      {k > 0 ? <line x1={-w / 2 + 90} y1={6} x2={-w / 2 + 90 + (w - 100) * k} y2={6} stroke={C.vermilion} strokeWidth={9} strokeLinecap="round" /> : null}
    </g>
  );
}

export function Pune({ t, c }: SceneProps) {
  const q = cue("pune-1", "can we build it?");
  return (
    <g>
      <Sky top="#a7d3ec" bottom="#f4ead6" />
      <Sun x={1500} y={200} r={60} color="#fff4cf" />
      <Clouds t={t} y={180} n={4} seed={2} />
      <Campus x={1240} y={760} s={0.9} />
      <Ground y={760} color="#b9cf8f" edge="#9fbb72" />
      <g>
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} transform={`translate(${200 + i * 380} 770)`}>
            <rect x={-8} y={-120} width={16} height={120} fill="#6b4a2d" />
            <circle cx={0} cy={-150} r={70} fill="#5b9a62" />
            <circle cx={-40} cy={-120} r={46} fill="#6aab6f" />
          </g>
        ))}
      </g>
      <Desk x={640} y={800} w={380} />
      <Chair x={500} y={880} facing={1} />
      <Person x={470} y={948} s={0.78} pose={t > cue("pune-1", "trained") ? TYPE : SIT} look={STUDENT} t={t} />
      <Laptop x={690} y={800} s={0.55}>
        {Array.from({ length: 8 }, (_, i) => {
          const p = prog(t, lineStart("pune-1") + i * 0.5, 0.3);
          return <rect key={i} x={20 + (i % 3) * 16} y={20 + i * 24} width={(120 + rnd(i) * 160) * p} height={10} rx={5} fill={[C.teal, C.vermilion, C.slate][i % 3]} />;
        })}
      </Laptop>
      <Rise t={t} at={cue("pune-1", "Pune")} x={960} y={300} size={44} font="Inter" weight={800}>PUNE</Rise>
      <Rise t={t} at={cue("pune-1", "twenty seventeen")} x={960} y={420} size={140} color={C.marigold}>2017</Rise>
      <Chip t={t} at={cue("pune-1", "computer science")} out={q - 0.1} x={960} y={520} text="computer science" icon="gear" color={C.teal} />
      <Question t={t} at={q} x={1260} y={560} text="Can we build it?" cross={cue("pune-2", "wrong")} />
      <Rise t={t} at={cue("pune-2", "wrong")} x={1300} y={740} size={40} font="Inter" weight={800} color={C.vermilion}>the wrong first question</Rise>
      <Grade amount={0.25} />
    </g>
  );
}

export function Fest({ t, c }: SceneProps) {
  const team = cue("fest-1", "small team");
  const walkEnd = cue("fest-1", "nobody") + 0.2;
  const tx = keys(t, [[team - 0.3, -200], [walkEnd, 560]], (x) => x);
  const moving = t > team - 0.3 && t < walkEnd;
  const s7 = cue("fest-2", "seven"), s8 = cue("fest-2", "eight"), s20 = cue("fest-2", "twenty");
  const lesson = lineStart("fest-3") - 0.1;
  const crew = [ME, CAST[0], CAST[1], CAST[2]];
  return (
    <g>
      <Sky top="#ffd59e" mid="#ffe6c2" bottom="#f8efe0" />
      <Campus x={960} y={720} s={1.1} color="#efdcc0" />
      <Ground y={720} color="#d9c7a7" edge="#c8b18a" />
      {/* the banner that said there was a fest */}
      <Pop t={t} at={cue("fest-1", "engineering fest")} x={960} y={160}>
        <path d="M -520 0 Q 0 40 520 0" stroke="#8a6a4a" strokeWidth={4} fill="none" />
        <rect x={-380} y={10} width={760} height={110} rx={14} fill={C.vermilion} />
        <text x={0} y={84} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={58} fill="#fff">Engineering Fest</text>
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M ${-500 + i * 100} ${6 + Math.sin(i) * 4} l 20 40 l 20 -40 Z`} fill={[C.marigold, C.teal, "#4561a8"][i % 3]} />
        ))}
      </Pop>
      {/* none of the usual things */}
      <Fade t={t} at={cue("fest-1", "precedent") - 0.2} out={team}>
        <Chip t={t} at={cue("fest-1", "precedent")} cross={cue("fest-1", "precedent") + 0.4} x={560} y={420} text="precedent" icon="doc" color={C.vermilion} />
        <Chip t={t} at={cue("fest-1", "budget")} cross={cue("fest-1", "budget") + 0.4} x={960} y={420} text="budget" icon="rupee" color={C.vermilion} />
        <Chip t={t} at={cue("fest-1", "authority")} cross={cue("fest-1", "authority") + 0.4} x={1360} y={420} text="authority" icon="star" color={C.vermilion} />
      </Fade>
      {/* a small team, walking into rooms */}
      {[1180, 1460, 1740].map((x, i) => (
        <Door key={x} x={x} y={720} w={150} h={270} open={prog(t, cue("fest-1", "rooms") + i * 0.35, 0.5)} color={["#7a4f33", "#5b6e8a", "#6b4a6a"][i]} />
      ))}
      {t < lesson + 0.6
        ? crew.map((look, i) => {
            const x = tx - i * 130;
            const pose = moving ? walk(stride(x + 200, 0.62) + i * 0.7) : t > s8 ? CHEER : STAND;
            return <Person key={i} x={x} y={860 + (i % 2) * 14} s={0.62} pose={pose} look={look} t={t} seed={i} />;
          })
        : null}
      {/* what came out of it */}
      <Stat t={t} at={s7} out={s8} x={1060} y={460} value={7} label="sponsors" color={C.teal} dir="up" />
      <Stat t={t} at={s8} out={lesson} x={1060} y={460} value={8} from={7} label="sponsors" color={C.teal} dir="up" />
      {Array.from({ length: 20 }, (_, i) => (
        <Pop key={i} t={t} at={s20 + i * 0.03} out={lesson} x={1060 + (i % 10) * 76} y={720 + Math.floor(i / 10) * 70} s={0.42}>
          <Stall x={0} y={0} color={[C.vermilion, C.teal, C.marigold, "#4561a8"][i % 4]} />
        </Pop>
      ))}
      <Stat t={t} at={s20} out={lesson} x={1520} y={460} value={20} label="stalls" color={C.marigold} dir="up" />
      <Lesson t={t} at={lesson} out={lineEnd("fest-3") + 2} kicker="LESSON ONE">
        <Spoken t={t} id="fest-3" from={2} x={0} y={-20} size={52} maxW={1050} highlight={["building", "who"]} />
      </Lesson>
      <Grade amount={0.22} />
    </g>
  );
}

export function Aiesec({ t, c }: SceneProps) {
  const quiet = prog(t, cue("aiesec-1", "went quiet"), 1.2);
  const knock = cue("aiesec-1", "knock");
  const s2 = lineStart("aiesec-2") - 0.2;
  const yes = cue("aiesec-2", "say yes");
  const two = cue("aiesec-2", "number two");
  const lesson = lineStart("aiesec-3") - 0.1;
  const knocking = t > cue("aiesec-1", "doors") - 0.4 && t < knock + 0.6;
  return (
    <g>
      <Shot t={t} from={-1} to={s2 + 0.5}>
        <Sky top="#9fb4c9" bottom="#e9e4da" />
        <Skyline y={760} seed={21} color="#9aa6b8" n={20} />
        <Ground y={760} color="#c9c2b6" edge="#b3ab9e" />
        {[700, 1050, 1400].map((x, i) => (
          <g key={x}>
            <rect x={x - 130} y={420} width={260} height={340} fill="#e8dccb" />
            <Door x={x} y={760} w={150} h={260} color="#6f5a48" />
            <g opacity={prog(t, cue("aiesec-1", "no doors") + i * 0.15, 0.3)} transform={`translate(${x} 560) rotate(-6)`}>
              <rect x={-70} y={-24} width={140} height={48} rx={6} fill="#fff" stroke={C.vermilion} strokeWidth={4} />
              <text x={0} y={10} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.vermilion}>CLOSED</text>
            </g>
          </g>
        ))}
        <Person x={920} y={880} s={0.66} facing={1} pose={knocking ? { ...STAND, armF: { a: 80, b: 60 + 30 * Math.abs(Math.sin((t - knock) * 12)) } } : STAND} look={ME} t={t} />
        <rect x={0} y={0} width={1920} height={1080} fill="#5b6478" opacity={quiet * 0.35} />
        <Rise t={t} at={cue("aiesec-1", "twenty twenty")} x={960} y={300} size={140} color={C.paper}>2020</Rise>
        <Rise t={t} at={cue("aiesec-1", "went quiet")} x={960} y={370} size={36} font="Inter" weight={700} color={C.paper}>the world went quiet</Rise>
      </Shot>
      <Shot t={t} from={s2} to={lesson + 0.5}>
        <Room wall="#e9e1d3" floor="#b98f68" />
        <Desk x={600} y={700} w={520} />
        <Chair x={430} y={780} />
        <Person x={400} y={850} s={0.75} pose={TYPE} look={ME} t={t} />
        <Laptop x={640} y={700} s={0.6}>
          <rect x={20} y={20} width={300} height={16} rx={8} fill={C.line} />
          <rect x={20} y={20} width={300 * prog(t, s2 + 0.3, 1.5)} height={16} rx={8} fill={C.teal} />
        </Laptop>
        {/* the data: everyone, then who is likely to say yes */}
        <Panel t={t} at={cue("aiesec-2", "reading")} x={1000} y={160} w={820} h={560} />
        {Array.from({ length: 36 }, (_, i) => {
          const likely = rnd(i * 3) > 0.62;
          const at = cue("aiesec-2", "reading") + 0.1 + i * 0.015;
          const p = prog(t, at, 0.3);
          if (p <= 0) return null;
          const sort = prog(t, yes, 0.9);
          const x0 = 1080 + (i % 9) * 60, y0 = 250 + Math.floor(i / 9) * 60;
          const x1 = likely ? 1560 + (i % 3) * 50 : x0 - 40, y1 = likely ? 300 + Math.floor((i % 9) / 3) * 60 + (i > 18 ? 60 : 0) : y0;
          return <circle key={i} cx={lerp(x0, x1, likely ? sort : 0)} cy={lerp(y0, y1, likely ? sort : 0)} r={16 * p} fill={likely && sort > 0.2 ? C.teal : C.mute} />;
        })}
        <Rise t={t} at={yes + 0.3} x={1610} y={240} size={30} font="Inter" weight={800} color={C.teal}>LIKELY YES</Rise>
        <Chip t={t} at={cue("aiesec-2", "and why")} x={1130} y={205} text="why" icon="search" color={C.teal} size={26} />
        <Pop t={t} at={two} x={1410} y={600}>
          <rect x={-90} y={-40} width={180} height={140} fill={C.marigold} />
          <rect x={-270} y={10} width={180} height={90} fill="#e7d3b0" />
          <rect x={90} y={30} width={180} height={70} fill="#e7d3b0" />
          <text x={0} y={52} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={80} fill="#fff">2</text>
        </Pop>
        <Chip t={t} at={cue("aiesec-2", "digital acquisition")} x={1410} y={790} text="Pune · digital acquisition" color={C.vermilion} size={28} />
      </Shot>
      <Lesson t={t} at={lesson} out={lineEnd("aiesec-3") + 2} kicker="LESSON TWO">
        <Spoken t={t} id="aiesec-3" from={2} x={0} y={-20} size={56} maxW={1100} highlight={["numbers"]} />
      </Lesson>
      <Grade amount={0.22} />
    </g>
  );
}

/** A course certificate. */
function Cert({ x, y, t, at, title, color }: { x: number; y: number; t: number; at: number; title: string; color: string }) {
  return (
    <Pop t={t} at={at} x={x} y={y}>
      <rect x={-250} y={-90} width={500} height={180} rx={14} fill="#000" opacity={0.15} transform="translate(8 10)" />
      <rect x={-250} y={-90} width={500} height={180} rx={14} fill={C.paper} stroke={color} strokeWidth={5} />
      <text x={-210} y={-34} fontFamily="Inter" fontWeight={800} fontSize={18} letterSpacing={4} fill={color}>COURSE COMPLETED</text>
      <text x={-210} y={14} fontFamily="Fraunces" fontWeight={700} fontSize={32} fill={C.ink}>{title.split("|")[0]}</text>
      <text x={-210} y={52} fontFamily="Fraunces" fontWeight={600} fontSize={26} fill={C.ink} opacity={0.75}>{title.split("|")[1] ?? ""}</text>
      <circle cx={200} cy={40} r={30} fill={color} opacity={0.85} />
      <Icon name="check" x={200} y={40} s={0.7} color="#fff" sw={6} />
    </Pop>
  );
}

export function Turn({ t, c }: SceneProps) {
  const s2 = lineStart("turn-2") - 0.2;
  const ask1 = cue("turn-1", "can we build it?");
  const ask2 = cue("turn-1", "will anyone");
  return (
    <g>
      <Shot t={t} from={-1} to={s2 + 0.5}>
        <Sky top="#cfe3ef" bottom="#f6efe3" />
        <Ground y={800} color="#d8cdb8" />
        {/* the road turns */}
        <path d="M -100 1000 L 760 880 Q 960 850 1000 720 L 1100 380" stroke="#8d8a80" strokeWidth={90} fill="none" strokeLinecap="round" opacity={0.35} />
        <Draw t={t} at={cue("turn-1", "turns")} dur={0.9} d="M 1000 900 Q 1100 780 1160 560" color={C.vermilion} w={14} />
        <Pop t={t} at={cue("turn-1", "turns") + 0.6} x={1166} y={540}>
          <path d="M -22 30 L 4 -26 L 22 34" stroke={C.vermilion} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="rotate(14)" />
        </Pop>
        <Person x={700} y={900} s={0.74} pose={t > ask2 ? POINT : THINK} look={ME} t={t} />
        <Question t={t} at={ask1} out={ask2 + 0.2} x={1180} y={300} text="Can we build it?" cross={cue("turn-1", "and started")} w={600} />
        <Question t={t} at={ask2} x={1180} y={330} text="Will anyone want it?" color={C.teal} w={680} />
      </Shot>
      <Shot t={t} from={s2}>
        <Room wall="#efe7d8" floor="#a98462" />
        <rect x={200} y={180} width={760} height={440} rx={10} fill="#2f4a3e" />
        <rect x={200} y={180} width={760} height={440} rx={10} fill="none" stroke="#8a6a4a" strokeWidth={16} />
        <Rise t={t} at={cue("turn-2", "back to school")} x={580} y={300} size={44} font="Fraunces" color="#f3f0e6">back to school,</Rise>
        <Rise t={t} at={cue("turn-2", "on purpose")} x={580} y={370} size={44} font="Fraunces" color={C.marigold}>on purpose</Rise>
        <Draw t={t} at={cue("turn-2", "on purpose") + 0.3} dur={0.5} d="M 440 400 L 720 400" color={C.marigold} w={6} />
        <Desk x={520} y={760} w={440} />
        <Chair x={380} y={840} />
        <Person x={350} y={910} s={0.74} pose={TYPE} look={STUDENT} t={t} />
        <g transform="translate(600 760)">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-60 + i * 4} y={-24 - i * 22} width={130} height={20} rx={4} fill={[C.teal, C.vermilion, C.marigold][i]} opacity={prog(t, s2 + i * 0.2, 0.3)} />
          ))}
        </g>
        <Cert t={t} at={cue("turn-2", "User Experience")} x={1440} y={250} title="User Experience:|The Beginner's Guide" color={C.teal} />
        <Cert t={t} at={cue("turn-2", "UI UX")} x={1440} y={480} title="UI UX Design Mastery" color={C.vermilion} />
        <Pop t={t} at={cue("turn-3", "May")} x={1060} y={520}>
          <rect x={-70} y={-70} width={140} height={140} rx={14} fill="#fff" />
          <rect x={-70} y={-70} width={140} height={40} rx={14} fill={C.vermilion} />
          <text x={0} y={-40} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#fff">MAY</text>
          <text x={0} y={40} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={50} fill={C.ink}>2023</text>
        </Pop>
        <Cert t={t} at={cue("turn-3", "Design for")} x={1440} y={710} title="Design for the 21st Century|with Don Norman" color={C.marigold} />
      </Shot>
      <Grade amount={0.22} />
    </g>
  );
}
