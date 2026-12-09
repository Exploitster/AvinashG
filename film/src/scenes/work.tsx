/* Yapita Health, Cordelia Cruises and Chat360: the product years. Every
   number arrives on the word that says it. */
import React from "react";
import { C, Sky, Sun, Clouds, Ground, Skyline, Sea, Room, Desk, Chair, Grade, Stars, Moon } from "../kit/world";
import { Phone, Laptop, Monitor, Bubble, Wave, Ship, Icon } from "../kit/things";
import { Person, ME, CAST, STAND, SIT, TYPE, THINK, POINT, PRESENT, CHEER, PHONE, walk } from "../kit/Person";
import { Chip, Rise, Spoken, Pop, Stat, Draw, Panel, Trend, Fade } from "../kit/graphics";
import { cue, cueEnd, line, lineStart, lineEnd, prog, keys, pop, clamp01, lerp, rnd } from "../lib/clock";
import { Shot, stride, SceneProps } from "./common";

/** A process step: icon in a tile, label under it. */
function Step({ x, y, t, at, icon, label, color = C.teal, done }: { x: number; y: number; t: number; at: number; icon: string; label: string; color?: string; done?: number }) {
  return (
    <Pop t={t} at={at} x={x} y={y}>
      <rect x={-70} y={-70} width={140} height={140} rx={30} fill={C.paper} stroke={color} strokeWidth={5} />
      <Icon name={icon} x={0} y={0} s={1.3} color={color} sw={5} />
      <text x={0} y={110} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={28} fill={C.ink}>{label}</text>
      {done !== undefined && t > done ? (
        <g transform="translate(56 -56)">
          <circle r={22} fill={C.teal} />
          <Icon name="check" x={0} y={0} s={0.6} color="#fff" sw={6} />
        </g>
      ) : null}
    </Pop>
  );
}

/** A labelled node joined to a hub by a line that draws itself. */
function Spoke({ x1, y1, x2, y2, t, at, icon, label, color = C.teal }: { x1: number; y1: number; x2: number; y2: number; t: number; at: number; icon: string; label: string; color?: string }) {
  return (
    <g>
      <Draw t={t} at={at - 0.25} dur={0.35} d={`M ${x1} ${y1} L ${x2} ${y2}`} color={color} w={5} />
      <Pop t={t} at={at} x={x2} y={y2}>
        <circle r={56} fill={C.paper} stroke={color} strokeWidth={5} />
        <Icon name={icon} x={0} y={0} s={1} color={color} sw={5} />
        <text x={0} y={96} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={28} fill={C.ink}>{label}</text>
      </Pop>
    </g>
  );
}

const Office = ({ t, light = "#eef0ea" }: { t: number; light?: string }) => (
  <Room wall={light} floor="#9b8a78" window={{ x: 1300, y: 140, w: 480, h: 420, view: <g><Sky top="#9fd0e8" bottom="#e9f2f5" /><Skyline y={560} seed={44} color="#aab7c8" n={16} /></g> }} />
);

export function Yapita({ t, c }: SceneProps) {
  const s2 = lineStart("yapita-2") - 0.2;
  const s3 = lineStart("yapita-3") - 0.2;
  const tested = cue("yapita-1", "no real user");
  const follow = cue("yapita-2", "patient");
  return (
    <g>
      <Shot t={t} from={-1} to={s2 + 0.5}>
        <Sky top="#8cc8ea" bottom="#f6ecd6" />
        <Sun x={1600} y={180} r={70} color="#fff3c4" />
        <Skyline y={800} seed={31} color="#b6c2d4" n={24} />
        <Ground y={800} color="#d9ccb2" />
        <Rise t={t} at={cue("yapita-1", "Summer")} x={960} y={250} size={110} color={C.marigold}>2023</Rise>
        <Rise t={t} at={cue("yapita-1", "Gurugram")} x={960} y={320} size={36} font="Inter" weight={800}>GURUGRAM</Rise>
        <Phone x={800} y={640} s={0.62} glow={C.teal}>
          <rect x={0} y={0} width={300} height={70} fill={C.teal} />
          <text x={150} y={46} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#fff">Health assistant</text>
          <Bubble x={20} y={100} w={220} h={56} text="Hi! How can I help?" size={18} p={pop(t, cue("yapita-1", "AI chatbot"))} />
          <Bubble x={60} y={190} w={220} h={56} text="Book a check-up" size={18} from="right" color="#d9efe9" p={pop(t, cue("yapita-1", "healthcare"))} />
          <Bubble x={20} y={280} w={240} h={56} text="Sorry, I didn't get that" size={18} p={pop(t, tested + 0.2)} />
        </Phone>
        {[0, 1, 2].map((i) => (
          <Pop key={i} t={t} at={tested + i * 0.12} x={1180 + i * 150} y={600}>
            <circle cx={0} cy={-40} r={34} fill="none" stroke={C.mute} strokeWidth={5} strokeDasharray="10 8" />
            <path d="M -56 60 Q -56 0 0 0 Q 56 0 56 60" fill="none" stroke={C.mute} strokeWidth={5} strokeDasharray="10 8" />
          </Pop>
        ))}
        <Rise t={t} at={tested + 0.3} x={1330} y={740} size={30} font="Inter" weight={800} color={C.vermilion}>no real user tests yet</Rise>
      </Shot>
      <Shot t={t} from={s2} to={s3 + 0.5}>
        <Office t={t} />
        <Step t={t} at={cue("yapita-2", "research")} x={260} y={250} icon="search" label="Research" />
        <Step t={t} at={cue("yapita-2", "journeys")} x={520} y={250} icon="pin" label="Journeys" />
        <Step t={t} at={cue("yapita-2", "wireframes")} x={780} y={250} icon="layers" label="Wireframes" />
        <Step t={t} at={cue("yapita-2", "prototypes")} x={1040} y={250} icon="phone" label="Prototypes" />
        {[0, 1, 2].map((i) => <Draw key={i} t={t} at={cue("yapita-2", ["journeys", "wireframes", "prototypes"][i]) - 0.2} dur={0.25} d={`M ${340 + i * 260} 250 L ${440 + i * 260} 250`} color={C.line} w={6} />)}
        {[ME, CAST[2], CAST[3]].map((look, i) => (
          <Person key={i} x={300 + i * 170} y={900} s={0.6} pose={t > cue("yapita-2", "team") ? (i ? STAND : PRESENT) : STAND} look={look} t={t} seed={i} opacity={i === 0 ? 1 : prog(t, cue("yapita-2", "team"), 0.4)} />
        ))}
        <Phone x={1000} y={680} s={0.5}>
          <rect x={0} y={0} width={300} height={620} fill="#f3faf8" />
          <text x={150} y={70} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.teal}>Welcome</text>
          {["Step one", "Step two", "Step three"].map((s, i) => {
            const at = cue("yapita-2", "onboarding") + i * 0.25;
            const ok = follow + 0.3 + i * 0.35;
            return (
              <g key={i} opacity={prog(t, at, 0.3)}>
                <rect x={24} y={120 + i * 130} width={252} height={100} rx={18} fill="#fff" stroke={t > ok ? C.teal : C.line} strokeWidth={4} />
                <text x={44} y={178 + i * 130} fontFamily="Inter" fontWeight={700} fontSize={20} fill={C.ink}>{s}</text>
                {t > ok ? <Icon name="check" x={250} y={170 + i * 130} s={0.5} color={C.teal} sw={6} /> : null}
              </g>
            );
          })}
        </Phone>
        <Person x={keys(t, [[follow, 1300], [follow + 1.2, 1240]])} y={900} s={0.6} facing={-1} pose={PHONE} look={CAST[5]} t={t} opacity={prog(t, follow - 0.1, 0.4)} />
        <Rise t={t} at={follow} x={1300} y={500} size={30} font="Inter" weight={800} color={C.teal}>a patient can follow it</Rise>
      </Shot>
      <Shot t={t} from={s3}>
        <rect x={0} y={0} width={1920} height={1080} fill={C.cream} />
        <Trend t={t} at={cue("yapita-3", "Engagement")} x={180} y={260} w={600} h={300} label="Engagement" dir="up" color={C.teal} />
        <Trend t={t} at={cue("yapita-3", "Inbound leads")} x={960} y={260} w={600} h={300} label="Inbound leads" dir="up" color={C.vermilion} />
        {[["gear", "engineer", -1], ["layers", "designer", 1]].map(([icon, label, side], i) => {
          const at = cue("yapita-3", i ? "designer" : "engineer");
          const meet = prog(t, cue("yapita-3", "working together"), 0.6);
          return (
            <Pop key={i} t={t} at={at} x={960 + (side as number) * lerp(260, 70, meet)} y={800}>
              <circle r={64} fill={i ? C.vermilion : C.teal} />
              <Icon name={icon as string} x={0} y={0} s={1.2} color="#fff" sw={5} />
              <text x={0} y={110} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={28} fill={C.ink} opacity={1 - meet}>{label as string}</text>
            </Pop>
          );
        })}
        <Rise t={t} at={cue("yapita-3", "working together") + 0.4} x={960} y={960} size={32} font="Inter" weight={800} color={C.ink}>working together</Rise>
      </Shot>
      <Grade amount={0.2} />
    </g>
  );
}

export function Cordelia({ t, c }: SceneProps) {
  const s2 = lineStart("cordelia-2") - 0.2;
  const s4 = lineStart("cordelia-4") - 0.2;
  const s5 = lineStart("cordelia-5") - 0.2;
  const s6 = lineStart("cordelia-6") - 0.2;
  const s7 = lineStart("cordelia-7") - 0.2;
  const shipIn = keys(t, [[lineStart("cordelia-1") - 1, 2400], [cue("cordelia-1", "the sea") + 0.6, 1220]]);
  const hub = cue("cordelia-3", "one content system");
  return (
    <g>
      {/* the sea, the ship, the app */}
      <Shot t={t} from={-1} to={s2 + 0.5}>
        <Sky top="#7fbfe3" bottom="#eaf4f6" />
        <Sun x={360} y={200} r={60} color="#fff6d6" />
        <Clouds t={t} y={180} n={4} seed={8} />
        <Skyline y={600} seed={52} color="#9fb2c6" n={26} />
        <Sea y={600} t={t} />
        <Ship x={shipIn} y={700} s={0.7} t={t} />
        <Rise t={t} at={cue("cordelia-1", "Mumbai")} x={420} y={340} size={40} font="Inter" weight={800}>MUMBAI</Rise>
        <Pop t={t} at={cue("cordelia-1", "months ahead")} x={420} y={520}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 26 - 26} ${-i * 18})`}>
              <rect x={-80} y={-70} width={160} height={150} rx={12} fill="#fff" stroke={C.line} strokeWidth={3} />
              <rect x={-80} y={-70} width={160} height={36} rx={12} fill={C.vermilion} />
            </g>
          ))}
          <text x={26} y={-56} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={20} fill="#fff">BOOKED</text>
          <Icon name="users" x={26} y={10} s={1.1} color={C.ink} />
        </Pop>
        <Phone x={1600} y={560} s={0.55} r={6} glow={C.marigold}>
          <rect x={0} y={0} width={300} height={620} fill="#f2f4f7" />
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={24} y={40 + i * 110} width={252} height={84} rx={14} fill="#dfe4ec" />)}
          <g opacity={prog(t, cue("cordelia-1", "rethinking"), 0.4)}>
            <path d="M 20 40 Q 150 300 280 560 M 280 40 Q 150 300 20 560" stroke={C.vermilion} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(t, cue("cordelia-1", "rethinking"), 0.6)} 1`} />
          </g>
        </Phone>
      </Shot>
      {/* zero to one: the journey, the features, the systems, one content hub */}
      <Shot t={t} from={s2} to={s4 + 0.5}>
        <rect x={0} y={0} width={1920} height={1080} fill={C.cream} />
        <Pop t={t} at={cue("cordelia-2", "zero to one")} x={960} y={230}>
          <text x={0} y={40} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={140} fill={C.ink}>0 → 1</text>
        </Pop>
        <Fade t={t} at={cue("cordelia-2", "Discovery")} out={hub - 0.2}>
          <Step t={t} at={cue("cordelia-2", "booking")} x={460} y={540} icon="phone" label="Booking" />
          <Step t={t} at={cue("cordelia-2", "onboard experience")} x={1460} y={540} icon="star" label="Onboard" />
          <Draw t={t} at={cue("cordelia-2", "booking")} dur={1.0} d="M 540 540 L 1380 540" color={C.teal} w={6} dash="14 12" />
          <Rise t={t} at={cue("cordelia-2", "Discovery")} x={960} y={400} size={32} font="Inter" weight={800} color={C.teal}>DISCOVERY: THE WHOLE JOURNEY</Rise>
          <Chip t={t} at={cue("cordelia-2", "new features")} x={700} y={790} text="new features" icon="star" color={C.marigold} />
          <Chip t={t} at={cue("cordelia-2", "connections")} x={1220} y={790} text="systems behind every booking" icon="gear" color="#4561a8" />
        </Fade>
        <Fade t={t} at={hub - 0.2}>
          <Pop t={t} at={hub} x={960} y={560}>
            <circle r={110} fill={C.ink} />
            <Icon name="layers" x={0} y={-20} s={1.4} color="#fff" />
            <text x={0} y={52} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#fff">ONE CONTENT</text>
            <text x={0} y={78} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#fff">SYSTEM</text>
          </Pop>
          <Rise t={t} at={cue("cordelia-3", "publish once")} x={960} y={390} size={34} font="Inter" weight={800} color={C.vermilion}>publish once</Rise>
          <Spoke t={t} at={cue("cordelia-3", "the app")} x1={960} y1={560} x2={520} y2={760} icon="phone" label="App" />
          <Spoke t={t} at={cue("cordelia-3", "the web")} x1={960} y1={560} x2={960} y2={830} icon="globe" label="Web" />
          <Spoke t={t} at={cue("cordelia-3", "marketing")} x1={960} y1={560} x2={1400} y2={760} icon="megaphone" label="Marketing" />
        </Fade>
      </Shot>
      {/* Voice AI in support: the numbers, as they are said */}
      <Shot t={t} from={s4} to={s7 + 0.5}>
        <Office t={t} light="#e8eef0" />
        <Desk x={520} y={720} w={460} />
        <Chair x={380} y={800} />
        <Person x={350} y={870} s={0.72} pose={TYPE} look={{ ...ME }} t={t} />
        <Icon name="headset" x={440} y={415} s={1.3} color={C.ink} sw={6} />
        <Monitor x={560} y={700} w={300} h={180}>
          <Wave x={20} y={90} w={260} h={110} t={t} color={C.teal} bars={30} />
        </Monitor>
        <Fade t={t} at={s4} out={s5}>
          <Chip t={t} at={cue("cordelia-4", "Voice AI")} x={1000} y={200} text="Voice AI · support" icon="headset" color={C.teal} />
          {Array.from({ length: 10 }, (_, i) => {
            const at = cue("cordelia-4", "routine") + i * 0.08;
            const took = prog(t, cue("cordelia-4", "high-volume") + 0.3 + i * 0.05, 0.5);
            return (
              <Pop key={i} t={t} at={at} x={lerp(1000 + (i % 5) * 80, 1000, took)} y={lerp(330 + Math.floor(i / 5) * 80, 200, took)} s={1 - took * 0.8}>
                <circle r={30} fill={C.paper} stroke={C.mute} strokeWidth={3} />
                <Icon name="phone" x={0} y={0} s={0.6} color={C.slate} sw={5} />
              </Pop>
            );
          })}
          <Stat t={t} at={cue("cordelia-4", "Twenty percent")} x={1200} y={560} value={20} suffix="%" label="fewer support queries" color={C.teal} dir="down" w={500} />
          <Stat t={t} at={cue("cordelia-4", "Fifteen percent")} x={1200} y={800} value={15} suffix="%" label="lower operating cost" color={C.vermilion} dir="down" w={500} />
        </Fade>
        <Fade t={t} at={s5} out={s6}>
          <Chip t={t} at={cue("cordelia-5", "sales")} x={1300} y={200} text="Voice AI · sales" icon="megaphone" color={C.marigold} />
          <path d="M 1000 300 L 1600 300 L 1380 560 L 1380 700 L 1220 700 L 1220 560 Z" fill={C.paper} stroke={C.line} strokeWidth={4} opacity={prog(t, s5 + 0.2, 0.4)} />
          {Array.from({ length: 22 }, (_, i) => {
            const at = cue("cordelia-5", "filtered") + i * 0.06;
            const f = prog(t, at, 1.0, (x) => x);
            const keep = rnd(i * 7) > 0.7;
            if (f <= 0) return null;
            const slot = Array.from({ length: i }, (_, k) => rnd(k * 7) > 0.7).filter(Boolean).length;
            const x = lerp(1030 + rnd(i) * 540, keep ? 1200 + slot * 40 : 1300, keep ? f : f * 0.5);
            const y = lerp(320, keep ? 760 : 500, f);
            return <circle key={i} cx={x} cy={y} r={14} fill={keep ? C.marigold : C.mute} opacity={keep ? 1 : 1 - f} />;
          })}
          <Rise t={t} at={cue("cordelia-5", "most likely")} x={1300} y={850} size={30} font="Inter" weight={800} color={C.marigold}>most likely to book</Rise>
        </Fade>
        <Fade t={t} at={s6} out={s7}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${1060 + i * 30} ${260 + i * 24})`} opacity={1 - prog(t, cue("cordelia-6", "Auto QA"), 0.5)}>
              <rect x={0} y={0} width={220} height={280} rx={10} fill="#fff" stroke={C.line} strokeWidth={3} />
              {Array.from({ length: 6 }, (_, k) => <rect key={k} x={20} y={30 + k * 38} width={150} height={12} rx={6} fill={C.line} />)}
            </g>
          ))}
          <Rise t={t} at={cue("cordelia-6", "manual call reviews")} x={1200} y={630} size={30} font="Inter" weight={800} color={C.mute}>manual call reviews</Rise>
          <Chip t={t} at={cue("cordelia-6", "Auto QA")} x={1300} y={330} text="Convin Auto QA" icon="check" color={C.teal} />
          <Stat t={t} at={cue("cordelia-6", "Twenty percent")} x={1300} y={560} value={20} suffix="%" label="faster turnaround" color={C.teal} dir="up" w={500} />
        </Fade>
      </Shot>
      {/* the question that stayed */}
      <Shot t={t} from={s7}>
        <Sky top="#1b2340" bottom="#38406a" />
        <Stars t={t} n={60} />
        <Room wall="rgba(0,0,0,0)" floor="#2b2f45" />
        <Person x={560} y={900} s={0.8} pose={t > cue("cordelia-7", "What if") ? THINK : STAND} look={ME} t={t} />
        <Icon name="headset" x={572} y={460} s={1.3} color={C.paper} sw={6} />
        <Wave x={900} y={430} w={700} h={140} t={t} color={C.marigold} live={1 - prog(t, cue("cordelia-7", "sound human"), 0.6)} />
        <Pop t={t} at={cue("cordelia-7", "sound human")} x={1250} y={430}>
          <circle r={110} fill={C.marigold} opacity={0.2} />
          <path d="M -60 10 Q 0 80 60 10" stroke={C.marigold} strokeWidth={12} fill="none" strokeLinecap="round" />
          <circle cx={-40} cy={-30} r={12} fill={C.marigold} />
          <circle cx={40} cy={-30} r={12} fill={C.marigold} />
        </Pop>
        <Spoken t={t} id="cordelia-7" from={line("cordelia-7").words.findIndex((w) => w.w === "What")} x={1250} y={720} size={50} maxW={1000} color={C.paper} highlight={["human"]} hi={C.marigold} />
      </Shot>
      <Grade amount={0.22} />
    </g>
  );
}

const STAGES = ["Telephony", "Dialers", "Speech to text", "Model", "Voice"];
const STAGE_CUE = ["Telephony", "dialers", "speech to text", "the model", "the voice"];

export function Chat360({ t, c }: SceneProps) {
  const L = (n: number) => lineStart(`chat360-${n}`) - 0.2;
  const half = cue("chat360-4", "in half");
  const noise = prog(t, cue("chat360-4", "noise suppression"), 0.6);
  const team = [ME, CAST[0], CAST[1], CAST[2], CAST[3], CAST[4], CAST[5], CAST[1], CAST[0]];
  return (
    <g>
      {/* volume, and voices that sound like robots */}
      <Shot t={t} from={-1} to={L(2) + 0.5}>
        <rect x={0} y={0} width={1920} height={1080} fill="#eef0f6" />
        {Array.from({ length: 48 }, (_, i) => (
          <Pop key={i} t={t} at={cue("chat360-1", "huge volume") - 0.3 + i * 0.02} x={980 + (i % 8) * 110} y={200 + Math.floor(i / 8) * 100} s={0.7}>
            <circle r={36} fill="#fff" stroke={C.line} strokeWidth={3} />
            <Icon name="phone" x={0} y={0} s={0.7} color={C.slate} sw={5} />
          </Pop>
        ))}
        <Person x={500} y={900} s={0.8} pose={t > cue("chat360-1", "exactly that") ? POINT : STAND} look={ME} t={t} />
        <Rise t={t} at={cue("chat360-1", "Chat360")} x={500} y={330} size={60} color={C.ink}>Chat360</Rise>
        <Pop t={t} at={cue("chat360-1", "robot")} x={1420} y={540}>
          <circle r={130} fill="#fff" />
          <Icon name="robot" x={0} y={0} s={2.6} color={C.slate} sw={5} />
          <line x1={-100} y1={-100} x2={100} y2={100} stroke={C.vermilion} strokeWidth={16} strokeLinecap="round" />
        </Pop>
      </Shot>
      {/* the brief and the team */}
      <Shot t={t} from={L(2)} to={L(3) + 0.5}>
        <Office t={t} />
        <Pop t={t} at={cue("chat360-2", "launch")} x={960} y={260}>
          <g transform={`translate(0 ${-prog(t, cue("chat360-2", "launch"), 2) * 60})`}>
            <Icon name="rocket" x={0} y={0} s={2.2} color={C.vermilion} sw={5} />
          </g>
          <text x={0} y={120} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={44} fill={C.ink}>Voice AI, from zero</text>
        </Pop>
        {team.map((look, i) => {
          const at = cue("chat360-2", "Eight") + i * 0.1;
          const moving = t > cue("chat360-2", "moving");
          const x = 260 + i * 170 + (moving ? ((t - cue("chat360-2", "moving")) * 40) % 30 : 0);
          return (
            <g key={i} opacity={prog(t, at, 0.3)}>
              <Person x={x} y={920} s={0.55} pose={moving ? walk(stride(t * 80, 0.55) + i) : STAND} look={look} t={t} seed={i} />
            </g>
          );
        })}
        <Chip t={t} at={cue("chat360-2", "engineering")} x={560} y={500} text="engineering" icon="gear" color={C.teal} />
        <Chip t={t} at={cue("chat360-2", "design")} x={960} y={500} text="design" icon="layers" color={C.vermilion} />
        <Chip t={t} at={cue("chat360-2", "QA")} x={1320} y={500} text="QA" icon="check" color={C.marigold} />
      </Shot>
      {/* one latency budget, then cut in half */}
      <Shot t={t} from={L(3)} to={L(5) + 0.5}>
        <rect x={0} y={0} width={1920} height={1080} fill={C.cream} />
        {STAGES.map((s, i) => {
          const at = cue("chat360-3", STAGE_CUE[i]);
          const delay = prog(t, cue("chat360-3", "adds delay") + i * 0.1, 0.5);
          const hot = i === 2;
          const look = prog(t, cue("chat360-4", "real bottleneck"), 0.4);
          const shrink = lerp(1, [0.6, 0.7, 0.4, 0.55, 0.45][i], prog(t, half, 0.9));
          const w = [110, 70, 190, 130, 100][i] * delay * shrink;
          const x = 200 + i * 320;
          return (
            <g key={s}>
              <Pop t={t} at={at} x={x + 120} y={300}>
                <rect x={-130} y={-60} width={260} height={120} rx={22} fill={hot && look > 0 ? "#fff3ec" : C.paper} stroke={hot && look > 0 ? C.vermilion : C.ink} strokeWidth={hot && look > 0 ? 7 : 4} />
                <text x={0} y={12} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill={C.ink}>{s}</text>
              </Pop>
              {i < 4 ? <Draw t={t} at={cue("chat360-3", STAGE_CUE[i + 1]) - 0.2} dur={0.2} d={`M ${x + 250} 300 L ${x + 310} 300`} color={C.ink} w={5} /> : null}
              {delay > 0 ? <rect x={x + 120 - w / 2} y={400} width={w} height={34} rx={17} fill={C.vermilion} opacity={0.85} /> : null}
            </g>
          );
        })}
        <Fade t={t} at={cue("chat360-3", "latency budget") - 0.2}>
          <Draw t={t} at={cue("chat360-3", "latency budget") - 0.2} dur={0.5} d="M 200 480 L 200 500 L 1720 500 L 1720 480" color={C.ink} w={5} />
          <Rise t={t} at={cue("chat360-3", "latency budget")} x={960} y={560} size={36} font="Inter" weight={800}>one latency budget for the whole call</Rise>
        </Fade>
        <Fade t={t} at={cue("chat360-4", "swap vendors")} out={cue("chat360-4", "instead")}>
          {[0, 1, 2].map((i) => {
            const sh = Math.sin((t - cue("chat360-4", "swap vendors")) * 6 + i * 2) * 40;
            return <rect key={i} x={700 + i * 180 + sh} y={660} width={140} height={90} rx={14} fill="#dfe4ec" stroke={C.mute} strokeWidth={3} />;
          })}
          <Rise t={t} at={cue("chat360-4", "swap vendors")} x={960} y={810} size={30} font="Inter" weight={700} color={C.mute}>swap vendors?</Rise>
        </Fade>
        <Pop t={t} at={cue("chat360-4", "real bottleneck")} x={1040} y={260}>
          <Icon name="search" x={0} y={0} s={2} color={C.vermilion} sw={6} />
        </Pop>
        <Chip t={t} at={cue("chat360-4", "tuned the workflow")} out={L(5)} x={520} y={700} text="tuned the workflow" icon="gear" color={C.teal} />
        <Fade t={t} at={cue("chat360-4", "noise suppression") - 0.2} out={L(5)}>
          <Wave x={820} y={700} w={380} h={110} t={t} noise={1 - noise} color={C.teal} bars={34} />
          <Rise t={t} at={cue("chat360-4", "noise suppression")} x={1010} y={820} size={26} font="Inter" weight={700} color={C.teal}>noise suppression</Rise>
        </Fade>
        <Stat t={t} at={half} out={L(5)} x={1560} y={720} text="½" label="voice latency" color={C.vermilion} dir="down" w={420} />
      </Shot>
      {/* the flow builder, honest billing, five channels */}
      <Shot t={t} from={L(5)} to={L(7) + 0.5}>
        <rect x={0} y={0} width={1920} height={1080} fill="#eef0f6" />
        <Fade t={t} at={L(5)} out={L(6)}>
          <Panel t={t} at={cue("chat360-5", "flow builder") - 0.2} x={140} y={160} w={980} h={640} fill="#fff" />
          {[[300, 300, "Greet"], [560, 300, "Ask"], [820, 220, "Book"], [820, 400, "Hand off"], [560, 560, "Follow up"]].map(([x, y, s], i) => (
            <Pop key={i} t={t} at={cue("chat360-5", "flow builder") + i * 0.25} x={x as number} y={y as number}>
              <rect x={-100} y={-40} width={200} height={80} rx={16} fill={[C.teal, C.marigold, "#4561a8", C.vermilion, C.slate][i]} />
              <text x={0} y={10} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#fff">{s as string}</text>
            </Pop>
          ))}
          <Draw t={t} at={cue("chat360-5", "design their own") } dur={1} d="M 400 300 L 460 300 M 660 290 L 720 230 M 660 310 L 720 390 M 820 440 L 660 540" color={C.ink} w={5} />
          <Chip t={t} at={cue("chat360-5", "without code")} x={630} y={730} text="no code" icon="check" color={C.teal} />
          <Pop t={t} at={cue("chat360-5", "billing")} x={1500} y={460}>
            <rect x={-190} y={-220} width={380} height={440} rx={14} fill="#fff" />
            <text x={-150} y={-160} fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.ink}>BILL</text>
            {["AI call · answered", "AI call · answered", "AI call · failed"].map((s, i) => (
              <g key={i}>
                <text x={-150} y={-90 + i * 70} fontFamily="Inter" fontWeight={600} fontSize={24} fill={i === 2 ? C.vermilion : C.ink}>{s}</text>
                <text x={150} y={-90 + i * 70} textAnchor="end" fontFamily="Inter" fontWeight={800} fontSize={24} fill={i === 2 ? C.vermilion : C.ink} opacity={i === 2 ? prog(t, cue("chat360-5", "failed"), 0.3) : 1}>{i === 2 ? "₹0" : "✓"}</text>
              </g>
            ))}
            <line x1={-150} y1={90} x2={150} y2={90} stroke={C.line} strokeWidth={3} />
            <text x={0} y={160} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill={C.teal} opacity={prog(t, cue("chat360-5", "failed") + 0.3, 0.4)}>failed calls are never charged</text>
          </Pop>
        </Fade>
        <Fade t={t} at={L(6)}>
          <Pop t={t} at={cue("chat360-6", "voice alone")} x={960} y={500}>
            <circle r={120} fill={C.ink} />
            <text x={0} y={-6} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={84} fill="#fff">{Math.max(1, Math.round(1 + 4 * prog(t, cue("chat360-6", "five channels"), 0.6)))}</text>
            <text x={0} y={46} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#fff">{t > cue("chat360-6", "five channels") ? "CHANNELS" : "CHANNEL"}</text>
          </Pop>
          {[["phone", "Voice", "voice", -1], ["chat", "WhatsApp", "WhatsApp", 1], ["sms", "SMS", "SMS", 1], ["mail", "Email", "email", 1], ["rcs", "RCS", "RCS", 1]].map(([icon, label, word, nth], i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
            return <Spoke key={i} t={t} at={cue("chat360-6", word as string, i === 0 ? 2 : 1)} x1={960} y1={500} x2={960 + Math.cos(a) * 330} y2={500 + Math.sin(a) * 300} icon={icon as string} label={label as string} color={[C.teal, "#25a35a", C.marigold, "#4561a8", C.vermilion][i]} />;
          })}
        </Fade>
      </Shot>
      {/* the jockey, and the team that won */}
      <Shot t={t} from={L(7)} to={L(8) + 0.5}>
        <Sky top="#ffd59e" bottom="#f8efe0" />
        <Ground y={820} color="#d9c7a7" />
        {team.slice(0, 7).map((look, i) => {
          const x = 960 + (i - 3) * 190;
          const cheer = t > cue("chat360-7", "whole team's");
          return <Person key={i} x={x} y={920} s={i === 3 ? 0.72 : 0.62} pose={cheer ? CHEER : STAND} look={i === 3 ? (t > cue("chat360-7", "jockey") ? { ...ME, hairStyle: "cap", hair: C.vermilion } : ME) : look} t={t + i * 0.3} seed={i} opacity={i === 3 ? 1 : prog(t, cue("chat360-7", "every win") + Math.abs(i - 3) * 0.08, 0.4)} />;
        })}
        <Rise t={t} at={cue("chat360-7", "whole team's")} x={960} y={250} size={56} color={C.ink}>every win was the team's</Rise>
      </Shot>
      {/* a decision */}
      <Shot t={t} from={L(8)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#151a30" />
        <path d="M 860 0 L 1060 0 L 1260 1080 L 660 1080 Z" fill="#fff6d6" opacity={0.12 * prog(t, L(8), 0.8)} />
        <rect x={1240} y={360} width={200} height={460} fill="#fff1c4" opacity={prog(t, cue("chat360-8", "decision"), 0.6)} />
        <rect x={1240} y={360} width={200} height={460} fill="none" stroke="#3a3f5c" strokeWidth={14} />
        <Person x={keys(t, [[cue("chat360-8", "decision"), 760], [lineEnd("chat360-8") + 1, 980]], (x) => x)} y={840} s={0.78} pose={t > cue("chat360-8", "decision") ? walk(stride((t - cue("chat360-8", "decision")) * 110, 0.78)) : STAND} look={ME} t={t} />
        <Ellipse />
      </Shot>
      <Grade amount={0.22} />
    </g>
  );
}

const Ellipse = () => <ellipse cx={960} cy={850} rx={500} ry={30} fill="#fff6d6" opacity={0.06} />;
