/* The film's thumbnail: one still, drawn with the film's own kit so it looks
   like a frame of the story. Dawn over the Himalaya, me on a summit with the
   pack from the trip, and the closing line as the title. Kept deliberately
   empty: one figure, one sun, one line of type. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Sky, Sun, Ridge } from "./kit/world";
import { Person, ME, CHEER } from "./kit/Person";
import { W, H } from "./lib/clock";

const SERIF = "Fraunces";

const PEAK = { x: 1440, y: 770 };
const TREKKER = { ...ME, pack: true };

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#1b2340" }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Sky top="#1f2a52" mid="#c9766a" bottom="#f6c99a" />
      <Sun x={PEAK.x} y={PEAK.y - 250} r={150} color="#ffe6b8" glow={0.55} />
      <Ridge y={1110} amp={300} seed={11} color="#8a8fb6" snow="#eef0f7" peaks={5} />
      <Ridge y={1150} amp={200} seed={23} color="#5d6690" peaks={6} />
      {/* the summit I'm standing on */}
      <path
        d={`M ${PEAK.x - 900} ${H} C ${PEAK.x - 520} ${H - 120}, ${PEAK.x - 140} ${PEAK.y + 40}, ${PEAK.x - 34} ${PEAK.y}
            L ${PEAK.x + 34} ${PEAK.y} C ${PEAK.x + 160} ${PEAK.y + 50}, ${PEAK.x + 420} ${H - 140}, ${W + 40} ${H} Z`}
        fill="#2a2f4f"
      />
      <Person x={PEAK.x} y={PEAK.y + 2} s={0.62} facing={1} pose={CHEER} look={TREKKER} t={1} />
    </svg>
    <div style={{ position: "absolute", left: 150, top: 250, color: "#fbf7ef" }}>
      <div style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 30, letterSpacing: "0.32em", opacity: 0.82 }}>
        HEAR MY STORY
      </div>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 168, lineHeight: 0.98, marginTop: 34, letterSpacing: "-0.02em" }}>
        My story,
        <br />
        <span style={{ fontStyle: "normal", color: "#ffd9a0" }}>so far.</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 56 }}>
        <div style={{ width: 84, height: 84, borderRadius: 42, background: "#fbf7ef", display: "grid", placeItems: "center" }}>
          <svg width={34} height={34} viewBox="0 0 34 34"><path d="M10 5 L29 17 L10 29 Z" fill="#1f2a52" /></svg>
        </div>
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 30, opacity: 0.9 }}>5 min · animated</div>
      </div>
    </div>
  </AbsoluteFill>
);
